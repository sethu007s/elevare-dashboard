from flask import Blueprint, jsonify
from app import db
from models import Course, Student, Enrollment, Payment
from sqlalchemy import func
from datetime import datetime, timedelta

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')

# Total counts: Courses, Students, Enrollments, Payments
@dashboard_bp.route('/stats', methods=['GET'])
def dashboard_stats():
    total_courses = db.session.query(func.count(Course.id)).scalar()
    total_students = db.session.query(func.count(Student.id)).scalar()
    total_enrollments = db.session.query(func.count(Enrollment.id)).scalar()
    total_payments = db.session.query(func.coalesce(func.sum(Payment.amount), 0)).scalar()

    return jsonify({
        "courses": total_courses,
        "students": total_students,
        "enrollments": total_enrollments,
        "payments": total_payments
    })


# Enrollments chart (last 7 days)
@dashboard_bp.route('/enrollments-chart', methods=['GET'])
def enrollments_chart():
    labels = []
    data = []
    for i in range(7):
        day = datetime.utcnow() - timedelta(days=6 - i)
        count = db.session.query(func.count(Enrollment.id))\
            .filter(func.date(Enrollment.enrolled_at) == day.date()).scalar()
        labels.append(day.strftime("%d-%b"))
        data.append(count)
    return jsonify({"labels": labels, "data": data})


# Payments chart (last 7 days)
@dashboard_bp.route('/payments-chart', methods=['GET'])
def payments_chart():
    labels = []
    data = []
    for i in range(7):
        day = datetime.utcnow() - timedelta(days=6 - i)
        total = db.session.query(func.coalesce(func.sum(Payment.amount), 0))\
            .filter(func.date(Payment.paid_at) == day.date()).scalar()
        labels.append(day.strftime("%d-%b"))
        data.append(total)
    return jsonify({"labels": labels, "data": data})
