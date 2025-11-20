# backend/routes/course_routes.py

from flask import Blueprint, request, jsonify
from database import db
from models import Course
from jwt_utils import login_required, admin_required

courses_bp = Blueprint("courses", __name__, url_prefix="/api/courses")


# ---------------------------------------------------
# LIST ALL COURSES  (public)
# ---------------------------------------------------
@courses_bp.route("/", methods=["GET"])
def get_courses():
    courses = Course.query.all()
    return jsonify([
        {
            "id": c.id,
            "name": c.name,
            "description": c.description,
            "price": c.price,
            "duration_days": c.duration_days
        }
        for c in courses
    ])


# ---------------------------------------------------
# GET SINGLE COURSE (public)
# ---------------------------------------------------
@courses_bp.route("/<int:course_id>", methods=["GET"])
def get_course(course_id):
    course = Course.query.get(course_id)
    if not course:
        return jsonify({"error": "Course not found"}), 404

    return jsonify({
        "id": course.id,
        "name": course.name,
        "description": course.description,
        "price": course.price,
        "duration_days": course.duration_days
    })


# ---------------------------------------------------
# CREATE COURSE (admin only)
# ---------------------------------------------------
@courses_bp.route("/", methods=["POST"])
@login_required
@admin_required
def create_course():
    data = request.get_json()

    required_fields = ["name", "description", "price", "duration_days"]
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"{field} is required"}), 400

    course = Course(
        name=data["name"],
        description=data.get("description", ""),
        price=data["price"],
        duration_days=data["duration_days"]
    )

    db.session.add(course)
    db.session.commit()

    return jsonify({"message": "Course created", "id": course.id}), 201


# ---------------------------------------------------
# UPDATE COURSE (admin)
# ---------------------------------------------------
@courses_bp.route("/<int:course_id>", methods=["PUT"])
@login_required
@admin_required
def update_course(course_id):
    course = Course.query.get(course_id)
    if not course:
        return jsonify({"error": "Course not found"}), 404

    data = request.get_json()

    course.name = data.get("name", course.name)
    course.description = data.get("description", course.description)
    course.price = data.get("price", course.price)
    course.duration_days = data.get("duration_days", course.duration_days)

    db.session.commit()

    return jsonify({"message": "Course updated"})


# ---------------------------------------------------
# DELETE COURSE (admin)
# ---------------------------------------------------
@courses_bp.route("/<int:course_id>", methods=["DELETE"])
@login_required
@admin_required
def delete_course(course_id):
    course = Course.query.get(course_id)
    if not course:
        return jsonify({"error": "Course not found"}), 404

    db.session.delete(course)
    db.session.commit()

    return jsonify({"message": "Course deleted"})
