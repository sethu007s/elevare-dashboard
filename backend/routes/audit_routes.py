# backend/routes/audit_routes.py

from flask import Blueprint, request, jsonify
from database import db
from models import AuditLog, User
from jwt_utils import login_required, admin_required
from sqlalchemy import and_
from datetime import datetime

audit_bp = Blueprint("audit", __name__, url_prefix="/api/audit")


# ---------------------------------------------------
# ADMIN: List audit logs (with filters)
# ---------------------------------------------------
@audit_bp.route("/", methods=["GET"])
@login_required
@admin_required
def list_audit_logs():
    user_id = request.args.get("user_id")
    action = request.args.get("action")
    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")
    page = int(request.args.get("page", 1))
    limit = int(request.args.get("limit", 50))

    query = AuditLog.query

    # Apply filters
    if user_id:
        query = query.filter(AuditLog.user_id == int(user_id))

    if action:
        query = query.filter(AuditLog.action.ilike(f"%{action}%"))

    if start_date:
        sd = datetime.strptime(start_date, "%Y-%m-%d")
        query = query.filter(AuditLog.timestamp >= sd)

    if end_date:
        ed = datetime.strptime(end_date, "%Y-%m-%d")
        query = query.filter(AuditLog.timestamp <= ed)

    # Pagination
    logs = query.order_by(AuditLog.timestamp.desc()).paginate(page=page, per_page=limit, error_out=False)

    return jsonify({
        "page": page,
        "total": logs.total,
        "pages": logs.pages,
        "results": [
            {
                "id": log.id,
                "user_id": log.user_id,
                "user_name": log.user.name if log.user else None,
                "action": log.action,
                "details": log.details,
                "timestamp": log.timestamp.isoformat()
            }
            for log in logs.items
        ]
    })


# ---------------------------------------------------
# ADMIN: Export audit logs (no pagination)
# ---------------------------------------------------
@audit_bp.route("/export", methods=["GET"])
@login_required
@admin_required
def export_audit_logs():
    logs = AuditLog.query.order_by(AuditLog.timestamp.desc()).all()

    return jsonify([
        {
            "id": log.id,
            "user_id": log.user_id,
            "user_name": log.user.name if log.user else None,
            "action": log.action,
            "details": log.details,
            "timestamp": log.timestamp.isoformat()
        }
        for log in logs
    ])


# ---------------------------------------------------
# Optional helper endpoint (only for debugging)
# ---------------------------------------------------
@audit_bp.route("/actions", methods=["GET"])
@login_required
@admin_required
def list_actions():
    actions = db.session.query(AuditLog.action).distinct().all()
    return jsonify([a[0] for a in actions])
