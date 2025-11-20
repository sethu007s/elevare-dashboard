# backend/routes/enrollment_routes.py

from flask import Blueprint, request, jsonify
from database import db
from models import Enrollment, User, Course
from jwt_utils import login_required, admin_required, get_current_user

enrollment_bp = Blueprint("enrollments", __name__, url_prefix="/api/enrollments")


# ---------------------------------------------------
# ADMIN: List all enrollments
# ---------------------------------------------------
@enrollment_bp.route("/", methods=["GET"])
@login_required
@admin_required
def list_all_enrollments():
    enrollments = Enrollment.query.all()
    return jsonify([
        {
            "id": e.id,
            "student_id": e.student_id,
            "student_name": e.student.name if e.student else None,
            "course_id": e.course_id,
            "course_name": e.course.name if e.course else None,
            "status": e.status,
            "enrolled_at": e.enrolled_at.isoformat()
        }
        for e in enrollments
    ])


# ---------------------------------------------------
# GET enrollments for the logged-in student
# ---------------------------------------------------
@enrollment_bp.route("/my", methods=["GET"])
@login_required
def my_enrollments():
    user = get_current_user()
    if user.role != "student":
        return jsonify({"error": "Only students can view their own enrollments"}), 403

    enrollments = Enrollment.query.filter_by(student_id=user.id).all()

    return jsonify([
        {
            "id": e.id,
            "course_id": e.course_id,
            "course_name": e.course.name,
            "status": e.status,
            "enrolled_at": e.enrolled_at.isoformat()
        }
        for e in enrollments
    ])


# ---------------------------------------------------
# ADMIN: Get enrollments for a specific student
# ---------------------------------------------------
@enrollment_bp.route("/student/<int:student_id>", methods=["GET"])
@login_required
@admin_required
def get_student_enrollments(student_id):
    enrollments = Enrollment.query.filter_by(student_id=student_id).all()
    return jsonify([
        {
            "id": e.id,
            "course_id": e.course_id,
            "course_name": e.course.name,
            "status": e.status,
            "enrolled_at": e.enrolled_at.isoformat()
        }
        for e in enrollments
    ])


# ---------------------------------------------------
# ADMIN: Enroll a student in a course
# ---------------------------------------------------
@enrollment_bp.route("/", methods=["POST"])
@login_required
@admin_required
def create_enrollment():
    data = request.get_json()

    required = ["student_id", "course_id"]
    for f in required:
        if f not in data:
            return jsonify({"error": f"{f} is required"}), 400

    # Validate student
    student = User.query.get(data["student_id"])
    if not student or student.role != "student":
        return jsonify({"error": "Invalid student"}), 400

    # Validate course
    course = Course.query.get(data["course_id"])
    if not course:
        return jsonify({"error": "Invalid course"}), 400

    # Prevent duplicate enrollments
    exists = Enrollment.query.filter_by(
        student_id=data["student_id"],
        course_id=data["course_id"]
    ).first()

    if exists:
        return jsonify({"error": "Student already enrolled in this course"}), 409

    enrollment = Enrollment(
        student_id=data["student_id"],
        course_id=data["course_id"],
        status="enrolled"
    )

    db.session.add(enrollment)
    db.session.commit()

    return jsonify({"message": "Enrollment created", "id": enrollment.id}), 201


# ---------------------------------------------------
# ADMIN: Update enrollment status
# ---------------------------------------------------
@enrollment_bp.route("/<int:enroll_id>", methods=["PUT"])
@login_required
@admin_required
def update_enrollment(enroll_id):
    enrollment = Enrollment.query.get(enroll_id)
    if not enrollment:
        return jsonify({"error": "Enrollment not found"}), 404

    data = request.get_json()

    if "status" in data:
        enrollment.status = data["status"]

    db.session.commit()

    return jsonify({"message": "Enrollment updated"})


# ---------------------------------------------------
# ADMIN: Delete enrollment
# ---------------------------------------------------
@enrollment_bp.route("/<int:enroll_id>", methods=["DELETE"])
@login_required
@admin_required
def delete_enrollment(enroll_id):
    enrollment = Enrollment.query.get(enroll_id)
    if not enrollment:
        return jsonify({"error": "Enrollment not found"}), 404

    db.session.delete(enrollment)
    db.session.commit()

    return jsonify({"message": "Enrollment deleted"})
