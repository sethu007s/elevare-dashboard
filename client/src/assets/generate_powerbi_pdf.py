# generate_powerbi_pdf.py
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Frame, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from datetime import datetime
from pathlib import Path

OUTPUT = Path("PowerBI_Training_Schedule_Elevare_Academy.pdf")
LOGO = Path("ElevareAcademyLogo.png")  # place your logo here
today = datetime.now().strftime("%d-%m-%Y")

def create_pdf():
    width, height = A4
    c = canvas.Canvas(str(OUTPUT), pagesize=A4)

    # Header: logo + title
    if LOGO.exists():
        c.drawImage(str(LOGO), 20*mm, height - 30*mm, width=40*mm, preserveAspectRatio=True, mask='auto')
    c.setFont("Helvetica-Bold", 16)
    c.drawString(65*mm, height - 22*mm, "Power BI for Construction Planning")
    c.setFont("Helvetica", 10)
    c.drawString(65*mm, height - 28*mm, "Elevare Academy — Where Growth Meets Possibility")
    c.setFont("Helvetica", 9)
    c.drawRightString(width - 20*mm, height - 22*mm, f"Date: {today}")

    # Intro paragraph
    styles = getSampleStyleSheet()
    normal = styles["Normal"]
    intro_text = (
        "This practical, hands-on Power BI training is tailored for construction planners and "
        "project control professionals. The schedule below lists sessions, durations and expected outcomes."
    )
    p = Paragraph(intro_text, normal)
    frame = Frame(20*mm, height - 85*mm, width - 40*mm, 30*mm, showBoundary=0)
    frame.addFromList([p], c)

    # Schedule table
    table_data = [
        ["Session", "Duration", "Topics Covered", "Learning Outcome / Exercise"],
        ["1", "3 hrs", "Intro to Power BI & Data sources (Excel, CSV, Primavera/XER)", "Connect & clean sample data"],
        ["2", "3 hrs", "Power Query: Merge, Append, Transform", "Transform schedule & cost exports"],
        ["3", "3 hrs", "Data Model Design: star schema", "Combine WBS, activities, resources"],
        ["4", "3 hrs", "DAX Basics: measures, time-intel", "Create Planned vs Actual measures"],
        ["5", "3 hrs", "Visualizations & UX", "Build interactive visuals & slicers"],
        ["6", "3 hrs", "Advanced DAX & optimization", "Optimize slow measures"],
        ["7", "3 hrs", "Dashboard Design & bookmarks", "Publish a project dashboard"],
        ["8", "3 hrs", "Power BI Service: publish & refresh", "Publish & schedule refresh"],
        ["9", "2 hrs", "Capstone: Build dashboard", "End-to-end dashboard build"],
        ["10", "2 hrs", "Q&A & Certification tips", "Next steps & resources"],
    ]
    col_widths = [18*mm, 28*mm, 80*mm, 50*mm]
    table = Table(table_data, colWidths=col_widths, repeatRows=1)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#4F46E5")),
        ('TEXTCOLOR',(0,0),(-1,0),colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,-1), 9),
        ('GRID', (0,0), (-1,-1), 0.4, colors.grey),
        ('VALIGN',(0,0),(-1,-1),'TOP'),
    ]))
    w, h = table.wrapOn(c, width - 40*mm, height)
    table.drawOn(c, 20*mm, height - 220*mm)

    # Footer and watermark corner
    c.setFont("Helvetica-Oblique", 8)
    c.drawString(20*mm, 12*mm, "Trainer: S. Sethusubramanian — Contact: ssspcivil@gmail.com")
    c.setFont("Helvetica", 8)
    c.setFillColor(colors.HexColor("#E6E6E6"))
    c.drawRightString(width - 12*mm, 12*mm, "Elevare Academy — Where Growth Meets Possibility")

    c.showPage()
    c.save()

if __name__ == "__main__":
    create_pdf()
    print(f"PDF generated: {OUTPUT.resolve()}")
