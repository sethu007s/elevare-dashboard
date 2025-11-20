import os

class Config:
    SECRET_KEY = "supersecret"
    SQLALCHEMY_DATABASE_URI = "mysql+pymysql://root:@localhost/elevare_db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = "jwt-secret-key"

    # Upload folder
    UPLOAD_FOLDER = "uploads/"

    # Razorpay configuration
    RAZORPAY_KEY_ID = "your_key_id"
    RAZORPAY_KEY_SECRET = "your_key_secret"
SMTP_HOST = "smtp.example.com"
SMTP_PORT = 587
SMTP_USER = "no-reply@example.com"
SMTP_PASS = "supersecret"
SMTP_FROM = "Elevare Academy <no-reply@example.com>"
