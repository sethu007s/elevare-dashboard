# backend/jwt_utils.py
import datetime
import jwt
from flask import request, jsonify
from functools import wraps
from database import db
from models import User


# You will override this from app.config["SECRET_KEY"]
SECRET_KEY = "CHANGE_THIS_KEY"


def generate_token(user):
    """
    Create JWT access token (valid for 24 hours)
    """
    payload = {
        "user_id": user.id,
        "email": user.email,
        "role": user.role,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }

    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def decode_token(token):
    """
    Decode token and return payload or raise exception
    """
    return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])


# -------------------------
#   AUTH DECORATORS
# -------------------------

def login_required(f):
    """
    Ensures the request contains a valid JWT token.
    Injects `current_user` into the route.
    """

    @wraps(f)
    def decorated(*args, **kwargs):
        token = None

        # Token may come from header: Authorization: Bearer <token>
        if "Authorization" in request.headers:
            parts = request.headers["Authorization"].split(" ")
            if len(parts) == 2:
                token = parts[1]

        if not token:
            return jsonify({"error": "Token is missing"}), 401

        try:
            data = decode_token(token)
            user = User.query.get(data["user_id"])
            if user is None:
                return jsonify({"error": "Invalid token user"}), 401

        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401

        # attach user to request
        request.current_user = user

        return f(*args, **kwargs)

    return decorated


def admin_required(f):
    """
    Ensures only admin users can access.
    Must be used AFTER login_required.
    """

    @wraps(f)
    def decorated(*args, **kwargs):

        user = getattr(request, "current_user", None)

        if user is None:
            return jsonify({"error": "Unauthorized"}), 401

        if user.role != "admin":
            return jsonify({"error": "Admin access required"}), 403

        return f(*args, **kwargs)

    return decorated
