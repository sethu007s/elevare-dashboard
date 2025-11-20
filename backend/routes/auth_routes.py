# backend/routes/auth_routes.py

from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from database import db
from models import User
from jwt_utils import generate_token, login_required

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


# ---------------------------------------------------
# REGISTER USER  (admin or student)
# ---------------------------------------------------
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    required_fields = ["name", "email", "password", "role"]
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"{field} is required"}), 400

    name = data["name"].strip()
    email = data["email"].lower().strip()
    password = data["password"]
    role = data["role"]

    if role not in ["admin", "student"]:
        return jsonify({"error": "Invalid role"}), 400

    existing = User.query.filter_by(email=email).first()
    if existing:
        return jsonify({"error": "Email already registered"}), 400

    hashed_pw = generate_password_hash(password)

    user = User(
        name=name,
        email=email,
        password_hash=hashed_pw,
        role=role
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({
        "message": "User registered successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 201


# ---------------------------------------------------
# LOGIN
# ---------------------------------------------------
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    if not data or "email" not in data or "password" not in data:
        return jsonify({"error": "Email & password required"}), 400

    email = data["email"].strip().lower()
    password = data["password"]

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid credentials"}), 401

    token = generate_token(user)

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    })


# ---------------------------------------------------
# GET CURRENT LOGGED-IN USER
# ---------------------------------------------------
@auth_bp.route("/me", methods=["GET"])
@login_required
def get_me():
    user = request.current_user
    return jsonify({
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role
    })


# ---------------------------------------------------
# REQUEST PASSWORD RESET (dummy for now)
# ---------------------------------------------------
@auth_bp.route("/request-reset", methods=["POST"])
def request_reset():
    data = request.get_json()
    email = data.get("email", "").lower().strip()

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "Email not found"}), 404

    # In PRO, generate token + send email
    return jsonify({"message": "Password reset link sent (simulated)"})


# ---------------------------------------------------
# RESET PASSWORD (update directly for now)
# ---------------------------------------------------
@auth_bp.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.get_json()

    email = data.get("email")
    new_password = data.get("new_password")

    if not email or not new_password:
        return jsonify({"error": "Email & new password required"}), 400

    user = User.query.filter_by(email=email.lower()).first()

    if not user:
        return jsonify({"error": "User not found"}), 404

    user.password_hash = generate_password_hash(new_password)
    db.session.commit()

    return jsonify({"message": "Password updated successfully"})
