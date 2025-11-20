from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

from app import db, socketio
from models import AuditLog, User

audit_bp = Blueprint("audit", __name__, url_prefix="/api/audit")


# -----------------------------------------------------------------------------
# Helper: Record audit event (DB + realtime WebSocket emit)
# -----------------------------------------------------------------------------
def record_audit(user_id, action, details=""):
    log = AuditLog(
        user_id=user_id,
        action=action,
        details=details,
        timestamp=datetime.utcnow()
    )
    db.session.add(log)
    db.session.commit()

    # Payload for WebSocket
    payload = {
        "id": log.id,
        "user_id": user_id,
        "username": User.query.get(user_id).username if user_id else None,
        "action": action,
        "details": details,
        "timestamp": log.timestamp.isoformat() + "Z",
    }

    # Emit real-time event
    socketio.emit("audit:new", payload, namespace="/audit")

    return log


# -----------------------------------------------------------------------------
# GET /api/audit  — list logs with filters & pagination
# -----------------------------------------------------------------------------
@audit_bp.get("/")
@jwt_required()
def get_audit_logs():
    identity = get_jwt_identity()
    role_id = identity.get("role_id")

    # Only ADMIN can view logs
    if role_id != 1:
        return jsonify({"error": "Unauthorized"}), 403

    query = AuditLog.query

    # Filters
    user_id = request.args.get("user_id")
    action = request.args.get("action")
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")

    if user_id:
        query = query.filter(AuditLog.user_id == int(user_id))

    if action:
        query = query.filter(AuditLog.action.ilike(f"%{action}%"))

    if start_date:
        try:
            dt = datetime.fromisoformat(start_date)
            query = query.filter(AuditLog.timestamp >= dt)
        except:
            pass

    if end_date:
        try:
            dt = datetime.fromisoformat(end_date)
            query = query.filter(AuditLog.timestamp <= dt)
        except:
            pass

    # Pagination
    page = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 20))

    logs = query.order_by(AuditLog.timestamp.desc()).paginate(page=page, per_page=per_page)

    results = [
        {
            "id": log.id,
            "user_id": log.user_id,
            "username": log.user.username if log.user else None,
            "action": log.action,
            "details": log.details,
            "timestamp": log.timestamp.isoformat() + "Z",
        }
        for log in logs.items
    ]

    return jsonify({
        "items": results,
        "total": logs.total,
        "page": logs.page,
        "pages": logs.pages,
    })


# -----------------------------------------------------------------------------
# POST /api/audit  — create log (admins only)
# -----------------------------------------------------------------------------
@audit_bp.post("/")
@jwt_required()
def create_audit_log():
    identity = get_jwt_identity()
    role_id = identity.get("role_id")
    user_id = identity.get("user_id")

    if role_id != 1:
        return jsonify({"error": "Unauthorized"}), 403

    data = request.json

    action = data.get("action")
    details = data.get("details", "")

    if not action:
        return jsonify({"error": "Action is required"}), 400

    log = record_audit(user_id=user_id, action=action, details=details)

    return jsonify({
        "message": "Audit log created",
        "id": log.id
    }), 201


# -----------------------------------------------------------------------------
# DELETE /api/audit/<id> — delete single log
# -----------------------------------------------------------------------------
@audit_bp.delete("/<int:log_id>")
@jwt_required()
def delete_audit_log(log_id):
    identity = get_jwt_identity()

    if identity.get("role_id") != 1:
        return jsonify({"error": "Unauthorized"}), 403

    log = AuditLog.query.get_or_404(log_id)

    db.session.delete(log)
    db.session.commit()

    return jsonify({"message": "Log deleted"}), 200


# -----------------------------------------------------------------------------
# DELETE /api/audit  — delete all logs (RESET)
# -----------------------------------------------------------------------------
@audit_bp.delete("/")
@jwt_required()
def clear_audit_logs():
    identity = get_jwt_identity()

    if identity.get("role_id") != 1:
        return jsonify({"error": "Unauthorized"}), 403

    deleted = AuditLog.query.delete()
    db.session.commit()

    return jsonify({
        "message": f"All logs cleared ({deleted} entries)"
    })
