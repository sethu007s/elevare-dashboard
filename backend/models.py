from datetime import datetime
from database import db


# ---------------------------------------------------------
# USER MODEL
# ---------------------------------------------------------
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default="student")  # admin | student
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    enrollments = db.relationship("Enrollment", back_populates="user", cascade="all, delete")
    payments = db.relationship("Payment", back_populates="user", cascade="all, delete")
    certificates = db.relationship("Certificate", back_populates="user", cascade="all, delete")

    def __repr__(self):
        return f"<User {self.id} - {self.email}>"


# ---------------------------------------------------------
# COURSE MODEL
# ---------------------------------------------------------
class Course(db.Model):
    __tablename__ = "courses"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Integer, nullable=False)
    duration_days = db.Column(db.Integer, nullable=True)
    thumb = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    enrollments = db.relationship("Enrollment", back_populates="course", cascade="all, delete")
    payments = db.relationship("Payment", back_populates="course", cascade="all, delete")
    certificates = db.relationship("Certificate", back_populates="course", cascade="all, delete")

    def __repr__(self):
        return f"<Course {self.id} - {self.title}>"


# ---------------------------------------------------------
# ENROLLMENT MODEL
# ---------------------------------------------------------
class Enrollment(db.Model):
    __tablename__ = "enrollments"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False)

    enrolled_on = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default="enrolled")  # enrolled | completed | cancelled

    user = db.relationship("User", back_populates="enrollments")
    course = db.relationship("Course", back_populates="enrollments")

    def __repr__(self):
        return f"<Enrollment User={self.user_id}, Course={self.course_id}>"


# ---------------------------------------------------------
# PAYMENT MODEL
# ---------------------------------------------------------
class Payment(db.Model):
    __tablename__ = "payments"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False)

    amount = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(20), default="pending")  # pending | paid | failed

    transaction_id = db.Column(db.String(120), nullable=True)
    mode = db.Column(db.String(50), default="online")  # card, razorpay, upi, cash
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship("User", back_populates="payments")
    course = db.relationship("Course", back_populates="payments")

    def __repr__(self):
        return f"<Payment {self.id} - User={self.user_id}, Course={self.course_id}>"


# ---------------------------------------------------------
# CERTIFICATE MODEL
# ---------------------------------------------------------
class Certificate(db.Model):
    __tablename__ = "certificates"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False)

    certificate_number = db.Column(db.String(50), unique=True, nullable=False)
    issued_on = db.Column(db.DateTime, default=datetime.utcnow)
    pdf_file = db.Column(db.String(255), nullable=True)
    qr_code = db.Column(db.String(255), nullable=True)

    user = db.relationship("User", back_populates="certificates")
    course = db.relationship("Course", back_populates="certificates")

    def __repr__(self):
        return f"<Certificate {self.certificate_number}>"


# ---------------------------------------------------------
# AUDIT LOG MODEL
# ---------------------------------------------------------
class AuditLog(db.Model):
    __tablename__ = "audit_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_email = db.Column(db.String(120), nullable=True)
    action = db.Column(db.String(255), nullable=False)
    ip_address = db.Column(db.String(50), nullable=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<AuditLog {self.action}>"
