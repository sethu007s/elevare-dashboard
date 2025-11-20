from flask import Blueprint, request, jsonify
from db import get_db_connection
import bcrypt

students_bp = Blueprint('students', __name__)
from flask import Blueprint, request, jsonify
from db import get_db_connection
from flask_jwt_extended import jwt_required, get_jwt_identity

student_dash_bp = Blueprint("student_dashboard", __name__)


# -----------------------------
# Student Profile
# -----------------------------
@student_dash_bp.route("/api/student/profile", methods=["GET"])
@jwt_required()
def student_profile():
    identity = get_jwt_identity()
    student_id = identity["user_id"]

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT id, name, email, phone FROM students WHERE id=%s", (student_id,))
    profile = cursor.fetchone()

    cursor.close()
    conn.close()

    return jsonify(profile)

# ---------------------------
# Get all students
# ---------------------------
@students_bp.route("/api/students", methods=["GET"])
def get_students():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM students ORDER BY id DESC")
    students = cursor.fetchall()

    cursor.close()
    conn.close()
    return jsonify(students)


# ---------------------------
# Get one student
# ---------------------------
@students_bp.route("/api/students/<int:id>", methods=["GET"])
def get_student(id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM students WHERE id=%s", (id,))
    student = cursor.fetchone()

    cursor.close()
    conn.close()
    return jsonify(student)


# ---------------------------
# Add new student
# ---------------------------
@students_bp.route("/api/students", methods=["POST"])
def add_student():
    data = request.form
    name = data.get("name")
    email = data.get("email")
    phone = data.get("phone")
    password = data.get("password")

    hashed_pw = bcrypt.hashpw(password.encode(), bcrypt.gensalt())

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO students (name, email, phone, password) VALUES (%s, %s, %s, %s)",
        (name, email, phone, hashed_pw)
    )
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"message": "Student added successfully"}), 201


# ---------------------------
# Update student
# ---------------------------
@students_bp.route("/api/students/<int:id>", methods=["PUT"])
def update_student(id):
    data = request.form
    name = data.get("name")
    email = data.get("email")
    phone = data.get("phone")

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE students SET name=%s, email=%s, phone=%s WHERE id=%s
    """, (name, email, phone, id))

    conn.commit()
    cursor.close()
    conn.close()

    return jsonify({"message": "Student updated"})

@student_dash_bp.route("/api/student/enrollments", methods=["GET"])
@jwt_required()
def student_enrollments():
    identity = get_jwt_identity()
    student_id = identity["user_id"]

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT c.id, c.title, c.thumbnail, c.description, e.enrolled_on
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        WHERE e.student_id = %s
        ORDER BY e.id DESC
    """, (student_id,))

    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    return jsonify(rows)

# ---------------------------
# Delete student
# ---------------------------
@students_bp.route("/api/students/<int:id>", methods=["DELETE"])
def delete_student(id):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM students WHERE id=%s", (id,))
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"message": "Student deleted"})
from student_dashboard import student_dash_bp
app.register_blueprint(student_dash_bp)
