# routes/audit_exports.py
from flask import Blueprint, request, Response, jsonify
from flask_jwt_extended import jwt_required
from app import db
from models import AuditLog
import csv
import io
from datetime import datetime
from reportlab.lib.pagesizes import letter, landscape
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle
from reportlab.lib import colors

exports_bp = Blueprint('exports', __name__, url_prefix='/api/exports')

def build_query_from_params(args):
    query = AuditLog.query
    user = args.get('user')
    action = args.get('action')
    start = args.get('start')
    end = args.get('end')
    if user:
        query = query.filter(AuditLog.user_name.ilike(f"%{user}%"))
    if action:
        query = query.filter(AuditLog.action.ilike(f"%{action}%"))
    if start:
        query = query.filter(AuditLog.timestamp >= datetime.fromisoformat(start))
    if end:
        query = query.filter(AuditLog.timestamp <= datetime.fromisoformat(end))
    query = query.order_by(AuditLog.timestamp.desc())
    return query

@exports_bp.route('/audit/csv', methods=['GET'])
@jwt_required()
def export_audit_csv():
    query = build_query_from_params(request.args)
    def generate():
        data_stream = io.StringIO()
        writer = csv.writer(data_stream)
        # header
        writer.writerow(["id","user_id","action","entity","entity_id","status","timestamp","ip_address","user_agent"])
        yield data_stream.getvalue()
        data_stream.seek(0)
        data_stream.truncate(0)
        # stream rows
        for row in query:
            writer.writerow([
                row.id, row.user_id, row.action, row.entity, row.entity_id, row.status,
                row.timestamp.isoformat(), row.ip_address, row.user_agent
            ])
            yield data_stream.getvalue()
            data_stream.seek(0)
            data_stream.truncate(0)
    # stream response
    return Response(generate(), mimetype='text/csv',
                    headers={"Content-Disposition":"attachment;filename=audit_logs.csv"})

@exports_bp.route('/audit/pdf', methods=['GET'])
@jwt_required()
def export_audit_pdf():
    query = build_query_from_params(request.args)
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(letter))
    data = [["ID","UserID","Action","Entity","EntityID","Status","Timestamp","IP"]]
    for r in query:
        data.append([r.id, r.user_id, r.action, r.entity or "", r.entity_id or "", r.status, r.timestamp.isoformat(), r.ip_address or ""])
    table = Table(data)
    table.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),colors.HexColor("#1976d2")),
        ('TEXTCOLOR',(0,0),(-1,0),colors.white),
        ('GRID',(0,0),(-1,-1),0.25,colors.grey),
        ('FONTSIZE',(0,0),(-1,-1),8)
    ]))
    doc.build([table])
    buffer.seek(0)
    return Response(buffer, mimetype='application/pdf', headers={"Content-Disposition":"attachment;filename=audit_logs.pdf"})
