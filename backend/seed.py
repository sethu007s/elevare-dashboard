from database import db
from app import app
from models import User, Course, Student
from werkzeug.security import generate_password_hash

with app.app_context():

    print("Seeding DB...")

    # Sample courses
    sample_courses = [
        Course(title="Primavera P6", description="Full Planning & Scheduling", price=10000),
        Course(title="Primavera Risk Analysis", description="Risk Simulation", price=7000),
        Course(title="Power BI for Construction", description="Dashboards & Analytics", price=9000),
    ]

    db.session.add_all(sample_courses)

    # Sample student
    student = Student(
        name="Demo Student",
        email="demo@student.com",
        phone="9876543210"
    )
    db.session.add(student)

    db.session.commit()

    print("✔ Seed complete.")
