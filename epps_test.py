from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

output_path = "EPPS_Lean_TestPlan.pdf"

# Get base styles
styles = getSampleStyleSheet()

# Add unique custom styles
styles.add(ParagraphStyle(name='MyTitle', fontSize=18, leading=24, alignment=1, spaceAfter=20))
styles.add(ParagraphStyle(name='MyHeading', fontSize=14, leading=20, spaceBefore=10, spaceAfter=10, textColor=colors.darkblue))
styles.add(ParagraphStyle(name='MyBody', fontSize=11, leading=15))

# Setup document
doc = SimpleDocTemplate(output_path, pagesize=A4,
                        rightMargin=40, leftMargin=40,
                        topMargin=40, bottomMargin=30)

content = []

# Title section
content.append(Paragraph("EPPS Application – Lean Test Plan", styles['MyTitle']))
content.append(Paragraph("Objective: Validate core planning, scheduling, and resource management functionalities of the EPPS application with Gantt visualization, baseline, and CPM computations.", styles['MyBody']))
content.append(Spacer(1, 12))

# Feature overview
content.append(Paragraph("✅ Key Functional Modules", styles['MyHeading']))
modules = [
    ["Feature", "Description", "Expected Behavior"],
    ["1. Gantt Chart (Drag & Drop)", "Drag activity bars on Plotly chart with JS↔Python sync", "Bar moves, activity dates update, CPM recomputed"],
    ["2. CPM Engine", "Forward/Backward pass calculation with dependencies", "Critical path and float update instantly"],
    ["3. Resource Management", "Add/modify resources with type, rate, max usage", "Rates validated and total cost recalculated"],
    ["4. WBS Structure", "Hierarchical display of project tasks", "WBS collapsible and linked to activities"],
    ["5. Baseline Handling", "Create, assign, and compare baselines", "Baseline vs current dates shown in chart"],
    ["6. Data Persistence", "SQLite storage of projects, activities, dependencies", "All user changes saved permanently"],
    ["7. JS ↔ Python Bridge", "WebChannel bridge for event roundtrip", "Snapped dates reflected visually without refresh"]
]
table = Table(modules, hAlign='LEFT', colWidths=[130, 210, 150])
table.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), colors.lightblue),
    ('GRID', (0,0), (-1,-1), 0.5, colors.grey),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('VALIGN', (0,0), (-1,-1), 'TOP'),
]))
content.append(table)
content.append(Spacer(1, 12))

# Test Scenarios
content.append(Paragraph("🧪 Core Test Scenarios", styles['MyHeading']))
scenarios = [
    ["TS-01", "Load Project Data", "Open existing project and ensure WBS and Gantt populate correctly"],
    ["TS-02", "Drag Activity", "Move bar on Gantt; snapped to nearest workday; verify DB updates and CPM recalculated"],
    ["TS-03", "Add Resource", "Add new labour and cost resources; verify totals and rates"],
    ["TS-04", "Baseline Creation", "Assign baseline and update schedule; compare visually"],
    ["TS-05", "Dependency Recalc", "Change predecessor finish; successor reschedules correctly"],
    ["TS-06", "JS↔Python Event", "Check live date update and redraw on front-end instantly"],
    ["TS-07", "Project Hierarchy", "Ensure WBS under project tree expands/collapses correctly"],
]
table2 = Table(scenarios, hAlign='LEFT', colWidths=[60, 180, 250])
table2.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), colors.lightgrey),
    ('GRID', (0,0), (-1,-1), 0.4, colors.grey),
    ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
    ('VALIGN', (0,0), (-1,-1), 'TOP'),
]))
content.append(table2)
content.append(Spacer(1, 12))

# Test interaction steps
content.append(Paragraph("🎯 Sample Test Interactions", styles['MyHeading']))
steps = [
    "1️⃣ Launch EPPS and open project ‘Highway-Bridge-01’.",
    "2️⃣ Drag ‘Pile Foundation’ task by +2 days — observe snap to next working day.",
    "3️⃣ Watch auto recomputation of CPM; critical path highlighted in red.",
    "4️⃣ Add Labour resource ‘Formwork Crew’ (Rate ₹500/hr, Max 8 hr/day).",
    "5️⃣ Create Baseline ‘B1’, reschedule 2 tasks, open comparison view.",
    "6️⃣ Check Plotly bars show baseline below actual progress line.",
    "7️⃣ Save and reopen project — confirm persistence in `epps_data.db`."
]
for s in steps:
    content.append(Paragraph(s, styles['MyBody']))

content.append(Spacer(1, 18))
content.append(Paragraph("✅ Expected Result: Each feature operates seamlessly with JS↔Python sync, accurate CPM updates, and visual clarity.", styles['MyBody']))

# Generate PDF
doc.build(content)
print(f"✅ Test Plan PDF generated successfully at: {output_path}")
