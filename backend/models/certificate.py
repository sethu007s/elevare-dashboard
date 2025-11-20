# models/certificate.py
from extensions import db
from datetime import datetime

class Certificate(db.Model):
    __tablename__ = "certificates"

    id = db.Column(db.Integer, primary_key=True)
    cert_number = db.Column(db.String(64), unique=True, nullable=False)
    student_id = db.Column(db.Integer, nullable=False)
    course_id = db.Column(db.Integer, nullable=False)
    file_path = db.Column(db.String(512), nullable=False)  # relative path to PDF file
    issued_at = db.Column(db.DateTime, default=datetime.utcnow)
    created_by = db.Column(db.Integer, nullable=True)  # admin id who issued (optional)
