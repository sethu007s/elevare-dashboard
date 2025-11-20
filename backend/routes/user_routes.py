from flask import Blueprint, request, jsonify
from database import db
from models import User
from utils.jwt_utils import require_admin, require_auth

users_bp = Blueprint("users", __name__)


# LIST USERS (ADMIN)
@users_bp.get("/")
@require_admin
def list_users(user):
    users = User.query.all()
    return jsonify([
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "created_at": u.created_at
        }
        for u in users
    ])


# GET SINGLE USER
@users_bp.get("/<int:id>")
@require_auth
def single_user(user, id):
    u = User.query.get(id)
    if not u:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "role": u.role
    })


# UPDATE USER (ADMIN)
@users_bp.put("/<int:id>")
@require_admin
def update_user(admin, id):
    u = User.query.get(id)
    if not u:
        return jsonify({"error": "User not found"}), 404

    data = request.json
    u.name = data.get("name", u.name)
    u.email = data.get("email", u.email)
    u.role = data.get("role", u.role)

    db.session.commit()
    return jsonify({"msg": "updated"})


# DELETE USER (ADMIN)
@users_bp.delete("/<int:id>")
@require_admin
def delete_user(admin, id):
    u = User.query.get(id)
    if not u:
        return jsonify({"error": "User not found"}), 404

    db.session.delete(u)
    db.session.commit()
    return jsonify({"msg": "deleted"})
