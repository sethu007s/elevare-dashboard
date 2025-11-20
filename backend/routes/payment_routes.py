# backend/routes/payment_routes.py

from flask import Blueprint, request, jsonify
from database import db
from models import Payment, Enrollment, User, Course
from jwt_utils import login_required, admin_required, get_current_user
import razorpay
import os
import hmac
import hashlib

payments_bp = Blueprint("payments", __name__, url_prefix="/api/payments")

# Razorpay keys (ENV in production)
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "rzp_test_123")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "your_secret")

client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))


# ---------------------------------------------------
# STUDENT: Create Razorpay order
# ---------------------------------------------------
@payments_bp.route("/create-order", methods=["POST"])
@login_required
def create_order():
    user = get_current_user()
    data = request.get_json()

    if "enrollment_id" not in data:
        return jsonify({"error": "enrollment_id is required"}), 400

    enrollment = Enrollment.query.get(data["enrollment_id"])
    if not enrollment or enrollment.student_id != user.id:
        return jsonify({"error": "Invalid enrollment"}), 400

    course = Course.query.get(enrollment.course_id)
    if not course:
        return jsonify({"error": "Course not found"}), 404

    amount_paise = int(course.price * 100)

    order = client.order.create({
        "amount": amount_paise,
        "currency": "INR",
        "payment_capture": 1
    })

    # Store “pending” payment
    payment = Payment(
        enrollment_id=enrollment.id,
        student_id=user.id,
        course_id=course.id,
        order_id=order["id"],
        amount=course.price,
        status="created"
    )
    db.session.add(payment)
    db.session.commit()

    return jsonify({
        "order_id": order["id"],
        "amount": course.price,
        "course_name": course.name,
        "student_name": user.name,
        "key": RAZORPAY_KEY_ID
    })


# ---------------------------------------------------
# STUDENT: Verify Payment Signature
# ---------------------------------------------------
@payments_bp.route("/verify", methods=["POST"])
@login_required
def verify_payment():
    data = request.get_json()

    required = ["razorpay_order_id", "razorpay_payment_id", "razorpay_signature"]
    for r in required:
        if r not in data:
            return jsonify({"error": f"{r} is required"}), 400

    body = f"{data['razorpay_order_id']}|{data['razorpay_payment_id']}"

    expected_signature = hmac.new(
        bytes(RAZORPAY_KEY_SECRET, 'utf-8'),
        bytes(body, 'utf-8'),
        hashlib.sha256
    ).hexdigest()

    if expected_signature != data["razorpay_signature"]:
        return jsonify({"error": "Invalid payment signature"}), 400

    # Fetch payment record
    payment = Payment.query.filter_by(order_id=data["razorpay_order_id"]).first()
    if not payment:
        return jsonify({"error": "Payment not found"}), 404

    # Update status
    payment.payment_id = data["razorpay_payment_id"]
    payment.status = "paid"

    enrollment = Enrollment.query.get(payment.enrollment_id)
    enrollment.status = "paid"

    db.session.commit()

    return jsonify({"message": "Payment verified successfully"})


# ---------------------------------------------------
# STUDENT: My payments
# ---------------------------------------------------
@payments_bp.route("/my", methods=["GET"])
@login_required
def my_payments():
    user = get_current_user()

    payments = Payment.query.filter_by(student_id=user.id).all()

    return jsonify([
        {
            "id": p.id,
            "enrollment_id": p.enrollment_id,
            "course_id": p.course_id,
            "course_name": p.course.name if p.course else None,
            "amount": p.amount,
            "order_id": p.order_id,
            "payment_id": p.payment_id,
            "status": p.status,
            "created_at": p.created_at.isoformat(),
        }
        for p in payments
    ])


# ---------------------------------------------------
# ADMIN: Get all payments
# ---------------------------------------------------
@payments_bp.route("/", methods=["GET"])
@login_required
@admin_required
def list_all_payments():
    payments = Payment.query.all()
    return jsonify([
        {
            "id": p.id,
            "student_id": p.student_id,
            "student_name": p.student.name if p.student else None,
            "course_id": p.course_id,
            "course_name": p.course.name if p.course else None,
            "amount": p.amount,
            "status": p.status,
            "order_id": p.order_id,
            "payment_id": p.payment_id,
            "created_at": p.created_at.isoformat()
        }
        for p in payments
    ])


# ---------------------------------------------------
# ADMIN: Mark Payment Manually (offline)
# ---------------------------------------------------
@payments_bp.route("/manual", methods=["POST"])
@login_required
@admin_required
def manual_payment():
    data = request.get_json()

    required = ["enrollment_id", "amount"]
    for r in required:
        if r not in data:
            return jsonify({"error": f"{r} is required"}), 400

    enrollment = Enrollment.query.get(data["enrollment_id"])
    if not enrollment:
        return jsonify({"error": "Invalid enrollment"}), 404

    payment = Payment(
        enrollment_id=enrollment.id,
        student_id=enrollment.student_id,
        course_id=enrollment.course_id,
        amount=data["amount"],
        status="paid",
        payment_id="offline",
        order_id="offline"
    )

    enrollment.status = "paid"

    db.session.add(payment)
    db.session.commit()

    return jsonify({"message": "Offline payment recorded"})
