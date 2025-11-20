# backend/routes/student_routes.py

from flask import Blueprint, request, jsonify
from database import db
from models import User
from jwt_utils import login_required, admin_required

students_bp = Blueprint("students", __name__, url_prefix="/api/students")


# ---------------------------------------------------
# GET ALL STUDENTS (ADMIN)
# ---------------------------------------------------
@students_bp.route("/", methods=["GET"])
@login_required
@admin_required
def list_students():
    students = User.query.filter_by(role="student").all()

    return jsonify([
        {
            "id": s.id,
            "name": s.name,
            "email": s.email,
            "phone": s.phone,
            "role": s.role,
            "created_at": s.created_at.isoformat()
        }
        for s in students
    ])


# ---------------------------------------------------
# GET ONE STUDENT (ADMIN)
# ---------------------------------------------------
@students_bp.route("/<int:student_id>", methods=["GET"])
@login_required
@admin_required
def get_student(student_id):
    student = User.query.filter_by(id=student_id, role="student").first()
    if not student:
        return jsonify({"error": "Student not found"}), 404

    return jsonify({
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "phone": student.phone,
        "role": student.role,
        "created_at": student.created_at.isoformat()
    })


# ---------------------------------------------------
# CREATE A STUDENT (ADMIN)
# ---------------------------------------------------
@students_bp.route("/", methods=["POST"])
@login_required
@admin_required
def create_student():
    data = request.get_json()

    required = ["name", "email", "password"]
    for field in required:
        if field not in data:
            return jsonify({"error": f"{field} is required"}), 400

    existing_email = User.query.filter_by(email=data["email"]).first()
    if existing_email:
        return jsonify({"error": "Email already exists"}), 409

    student = User(
        name=data["name"],
        email=data["email"],
        password_hash=User.hash_password(data["password"]),
        phone=data.get("phone"),
        role="student"
    )

    db.session.add(student)
    db.session.commit()

    return jsonify({"message": "Student created", "id": student.id}), 201


# ---------------------------------------------------
# UPDATE A STUDENT (ADMIN)
# ---------------------------------------------------
@students_bp.route("/<int:student_id>", methods=["PUT"])
@login_required
@admin_required
def update_student(student_id):
    student = User.query.filter_by(id=student_id, role="student").first()
    if not student:
        return jsonify({"error": "Student not found"}), 404

    data = request.get_json()

    student.name = data.get("name", student.name)
    student.email = data.get("email", student.email)
    student.phone = data.get("phone", student.phone)

    if "password" in data:
        student.password_hash = User.hash_password(data["password"])

    db.session.commit()

    return jsonify({"message": "Student updated"})


# ---------------------------------------------------
# DELETE A STUDENT (ADMIN)
# ---------------------------------------------------
@students_bp.route("/<int:student_id>", methods=["DELETE"])
@login_required
@admin_required
def delete_student(student_id):
    student = User.query.filter_by(id=student_id, role="student").first()
    if not student:
        return jsonify({"error": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()

    return jsonify({"message": "Student deleted"})
