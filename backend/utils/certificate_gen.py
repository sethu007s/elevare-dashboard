# backend/utils/certificate_gen.py
import os
import qrcode
from datetime import datetime
from reportlab.lib.pagesizes import landscape, A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.lib import colors
from PIL import Image

CERT_DIR = os.getenv("CERT_DIR", "uploads/certificates")
os.makedirs(CERT_DIR, exist_ok=True)

def _generate_cert_number(student_id, course_id):
    stamp = datetime.utcnow().strftime("%Y%m%d%H%M%S")
    return f"CERT-{stamp}-{student_id}-{course_id}"

def create_certificate_pdf(student_name, course_title, issued_on, cert_number, verify_url):
    filename = f"{cert_number}.pdf"
    filepath = os.path.join(CERT_DIR, filename)

    width, height = landscape(A4)
    c = canvas.Canvas(filepath, pagesize=(width, height))

    margin = 15 * mm
    # Background white
    c.setFillColorRGB(1,1,1)
    c.rect(0,0,width,height, stroke=0, fill=1)

    # Border
    c.setStrokeColor(colors.HexColor("#1f4db1"))
    c.setLineWidth(4)
    c.rect(margin/2, margin/2, width-margin, height-margin, stroke=1, fill=0)

    # Title
    c.setFont("Helvetica-Bold", 32)
    c.setFillColor(colors.HexColor("#0b2545"))
    c.drawCentredString(width/2, height - 60, "Certificate of Completion")

    c.setFont("Helvetica", 16)
    c.setFillColor(colors.HexColor("#333333"))
    c.drawCentredString(width/2, height - 100, "This is to certify that")

    c.setFont("Helvetica-Bold", 28)
    c.setFillColor(colors.HexColor("#111111"))
    c.drawCentredString(width/2, height - 150, student_name)

    c.setFont("Helvetica", 18)
    c.setFillColor(colors.HexColor("#333333"))
    course_text = f"has successfully completed the course: {course_title}"
    c.drawCentredString(width/2, height - 190, course_text)

    c.setFont("Helvetica", 12)
    c.setFillColor(colors.HexColor("#555555"))
    c.drawString(margin + 20, margin + 60, f"Issued on: {issued_on.strftime('%B %d, %Y')}")
    c.drawString(margin + 20, margin + 40, f"Certificate No: {cert_number}")

    # Signature area
    sig_y = margin + 60
    c.line(width - 240, sig_y - 10, width - 40, sig_y - 10)
    c.setFont("Helvetica", 12)
    c.drawString(width - 240, sig_y - 30, "Authorized Signatory")
    c.drawString(width - 240, sig_y - 46, "Elevare Academy")

    # Generate QR code
    qr = qrcode.QRCode(box_size=6, border=1)
    qr.add_data(verify_url)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="black", back_color="white").convert("RGB")

    qr_size = 110
    qr_img = qr_img.resize((qr_size, qr_size), Image.LANCZOS)
    img_reader = ImageReader(qr_img)

    qr_x = margin + 20
    qr_y = margin + 10
    c.drawImage(img_reader, qr_x, qr_y, width=qr_size, height=qr_size)

    c.setFont("Helvetica", 9)
    c.drawString(qr_x + qr_size + 10, qr_y + (qr_size/2), "Scan to verify this certificate")

    # Footer watermark
    c.setFont("Helvetica-Oblique", 9)
    c.setFillColor(colors.HexColor("#888888"))
    c.drawCentredString(width/2, 15, "Elevare Academy — Where Growth Meets Possibility")

    c.save()
    return filepath
