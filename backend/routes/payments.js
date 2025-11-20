from flask import Blueprint, request, jsonify
import razorpay
from config import Config
from extensions import db
from models import Payment, Enrollment
import hmac
import hashlib

payments_bp = Blueprint("payments", __name__, url_prefix="/api/payments")

# Razorpay client
razorpay_client = razorpay.Client(
    auth=(Config.RAZORPAY_KEY_ID, Config.RAZORPAY_KEY_SECRET)
)


# ---------------------------
# CREATE PAYMENT ORDER
# ---------------------------
@payments_bp.route("/create-order", methods=["POST"])
def create_order():
    try:
        data = request.json
        amount = int(data["amount"]) * 100   # Razorpay takes paise
        currency = "INR"
        receipt = data.get("receipt", "rcpt_1")
        course_id = data["course_id"]
        student_id = data["student_id"]

        razorpay_order = razorpay_client.order.create({
            "amount": amount,
            "currency": currency,
            "receipt": receipt,
            "payment_capture": 1
        })

        # Save order in database
        payment = Payment(
            student_id=student_id,
            course_id=course_id,
            order_id=razorpay_order["id"],
            amount=data["amount"],
            status="created"
        )
        db.session.add(payment)
        db.session.commit()

        return jsonify({
            "success": True,
            "order_id": razorpay_order["id"],
            "amount": amount,
            "currency": currency,
            "key": Config.RAZORPAY_KEY_ID
        })

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ---------------------------
# VERIFY SIGNATURE
# ---------------------------
@payments_bp.route("/verify", methods=["POST"])
def verify_payment():
    try:
        data = request.json
        
        order_id = data["razorpay_order_id"]
        payment_id = data["razorpay_payment_id"]
        signature = data["razorpay_signature"]

        generated_signature = hmac.new(
            Config.RAZORPAY_KEY_SECRET.encode(),
            f"{order_id}|{payment_id}".encode(),
            hashlib.sha256
        ).hexdigest()

        if generated_signature != signature:
            return jsonify({"success": False, "message": "Invalid signature"}), 400

        # Update payment record
        payment = Payment.query.filter_by(order_id=order_id).first()
        if payment:
            payment.payment_id = payment_id
            payment.signature = signature
            payment.status = "paid"
            db.session.commit()

        # Activate enrollment
        enrollment = Enrollment.query.filter_by(
            student_id=payment.student_id,
            course_id=payment.course_id
        ).first()

        if not enrollment:
            # Create new enrollment
            enrollment = Enrollment(
                student_id=payment.student_id,
                course_id=payment.course_id,
                status="active"
            )
            db.session.add(enrollment)
        else:
            enrollment.status = "active"

        db.session.commit()

        return jsonify({"success": True, "message": "Payment verified successfully"})

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


# ---------------------------
# GET ALL PAYMENTS (ADMIN)
# ---------------------------
@payments_bp.route("/", methods=["GET"])
def get_payments():
    try:
        payments = Payment.query.all()
        data = []

        for p in payments:
            data.append({
                "id": p.id,
                "student_id": p.student_id,
                "course_id": p.course_id,
                "order_id": p.order_id,
                "payment_id": p.payment_id,
                "amount": p.amount,
                "status": p.status,
                "timestamp": p.timestamp
            })

        return jsonify({"success": True, "payments": data})

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
