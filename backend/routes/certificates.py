# routes/certificates.py
from flask import Blueprint, request, jsonify, send_file, url_for
from flask_jwt_extended import jwt_required, get_jwt_identity
from io import BytesIO
from datetime import datetime
import qrcode
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from sqlalchemy import desc
from app import db
from models import Certificate, User, Course

cert_bp = Blueprint('certificates', __name__, url_prefix='/api/certificates')

# -------------------------------
# Issue Certificate (Admin Only)
# -------------------------------
@cert_bp.route('/issue', methods=['POST'])
@jwt_required()
def issue_certificate():
    current_user = get_jwt_identity()
    if current_user['role_id'] != 1:  # Admin role
        return jsonify({'msg': 'Unauthorized'}), 403

    data = request.get_json() or {}
    student_id = data.get('student_id')
    course_id = data.get('course_id')
    issue_date = data.get('issue_date') or datetime.utcnow().date()

    student = User.query.get(student_id)
    course = Course.query.get(course_id)

    if not student or not course:
        return jsonify({'msg':'Invalid student or course ID'}), 400

    # Generate certificate number
    cert_number = f"CERT-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}-{student_id}-{course_id}"

    certificate = Certificate(
        student_id=student_id,
        course_id=course_id,
        issue_date=issue_date,
        certificate_number=cert_number
    )
    db.session.add(certificate)
    db.session.commit()
    return jsonify({'msg':'Certificate issued','id': certificate.id,'certificate_number': cert_number}), 201

# -------------------------------
# List All Certificates (Admin)
# -------------------------------
@cert_bp.route('/admin', methods=['GET'])
@jwt_required()
def list_certificates_admin():
    current_user = get_jwt_identity()
    if current_user['role_id'] != 1:
        return jsonify({'msg': 'Unauthorized'}), 403

    certs = Certificate.query.order_by(desc(Certificate.issue_date)).all()
    result = []
    for c in certs:
        result.append({
            'id': c.id,
            'certificate_number': c.certificate_number,
            'student_name': c.student.full_name,
            'course_name': c.course.title,
            'issue_date': c.issue_date.strftime('%Y-%m-%d')
        })
    return jsonify(result)

# -------------------------------
# List Student Certificates
# -------------------------------
@cert_bp.route('/me', methods=['GET'])
@jwt_required()
def list_my_certificates():
    current_user = get_jwt_identity()
    user_id = int(current_user['user_id'])
    certs = Certificate.query.filter_by(student_id=user_id).order_by(desc(Certificate.issue_date)).all()
    result = []
    for c in certs:
        result.append({
            'id': c.id,
            'certificate_number': c.certificate_number,
            'course_name': c.course.title,
            'issue_date': c.issue_date.strftime('%Y-%m-%d')
        })
    return jsonify(result)

# -------------------------------
# Verify Certificate (Public)
# -------------------------------
@cert_bp.route('/verify/<string:cert_number>', methods=['GET'])
def verify_certificate(cert_number):
    cert = Certificate.query.filter_by(certificate_number=cert_number).first()
    if not cert:
        return jsonify({'msg':'Certificate not found'}), 404
    return jsonify({
        'student_name': cert.student.full_name,
        'course_name': cert.course.title,
        'issue_date': cert.issue_date.strftime('%Y-%m-%d')
    })

# -------------------------------
# Download / View Certificate PDF
# -------------------------------
@cert_bp.route('/download/<int:id>', methods=['GET'])
@jwt_required()
def download_certificate(id):
    cert = Certificate.query.get(id)
    if not cert:
        return jsonify({'msg':'Certificate not found'}), 404

    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    # Certificate Header
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width/2, height-100, "Elevare Academy Certificate")

    # Student Name
    c.setFont("Helvetica", 20)
    c.drawCentredString(width/2, height-180, f"Awarded to: {cert.student.full_name}")

    # Course Name
    c.drawCentredString(width/2, height-220, f"For successfully completing the course: {cert.course.title}")

    # Issue Date
    c.setFont("Helvetica", 16)
    c.drawCentredString(width/2, height-260, f"Issue Date: {cert.issue_date.strftime('%Y-%m-%d')}")

    # QR Code
    qr_data = url_for('certificates.verify_certificate', cert_number=cert.certificate_number, _external=True)
    qr_img = qrcode.make(qr_data)
    qr_buffer = BytesIO()
    qr_img.save(qr_buffer)
    qr_buffer.seek(0)
    c.drawInlineImage(qr_buffer, width-150, 50, 100, 100)

    c.showPage()
    c.save()
    buffer.seek(0)
    return send_file(buffer, as_attachment=False, mimetype='application/pdf',
                     download_name=f"certificate_{cert.id}.pdf")
