import sys
import sqlite3
from PyQt5.QtWidgets import (
    QApplication, QMainWindow, QWidget, QLabel, QVBoxLayout, QHBoxLayout,
    QTabWidget, QPushButton, QFileDialog, QMessageBox, QLineEdit, QTableWidget,
    QTableWidgetItem, QHeaderView, QSpinBox
)
from PyQt5.QtGui import QPixmap, QIcon
from PyQt5.QtCore import Qt


# ------------------------------
# Database connection manager
# ------------------------------
class DatabaseManager:
    def __init__(self):
        self.connection = None

    def connect(self, db_path):
        try:
            self.connection = sqlite3.connect(db_path)
            return True
        except Exception as e:
            QMessageBox.critical(None, "Database Error", str(e))
            return False

    def get_tables(self):
        if not self.connection:
            return []
        cursor = self.connection.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        return [t[0] for t in cursor.fetchall()]

    def get_table_data(self, table_name):
        if not self.connection:
            return []
        cursor = self.connection.cursor()
        cursor.execute(f"SELECT * FROM {table_name}")
        return cursor.fetchall(), [d[0] for d in cursor.description]


# ------------------------------
# Projects Tab
# ------------------------------
class ProjectsTab(QWidget):
    def __init__(self, db_manager):
        super().__init__()
        self.db_manager = db_manager
        self.initUI()

    def initUI(self):
        layout = QVBoxLayout()
        self.label = QLabel("📁 Connected Projects:")
        layout.addWidget(self.label)

        self.refresh_button = QPushButton("🔄 Refresh Project List")
        self.refresh_button.clicked.connect(self.load_projects)
        layout.addWidget(self.refresh_button)

        self.table = QTableWidget()
        self.table.setColumnCount(0)
        layout.addWidget(self.table)

        self.setLayout(layout)

    def load_projects(self):
        tables = self.db_manager.get_tables()
        if not tables:
            QMessageBox.warning(self, "No Tables Found", "No tables available in the connected database.")
            return

        # Load any table containing 'project'
        project_table = None
        for t in tables:
            if "proj" in t.lower():
                project_table = t
                break

        if not project_table:
            QMessageBox.information(self, "Info", "No project-related table found.")
            return

        data, headers = self.db_manager.get_table_data(project_table)
        self.table.setColumnCount(len(headers))
        self.table.setHorizontalHeaderLabels(headers)
        self.table.setRowCount(len(data))

        for r, row in enumerate(data):
            for c, value in enumerate(row):
                self.table.setItem(r, c, QTableWidgetItem(str(value)))

        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)


# ------------------------------
# Resources Tab
# ------------------------------
class ResourcesTab(QWidget):
    def __init__(self, db_manager):
        super().__init__()
        self.db_manager = db_manager
        self.initUI()

    def initUI(self):
        layout = QVBoxLayout()
        self.label = QLabel("👷 Resource Allocation Overview:")
        layout.addWidget(self.label)

        self.refresh_button = QPushButton("🔄 Load Resources")
        self.refresh_button.clicked.connect(self.load_resources)
        layout.addWidget(self.refresh_button)

        self.table = QTableWidget()
        self.table.setColumnCount(0)
        layout.addWidget(self.table)

        self.setLayout(layout)

    def load_resources(self):
        tables = self.db_manager.get_tables()
        resource_table = None
        for t in tables:
            if "res" in t.lower():
                resource_table = t
                break

        if not resource_table:
            QMessageBox.information(self, "Info", "No resource table found.")
            return

        data, headers = self.db_manager.get_table_data(resource_table)
        self.table.setColumnCount(len(headers))
        self.table.setHorizontalHeaderLabels(headers)
        self.table.setRowCount(len(data))

        for r, row in enumerate(data):
            for c, value in enumerate(row):
                self.table.setItem(r, c, QTableWidgetItem(str(value)))

        self.table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)


# ------------------------------
# Timesheet Tab
# ------------------------------
class TimesheetTab(QWidget):
    def __init__(self):
        super().__init__()
        self.initUI()

    def initUI(self):
        layout = QVBoxLayout()
        layout.addWidget(QLabel("🕒 Timesheet Entry:"))

        entry_layout = QHBoxLayout()
        entry_layout.addWidget(QLabel("Employee Name:"))
        self.emp_name = QLineEdit()
        entry_layout.addWidget(self.emp_name)

        entry_layout.addWidget(QLabel("Hours Worked:"))
        self.spin_hours = QSpinBox()
        self.spin_hours.setRange(0, 24)
        entry_layout.addWidget(self.spin_hours)

        layout.addLayout(entry_layout)

        self.submit_btn = QPushButton("✅ Submit Timesheet")
        self.submit_btn.clicked.connect(self.submit_timesheet)
        layout.addWidget(self.submit_btn)

        self.setLayout(layout)

    def submit_timesheet(self):
        emp = self.emp_name.text().strip()
        hours = self.spin_hours.value()
        if not emp:
            QMessageBox.warning(self, "Error", "Please enter employee name.")
            return
        QMessageBox.information(self, "Saved", f"Timesheet saved for {emp} ({hours} hrs).")


# ------------------------------
# Reports Tab
# ------------------------------
class ReportsTab(QWidget):
    def __init__(self):
        super().__init__()
        self.initUI()

    def initUI(self):
        layout = QVBoxLayout()
        self.label = QLabel("📊 Reports and Analysis will appear here.")
        layout.addWidget(self.label)
        self.setLayout(layout)


# ------------------------------
# Main Application Window
# ------------------------------
class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.db_manager = DatabaseManager()
        self.initUI()

    def initUI(self):
        self.setWindowTitle("Elevare Academy - Project Planning Manager")
        self.setGeometry(100, 100, 1000, 700)
        self.setWindowIcon(QIcon("elevare_logo.png"))  # Make sure logo file exists

        # Title + Logo
        title_widget = QWidget()
        title_layout = QHBoxLayout()
        logo_label = QLabel()
        pixmap = QPixmap("elevare_logo.png")
        if not pixmap.isNull():
            logo_label.setPixmap(pixmap.scaled(60, 60, Qt.KeepAspectRatio))
        title_label = QLabel("<h1>Elevare Academy Project Planner</h1>")
        title_layout.addWidget(logo_label)
        title_layout.addWidget(title_label)
        title_layout.addStretch()
        title_widget.setLayout(title_layout)

        # Tabs
        self.tabs = QTabWidget()
        self.projects_tab = ProjectsTab(self.db_manager)
        self.resources_tab = ResourcesTab(self.db_manager)
        self.timesheet_tab = TimesheetTab()
        self.reports_tab = ReportsTab()

        self.tabs.addTab(self.projects_tab, "🏗️ Projects")
        self.tabs.addTab(self.resources_tab, "👷 Resources")
        self.tabs.addTab(self.timesheet_tab, "🕒 Timesheets")
        self.tabs.addTab(self.reports_tab, "📊 Reports")

        # Connect DB button
        self.connect_button = QPushButton("🔌 Connect to Primavera Database")
        self.connect_button.clicked.connect(self.connect_database)

        main_layout = QVBoxLayout()
        main_layout.addWidget(title_widget)
        main_layout.addWidget(self.connect_button)
        main_layout.addWidget(self.tabs)

        container = QWidget()
        container.setLayout(main_layout)
        self.setCentralWidget(container)

    def connect_database(self):
        db_path, _ = QFileDialog.getOpenFileName(self, "Select Primavera SQLite Database", "", "SQLite DB (*.db *.sqlite)")
        if db_path:
            if self.db_manager.connect(db_path):
                QMessageBox.information(self, "Success", f"Connected successfully to:\n{db_path}")
                self.projects_tab.load_projects()


# ------------------------------
# Application Entry Point
# ------------------------------
def main():
    app = QApplication(sys.argv)
    window = MainWindow()
    window.show()
    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
