from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

output_path = "EPPS_Test_Checklist.xlsx"

# Workbook setup
wb = Workbook()
ws = wb.active
ws.title = "EPPS Test Checklist"

# Header row
headers = ["Test ID", "Feature / Scenario", "Expected Behavior", "Actual Result", "Pass/Fail", "Remarks"]
ws.append(headers)

# Style headers
header_fill = PatternFill(start_color="BDD7EE", end_color="BDD7EE", fill_type="solid")
header_font = Font(bold=True, color="000000")
for col in range(1, len(headers)+1):
    cell = ws.cell(row=1, column=col)
    cell.fill = header_fill
    cell.font = header_font
    cell.alignment = Alignment(horizontal="center", vertical="center")

# Test cases
tests = [
    ("TS-01", "Load Project Data", "WBS and Gantt display correctly when project loads"),
    ("TS-02", "Drag Activity (Reschedule)", "Bar moves to nearest working day, CPM recalculates instantly"),
    ("TS-03", "Add Resource", "New Labour/Non-Labour/Cost added and saved properly"),
    ("TS-04", "Baseline Creation", "Baseline assigned and visible in comparison view"),
    ("TS-05", "Dependency Update", "Changing predecessor auto-updates successors"),
    ("TS-06", "JS↔Python Event Bridge", "Snapped dates visually reflected without reload"),
    ("TS-07", "Project Hierarchy", "WBS expands/collapses and activities load correctly"),
    ("TS-08", "Resource Tab Fields", "Resource ID, Type, Rate, and Limits displayed/validated"),
    ("TS-09", "CPM Summary Table", "Critical path displayed, float values correct"),
    ("TS-10", "Save & Reload Project", "All changes persist correctly in epps_data.db"),
]

# Add rows
for tid, feature, expected in tests:
    ws.append([tid, feature, expected, "", "", ""])  # Empty columns for tester input

# Adjust column widths
widths = [12, 35, 50, 25, 12, 35]
for i, w in enumerate(widths, start=1):
    ws.column_dimensions[chr(64+i)].width = w

# Freeze top row
ws.freeze_panes = "A2"

# Save workbook
wb.save(output_path)
print(f"✅ Excel test checklist generated: {output_path}")
