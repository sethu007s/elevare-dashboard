# backend/routes/certificate_routes.py

from flask import Blueprint, request, jsonify, send_file
from database import db
from models import Certificate, Enrollment, Course, User
from jwt_utils import login_required, admin_required, get_current_user
from fpdf import FPDF
import os
from datetime import datetime

certificates_bp = Blueprint("certificates", __name__, url_prefix="/api/certificates")

CERT_DIR = "certificates"
os.makedirs(CERT_DIR, exist_ok=True)


# ---------------------------------------------------
# Helper: Generate unique certificate number
# ---------------------------------------------------
def generate_certificate_number(student_id, course_id):
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    return f"CERT-{student_id}-{course_id}-{timestamp}"


# ---------------------------------------------------
# Helper: Generate PDF certificate file
# ---------------------------------------------------
def generate_certificate_pdf(cert, student_name, course_name):
    filename = f"{CERT_DIR}/{cert.certificate_number}.pdf"

    pdf = FPDF(orientation="L", unit="mm", format="A4")
    pdf.add_page()

    pdf.set_font("Arial", "B", 28)
    pdf.cell(0, 20, "Certificate of Completion", ln=True, align="C")

    pdf.set_font("Arial", "", 18)
    pdf.ln(10)
    pdf.cell(0, 15, f"This certifies that", ln=True, align="C")

    pdf.set_font("Arial", "B", 24)
    pdf.cell(0, 15, student_name, ln=True, align="C")

    pdf.set_font("Arial", "", 18)
    pdf.ln(8)
    pdf.cell(0, 12, "has successfully completed the course", ln=True, align="C")

    pdf.set_font("Arial", "B", 22)
    pdf.cell(0, 15, course_name, ln=True, align="C")

    pdf.set_font("Arial", "", 14)
    pdf.ln(10)
    pdf.cell(0, 10, f"Certificate Number: {cert.certificate_number}", ln=True, align="C")
    pdf.cell(0, 10, f"Issued On: {cert.issued_at.strftime('%d-%m-%Y')}", ln=True, align="C")

    pdf.output(filename)

    return filename


# ---------------------------------------------------
# ADMIN: Issue certificate
# ---------------------------------------------------
@certificates_bp.route("/issue", methods=["POST"])
@login_required
@admin_required
def issue_certificate():
    data = request.get_json()

    if "enrollment_id" not in data:
        return jsonify({"error": "enrollment_id is required"}), 400

    enrollment = Enrollment.query.get(data["enrollment_id"])
    if not enrollment:
        return jsonify({"error": "Enrollment not found"}), 404

    if enrollment.status != "paid":
        return jsonify({"error": "Student has not completed payment"}), 400

    # Prevent duplicates
    existing = Certificate.query.filter_by(enrollment_id=enrollment.id).first()
    if existing:
        return jsonify({
            "error": "Certificate already issued",
            "certificate_number": existing.certificate_number
        }), 409

    # Create new certificate record
    cert_number = generate_certificate_number(enrollment.student_id, enrollment.course_id)

    cert = Certificate(
        certificate_number=cert_number,
        enrollment_id=enrollment.id,
        student_id=enrollment.student_id,
        course_id=enrollment.course_id
    )

    db.session.add(cert)
    db.session.commit()

    # Generate PDF file
    student = User.query.get(cert.student_id)
    course = Course.query.get(cert.course_id)
    filepath = generate_certificate_pdf(cert, student.name, course.name)

    cert.file_path = filepath
    db.session.commit()

    return jsonify({
        "message": "Certificate issued",
        "certificate_number": cert.certificate_number,
        "file_path": filepath
    }), 201


# ---------------------------------------------------
# STUDENT: My certificates
# ---------------------------------------------------
@certificates_bp.route("/my", methods=["GET"])
@login_required
def my_certificates():
    user = get_current_user()

    certificates = Certificate.query.filter_by(student_id=user.id).all()

    return jsonify([
        {
            "certificate_number": c.certificate_number,
            "course_id": c.course_id,
            "course_name": c.course.name if c.course else None,
            "issued_at": c.issued_at.isoformat(),
        }
        for c in certificates
    ])


# ---------------------------------------------------
# DOWNLOAD Certificate (Student or Admin)
# ---------------------------------------------------
@certificates_bp.route("/download/<string:cert_number>", methods=["GET"])
@login_required
def download_certificate(cert_number):
    user = get_current_user()

    cert = Certificate.query.filter_by(certificate_number=cert_number).first()
    if not cert:
        return jsonify({"error": "Certificate not found"}), 404

    # Permission: student can only download own certificate
    if user.role != "admin" and cert.student_id != user.id:
        return jsonify({"error": "Access denied"}), 403

    if not cert.file_path or not os.path.exists(cert.file_path):
        return jsonify({"error": "Certificate file missing"}), 500

    return send_file(cert.file_path, as_attachment=True)


# ---------------------------------------------------
# PUBLIC: Verify certificate
# ---------------------------------------------------
@certificates_bp.route("/verify/<string:cert_number>", methods=["GET"])
def verify_certificate(cert_number):
    cert = Certificate.query.filter_by(certificate_number=cert_number).first()

    if not cert:
        return jsonify({"valid": False, "message": "Certificate not found"})

    student = User.query.get(cert.student_id)
    course = Course.query.get(cert.course_id)

    return jsonify({
        "valid": True,
        "certificate_number": cert.certificate_number,
        "student_name": student.name if student else None,
        "course_name": course.name if course else None,
        "issued_at": cert.issued_at.isoformat()
    })
