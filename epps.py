# eppy.py
"""
Elevare EPPS - single-file PyQt6 application
Features:
 - SQLite (auto-create/migrate)
 - bcrypt password hashing
 - user roles (admin/planner/user)
 - projects / wbs / activities / dependencies
 - resources and activity_resources
 - timesheets with approval workflow
 - cost rollup (PV/EV/AC/CPI/SPI)
 - CPM compute & critical path
 - Embedded Gantt (HTML) with drag-and-drop via QWebChannel
 - Snap to workdays using project holidays
 - Option to choose Elevare Academy logo on startup (displayed beside the title)
"""

import sys
import os
import sqlite3
import json
import csv
import tempfile
import bcrypt
from datetime import datetime, date, timedelta
from pathlib import Path
from typing import Optional

from PyQt6 import QtWidgets, QtGui, QtCore
from PyQt6.QtCore import Qt, QObject, pyqtSlot
from PyQt6.QtWebEngineWidgets import QWebEngineView
from PyQt6.QtWebChannel import QWebChannel

# reportlab for optional PDF export
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import A4

# ---------- CONFIG ----------
DB_PATH = str(Path.cwd() / "epps_data.db")
BCRYPT_ROUNDS = 12
DEFAULT_ADMIN = ("admin", "admin")  # change this password after first login

# ---------- DB LAYER ----------
def db_connect(path=DB_PATH):
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    _migrate_create(conn)
    return conn

def _migrate_create(conn: sqlite3.Connection):
    cur = conn.cursor()
    cur.executescript("""
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        code TEXT,
        start_date TEXT,
        end_date TEXT,
        description TEXT
    );
    CREATE TABLE IF NOT EXISTS wbs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        name TEXT,
        parent_id INTEGER
    );
    CREATE TABLE IF NOT EXISTS activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        wbs_id INTEGER,
        name TEXT,
        activity_type TEXT,
        start_date TEXT,
        finish_date TEXT,
        baseline_start TEXT,
        baseline_finish TEXT,
        duration INTEGER,
        predecessors TEXT DEFAULT '',
        es REAL DEFAULT 0, ef REAL DEFAULT 0, ls REAL DEFAULT 0, lf REAL DEFAULT 0,
        total_float REAL DEFAULT 0, is_critical INTEGER DEFAULT 0,
        progress_percent REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS dependencies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        predecessor_id INTEGER,
        successor_id INTEGER,
        relation TEXT DEFAULT 'FS',
        lag INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        resource_type TEXT,
        description TEXT,
        rate REAL DEFAULT 0,
        max_usage REAL DEFAULT 0,
        overtime_rate REAL DEFAULT 0,
        lump_sum REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS activity_resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        activity_id INTEGER,
        resource_id INTEGER,
        planned_units REAL DEFAULT 0,
        actual_units REAL DEFAULT 0,
        baseline_units REAL DEFAULT 0,
        unit_rate REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password_hash BLOB,
        role TEXT DEFAULT 'user',
        active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS timesheets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        project_id INTEGER,
        activity_id INTEGER,
        resource_id INTEGER,
        work_date TEXT,
        hours REAL,
        overtime REAL DEFAULT 0,
        remarks TEXT,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS activity_costs (
        activity_id INTEGER PRIMARY KEY,
        pv REAL DEFAULT 0,
        ev REAL DEFAULT 0,
        ac REAL DEFAULT 0,
        cpi REAL DEFAULT 0,
        spi REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS holidays (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        holiday_date TEXT,
        description TEXT
    );
    """)
    conn.commit()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) as c FROM users")
    if cur.fetchone()["c"] == 0:
        # create default admin
        create_user(conn, DEFAULT_ADMIN[0], DEFAULT_ADMIN[1], role="admin")
        # optional demo data seeding
        _seed_demo(conn)
        print("Default admin created (username/password):", DEFAULT_ADMIN, " — please change immediately.")

def _seed_demo(conn):
    # Insert a small demo project and a few activities/resources if DB is empty
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) as c FROM projects")
    if cur.fetchone()["c"] > 0:
        return
    today = date.today()
    cur.execute("INSERT INTO projects (name,code,start_date,end_date,description) VALUES (?,?,?,?,?)",
                ("Demo Civil Project","DCP-001", today.isoformat(), (today + timedelta(days=120)).isoformat(), "Demo project"))
    pid = cur.lastrowid
    cur.execute("INSERT INTO wbs (project_id,name) VALUES (?,?)", (pid,"Foundation"))
    w1 = cur.lastrowid
    cur.execute("INSERT INTO wbs (project_id,name) VALUES (?,?)", (pid,"Superstructure"))
    w2 = cur.lastrowid
    acts = [
        (pid,w1,"Excavation","Task", today.isoformat(), (today+timedelta(days=4)).isoformat(), today.isoformat(), (today+timedelta(days=4)).isoformat(), 5, 0),
        (pid,w1,"Footings","Task", (today+timedelta(days=5)).isoformat(), (today+timedelta(days=12)).isoformat(), (today+timedelta(days=5)).isoformat(), (today+timedelta(days=12)).isoformat(), 8, 0),
        (pid,w2,"Columns","Task", (today+timedelta(days=13)).isoformat(), (today+timedelta(days=25)).isoformat(), (today+timedelta(days=13)).isoformat(), (today+timedelta(days=25)).isoformat(), 13, 0),
        (pid,w2,"Slab","Task", (today+timedelta(days=26)).isoformat(), (today+timedelta(days=34)).isoformat(), (today+timedelta(days=26)).isoformat(), (today+timedelta(days=34)).isoformat(), 9, 0),
    ]
    for a in acts:
        cur.execute("""INSERT INTO activities (project_id,wbs_id,name,activity_type,start_date,finish_date,baseline_start,baseline_finish,duration,progress_percent)
                       VALUES (?,?,?,?,?,?,?,?,?,?)""", a)
    cur.execute("SELECT id FROM activities WHERE project_id=? ORDER BY id", (pid,))
    ids = [r[0] for r in cur.fetchall()]
    for i in range(len(ids)-1):
        cur.execute("INSERT INTO dependencies (project_id,predecessor_id,successor_id,relation,lag) VALUES (?,?,?,?,?)", (pid, ids[i], ids[i+1], "FS", 0))
    resources = [
        ("Formwork Crew","Labour","Carpenters crew",200.0,8,300.0,0.0),
        ("Excavator","Non-Labour","CAT 320",500.0,8,0.0,0.0),
        ("Concrete (m3)","Material","Ready-mix",80.0,0,0.0,0.0),
        ("Permit","Cost","Lump sum permit",0.0,0,0.0,1000.0),
    ]
    for r in resources:
        cur.execute("INSERT INTO resources (name,resource_type,description,rate,max_usage,overtime_rate,lump_sum) VALUES (?,?,?,?,?,?,?)", r)
    cur.execute("SELECT id FROM resources ORDER BY id"); res_ids = [r[0] for r in cur.fetchall()]
    cur.execute("SELECT id FROM activities WHERE project_id=? ORDER BY id", (pid,)); act_ids = [r[0] for r in cur.fetchall()]
    for aid in act_ids:
        for rid in res_ids[:2]:
            cur.execute("INSERT INTO activity_resources (activity_id,resource_id,planned_units,actual_units,baseline_units,unit_rate) VALUES (?,?,?,?,?,?)",
                        (aid, rid, 8, 0, 8, 200.0 if rid==res_ids[0] else 500.0))
    cur.execute("INSERT INTO holidays (project_id,holiday_date,description) VALUES (?,?,?)", (pid, (today+timedelta(days=10)).isoformat(), "Demo holiday"))
    conn.commit()

# ---------- Password helpers ----------
def hash_password_bcrypt(password: str) -> bytes:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(BCRYPT_ROUNDS))

def verify_password_bcrypt(stored_hash: bytes, password_attempt: str) -> bool:
    try:
        return bcrypt.checkpw(password_attempt.encode('utf-8'), stored_hash)
    except Exception:
        return False

def create_user(conn: sqlite3.Connection, username: str, password: str, role: str = "user") -> bool:
    cur = conn.cursor()
    try:
        ph = hash_password_bcrypt(password)
        cur.execute("INSERT INTO users (username,password_hash,role,active) VALUES (?,?,?,1)", (username, ph, role))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False

def set_user_password(conn: sqlite3.Connection, user_id: int, new_password: str):
    cur = conn.cursor()
    ph = hash_password_bcrypt(new_password)
    cur.execute("UPDATE users SET password_hash=? WHERE id=?", (ph, user_id))
    conn.commit()

# ---------- Timesheet / Cost functions ----------
def add_timesheet(conn: sqlite3.Connection, user_id:int, project_id:int, activity_id:int, resource_id:int, work_date:str, hours:float, overtime:float, remarks:str):
    c = conn.cursor()
    c.execute("""INSERT INTO timesheets (user_id,project_id,activity_id,resource_id,work_date,hours,overtime,remarks,status)
                 VALUES (?,?,?,?,?,?,?,?, 'pending')""", (user_id, project_id, activity_id, resource_id, work_date, hours, overtime, remarks))
    conn.commit()

def approve_timesheet(conn: sqlite3.Connection, timesheet_id:int):
    c = conn.cursor()
    c.execute("UPDATE timesheets SET status='approved' WHERE id=?", (timesheet_id,))
    conn.commit()
    c.execute("SELECT activity_id,resource_id,hours FROM timesheets WHERE id=?", (timesheet_id,))
    r = c.fetchone()
    if not r: return
    aid, rid, hours = r["activity_id"], r["resource_id"], r["hours"]
    c.execute("SELECT id,actual_units FROM activity_resources WHERE activity_id=? AND resource_id=?", (aid, rid))
    ar = c.fetchone()
    if ar:
        new_actual = (ar["actual_units"] or 0) + hours
        c.execute("UPDATE activity_resources SET actual_units=? WHERE id=?", (new_actual, ar["id"]))
    else:
        c.execute("SELECT rate FROM resources WHERE id=?", (rid,))
        rr = c.fetchone(); rate = rr["rate"] if rr else 0
        c.execute("INSERT INTO activity_resources (activity_id,resource_id,planned_units,actual_units,baseline_units,unit_rate) VALUES (?,?,?,?,?,?)",
                  (aid, rid, 0, hours, 0, rate))
    conn.commit()
    recompute_activity_cost(conn, aid)

def reject_timesheet(conn: sqlite3.Connection, timesheet_id:int):
    c = conn.cursor()
    c.execute("UPDATE timesheets SET status='rejected' WHERE id=?", (timesheet_id,))
    conn.commit()

def recompute_activity_cost(conn: sqlite3.Connection, activity_id:int):
    c = conn.cursor()
    c.execute("SELECT SUM(COALESCE(baseline_units,0) * COALESCE(unit_rate,0)) as pv FROM activity_resources WHERE activity_id=?", (activity_id,))
    pv = c.fetchone()["pv"] or 0.0
    c.execute("SELECT SUM(COALESCE(actual_units,0) * COALESCE(unit_rate,0)) as ac FROM activity_resources WHERE activity_id=?", (activity_id,))
    ac = c.fetchone()["ac"] or 0.0
    c.execute("SELECT progress_percent FROM activities WHERE id=?", (activity_id,))
    r = c.fetchone()
    progress = float(r["progress_percent"] or 0.0) if r else 0.0
    ev = (progress/100.0) * pv
    cpi = (ev / ac) if ac > 0 else None
    spi = (ev / pv) if pv > 0 else None
    c.execute("SELECT activity_id FROM activity_costs WHERE activity_id=?", (activity_id,))
    if c.fetchone():
        c.execute("UPDATE activity_costs SET pv=?,ev=?,ac=?,cpi=?,spi=? WHERE activity_id=?", (pv,ev,ac,cpi,spi,activity_id))
    else:
        c.execute("INSERT INTO activity_costs (activity_id,pv,ev,ac,cpi,spi) VALUES (?,?,?,?,?,?)", (activity_id,pv,ev,ac,cpi,spi))
    conn.commit()

# ---------- Workday & CPM ----------
def is_workday(d: date, holidays:set):
    return d.weekday() < 5 and d not in holidays

def get_project_holidays(conn: sqlite3.Connection, project_id:int):
    c = conn.cursor()
    c.execute("SELECT holiday_date FROM holidays WHERE project_id=?", (project_id,))
    rows = c.fetchall()
    return {datetime.fromisoformat(r["holiday_date"]).date() for r in rows} if rows else set()

def snap_forward_to_workday(conn: sqlite3.Connection, project_id:int, iso_date_str:str):
    if not iso_date_str:
        return None
    try:
        d = datetime.fromisoformat(iso_date_str).date()
    except Exception:
        d = datetime.strptime(iso_date_str[:10], "%Y-%m-%d").date()
    hols = get_project_holidays(conn, project_id)
    while not is_workday(d, hols):
        d += timedelta(days=1)
    return d.isoformat()

def compute_cpm(conn: sqlite3.Connection, project_id:int):
    c = conn.cursor()
    c.execute("SELECT id,duration FROM activities WHERE project_id=?", (project_id,))
    rows = c.fetchall()
    if not rows:
        return
    acts = {r["id"]: {"dur": int(r["duration"] or 1), "preds": [], "sucs": [], "ES": None, "EF": None, "LS": None, "LF": None} for r in rows}
    c.execute("SELECT predecessor_id,successor_id,relation,lag FROM dependencies WHERE project_id=?", (project_id,))
    for d in c.fetchall():
        p = d["predecessor_id"]; s = d["successor_id"]; rel=(d["relation"] or "FS").upper(); lag=int(d["lag"] or 0)
        if p in acts and s in acts:
            acts[s]["preds"].append((p,rel,lag)); acts[p]["sucs"].append((s,rel,lag))
    # forward
    for aid,info in acts.items():
        if not info["preds"]:
            info["ES"]=0; info["EF"]=info["dur"]
    changed=True
    while changed:
        changed=False
        for aid,info in acts.items():
            if info["ES"] is not None: continue
            ready=True; best_es=-10**9
            for (p,rel,lag) in info["preds"]:
                pinfo = acts.get(p)
                if pinfo is None or pinfo["EF"] is None:
                    ready=False; break
                if rel=="FS": cand = pinfo["EF"] + lag
                elif rel=="SS": cand = pinfo["ES"] + lag
                elif rel=="FF": cand = pinfo["EF"] + lag - info["dur"]
                elif rel=="SF": cand = pinfo["ES"] + lag - info["dur"]
                else: cand = pinfo["EF"] + lag
                if cand > best_es: best_es = cand
            if not ready: continue
            info["ES"]=max(0,int(best_es)); info["EF"]=info["ES"]+info["dur"]; changed=True
    # backward
    project_finish = max((info["EF"] for info in acts.values() if info["EF"] is not None), default=0)
    for aid,info in acts.items():
        if not info["sucs"]:
            info["LF"]=project_finish; info["LS"]=info["LF"] - info["dur"]
    changed=True
    while changed:
        changed=False
        for aid,info in acts.items():
            if info.get("LF") is not None: continue
            ready=True; best_lf=10**9
            for (s,rel,lag) in info["sucs"]:
                sinfo = acts.get(s)
                if sinfo is None or sinfo["ES"] is None:
                    ready=False; break
                if rel=="FS": cand = sinfo["ES"] - lag
                elif rel=="SS": cand = sinfo["ES"] - lag + info["dur"]
                elif rel=="FF":
                    if sinfo["EF"] is None: ready=False; break
                    cand = sinfo["EF"] - lag
                elif rel=="SF":
                    if sinfo["EF"] is None: ready=False; break
                    cand = sinfo["EF"] - lag + info["dur"]
                else: cand = sinfo["ES"] - lag
                if cand < best_lf: best_lf = cand
            if not ready: continue
            info["LF"]=int(best_lf); info["LS"]=info["LF"] - info["dur"]; changed=True
    # convert offsets to dates using project start
    c.execute("SELECT start_date FROM projects WHERE id=?", (project_id,))
    pr = c.fetchone()
    proj_start = datetime.fromisoformat(pr["start_date"]).date() if pr and pr["start_date"] else date.today()
    holidays = get_project_holidays(conn, project_id)
    def add_business_days(start_date, days):
        curd = start_date
        step = 1 if days>=0 else -1
        rem = abs(days)
        while rem>0:
            curd = curd + timedelta(days=step)
            if curd.weekday() < 5 and curd not in holidays:
                rem -= 1
        return curd
    for aid,info in acts.items():
        es = info["ES"] or 0; ef = info["EF"] or es + info["dur"]; ls = info["LS"] or es; lf = info["LF"] or ef
        tf = ls - es
        is_crit = 1 if tf==0 else 0
        sd = add_business_days(proj_start, es)
        fd = add_business_days(sd, info["dur"]-1)
        c.execute("""UPDATE activities SET es=?,ef=?,ls=?,lf=?,total_float=?,is_critical=?,start_date=?,finish_date=?,duration=? WHERE id=?""",
                  (es,ef,ls,lf,tf,is_crit, sd.isoformat(), fd.isoformat(), info["dur"], aid))
    conn.commit()

# ---------- HTML GANTT (string template safely formatted) ----------
GANTT_TEMPLATE = """
<html>
<head>
<meta charset="utf-8">
<script src="qrc:///qtwebchannel/qwebchannel.js"></script>
<style>
body {{ font-family:Segoe UI,Arial,Helvetica; background:#F6FBFF; color:#000; margin:12px; }}
.gantt-row {{ display:flex; align-items:center; margin:6px 0; }}
.label-left {{ width:280px; padding-right:8px; font-weight:600; }}
.bar-wrap {{ flex:1; position:relative; height:28px; background:#f4f7fb; border-radius:4px; }}
.bar {{ position:absolute; left:10%; width:35%; height:20px; border-radius:4px; top:4px; cursor:grab; }}
.label-dates {{ position:absolute; right:6px; top:6px; font-size:11px; color:#222; }}
</style>
</head>
<body>
<h3>Gantt — Project {project_id}</h3>
<div id="gantt">
{bars}
</div>
<script>
var bridge = null;
new QWebChannel(qt.webChannelTransport, function(ch) {{ bridge = ch.objects.bridge; }});

document.addEventListener('dragstart', function(e) {{
    var t = e.target;
    if (t && t.classList && t.classList.contains('bar')) {{
        t.style.opacity = 0.6;
        e.dataTransfer.setData('text/plain', JSON.stringify({{id: t.dataset.id, start: t.dataset.start, finish: t.dataset.finish}}));
    }}
}});
document.addEventListener('dragend', function(e) {{
    var t = e.target;
    if (t && t.classList && t.classList.contains('bar')) {{
        t.style.opacity = 1.0;
        try {{
            var payload = JSON.parse(e.dataTransfer.getData('text/plain'));
            function addDays(s, n) {{ var d = new Date(s+'T00:00:00'); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }}
            var newS = addDays(payload.start, 1);
            var newF = addDays(payload.finish, 1);
            var resp = bridge.activityDragged(JSON.stringify([{{id: payload.id, start: newS, finish: newF}}]));
            resp = JSON.parse(resp);
            resp.forEach(function(o) {{
                var sel = document.querySelector('.bar[data-id=\"' + o.id + '\"]');
                if (sel) {{
                    sel.dataset.start = o.start;
                    sel.dataset.finish = o.finish;
                    sel.style.background = o.critical ? 'red' : '#0b5ed7';
                    var lbl = sel.parentNode.querySelector('.label-dates');
                    if (lbl) lbl.textContent = o.start + ' → ' + o.finish;
                }}
            }});
        }} catch(err) {{ console.error(err); }}
    }}
}});
</script>
</body>
</html>
"""

def generate_gantt_html(conn: sqlite3.Connection, project_id:int, show_baseline=True, show_crit_only=False, wbs_id:Optional[int]=None):
    c = conn.cursor()
    q = "SELECT id,name,start_date,finish_date,baseline_start,baseline_finish,is_critical,progress_percent FROM activities WHERE project_id=?"
    params = [project_id]
    if wbs_id:
        q += " AND wbs_id=?"; params.append(wbs_id)
    if show_crit_only:
        q += " AND is_critical=1"
    q += " ORDER BY id"
    c.execute(q, params)
    rows = c.fetchall()
    if not rows:
        return "<html><body><h3>No activities</h3></body></html>"
    bars = []
    for r in rows:
        aid = r["id"]; name = r["name"]; sd = r["start_date"] or ""; fd = r["finish_date"] or ""; bsd = r["baseline_start"] or ""; bfd = r["baseline_finish"] or ""
        crit = bool(r["is_critical"]); prog = float(r["progress_percent"] or 0)
        color = "red" if crit else "#0b5ed7"
        baseline_html = ""
        if show_baseline and bsd and bfd:
            baseline_html = "<div style='position:absolute;left:8%;width:30%;height:8px;background:#cfcfcf;top:10px;border-radius:2px;opacity:0.6;'></div>"
        bar = (
            "<div class='gantt-row'>"
            f"<div class='label-left'>{aid} - {name}</div>"
            "<div class='bar-wrap'>"
            + baseline_html +
            f"<div class='bar' draggable='true' data-id='{aid}' data-start='{sd}' data-finish='{fd}' style='background:{color};'>"
            f"<div style='width:{prog}%;height:100%;background:rgba(0,0,0,0.15);border-radius:4px;'></div></div>"
            f"<div class='label-dates'>{sd} → {fd} ({int(prog)}%)</div>"
            "</div></div>"
        )
        bars.append(bar)
    html = GANTT_TEMPLATE.format(project_id=project_id, bars="\n".join(bars))
    return html

# ---------- QWebChannel bridge ----------
class GanttBridge(QObject):
    @pyqtSlot(str, result=str)
    def activityDragged(self, json_str):
        try:
            items = json.loads(json_str)
            if not isinstance(items, list):
                items = [items]
        except Exception:
            return json.dumps({"error":"invalid json"})
        conn = db_connect()
        changed = []
        pids = set()
        cur = conn.cursor()
        for it in items:
            try:
                aid = int(it.get("id")); s = it.get("start"); f = it.get("finish")
                cur.execute("SELECT project_id FROM activities WHERE id=?", (aid,))
                row = cur.fetchone()
                if not row: continue
                pid = row["project_id"]
                s2 = snap_forward_to_workday(conn, pid, s)
                f2 = snap_forward_to_workday(conn, pid, f)
                cur.execute("UPDATE activities SET start_date=?, finish_date=? WHERE id=?", (s2, f2, aid))
                conn.commit()
                pids.add(pid)
            except Exception:
                continue
        for pid in pids:
            try:
                compute_cpm(conn, pid)
            except Exception:
                pass
            cur.execute("SELECT id,start_date,finish_date,is_critical FROM activities WHERE project_id=?", (pid,))
            for r in cur.fetchall():
                changed.append({"id": r["id"], "start": r["start_date"], "finish": r["finish_date"], "critical": bool(r["is_critical"])})
        conn.close()
        return json.dumps(changed)

# ---------- GUI components ----------
class LoginDialog(QtWidgets.QDialog):
    def __init__(self, conn):
        super().__init__()
        self.conn = conn
        self.user = None
        self.setWindowTitle("EPPS — Login")
        self.setModal(True)
        self.resize(380,180)
        layout = QtWidgets.QVBoxLayout(self)
        form = QtWidgets.QFormLayout()
        self.le_user = QtWidgets.QLineEdit(); self.le_pass = QtWidgets.QLineEdit()
        self.le_pass.setEchoMode(QtWidgets.QLineEdit.EchoMode.Password)
        form.addRow("Username:", self.le_user); form.addRow("Password:", self.le_pass)
        layout.addLayout(form)
        hl = QtWidgets.QHBoxLayout()
        self.btn_ok = QtWidgets.QPushButton("Login"); self.btn_cancel = QtWidgets.QPushButton("Cancel")
        hl.addStretch(); hl.addWidget(self.btn_ok); hl.addWidget(self.btn_cancel)
        layout.addLayout(hl)
        self.btn_ok.clicked.connect(self.attempt_login); self.btn_cancel.clicked.connect(self.reject)

    def attempt_login(self):
        u = self.le_user.text().strip(); p = self.le_pass.text()
        if not u or not p:
            QtWidgets.QMessageBox.warning(self, "Login", "Enter username and password.")
            return
        cur = self.conn.cursor()
        cur.execute("SELECT id,username,password_hash,role,active FROM users WHERE username=?", (u,))
        r = cur.fetchone()
        if not r:
            QtWidgets.QMessageBox.warning(self, "Login", "User not found.")
            return
        if not r["active"]:
            QtWidgets.QMessageBox.warning(self, "Login", "User inactive.")
            return
        if not verify_password_bcrypt(r["password_hash"], p):
            QtWidgets.QMessageBox.warning(self, "Login", "Invalid credentials.")
            return
        self.user = {"id": r["id"], "username": r["username"], "role": r["role"]}
        self.accept()

class CreateUserDialog(QtWidgets.QDialog):
    def __init__(self, conn, parent=None):
        super().__init__(parent)
        self.conn = conn
        self.setWindowTitle("Create User")
        self.resize(360,180)
        layout = QtWidgets.QVBoxLayout(self)
        form = QtWidgets.QFormLayout()
        self.le_user = QtWidgets.QLineEdit(); self.le_pass = QtWidgets.QLineEdit(); self.le_pass.setEchoMode(QtWidgets.QLineEdit.EchoMode.Password)
        self.cmb_role = QtWidgets.QComboBox(); self.cmb_role.addItems(["user","planner","admin"])
        form.addRow("Username:", self.le_user); form.addRow("Password:", self.le_pass); form.addRow("Role:", self.cmb_role)
        layout.addLayout(form)
        btns = QtWidgets.QDialogButtonBox(QtWidgets.QDialogButtonBox.StandardButton.Ok | QtWidgets.QDialogButtonBox.StandardButton.Cancel)
        layout.addWidget(btns)
        btns.accepted.connect(self.create); btns.rejected.connect(self.reject)

    def create(self):
        u = self.le_user.text().strip(); p = self.le_pass.text(); r = self.cmb_role.currentText()
        if not u or not p:
            QtWidgets.QMessageBox.warning(self, "Create User", "Enter username and password.")
            return
        ok = create_user(self.conn, u, p, role=r)
        if not ok:
            QtWidgets.QMessageBox.warning(self, "Create User", "Could not create user (duplicate?).")
            return
        QtWidgets.QMessageBox.information(self, "Create User", f"User {u} created.")
        self.accept()

class TimesheetTab(QtWidgets.QWidget):
    def __init__(self, conn, get_current_user):
        super().__init__()
        self.conn = conn
        self.get_current_user = get_current_user
        layout = QtWidgets.QVBoxLayout(self)
        top = QtWidgets.QHBoxLayout()
        self.cmb_project = QtWidgets.QComboBox(); self.cmb_activity = QtWidgets.QComboBox(); self.cmb_resource = QtWidgets.QComboBox()
        top.addWidget(QtWidgets.QLabel("Project:")); top.addWidget(self.cmb_project)
        top.addWidget(QtWidgets.QLabel("Activity:")); top.addWidget(self.cmb_activity)
        top.addWidget(QtWidgets.QLabel("Resource:")); top.addWidget(self.cmb_resource)
        layout.addLayout(top)
        row = QtWidgets.QHBoxLayout()
        self.date_edit = QtWidgets.QDateEdit(QtCore.QDate.currentDate()); self.date_edit.setCalendarPopup(True)
        self.spin_hours = QtWidgets.QDoubleSpinBox(); self.spin_hours.setRange(0,24); self.spin_hours.setSingleStep(0.25)
        self.spin_ot = QtWidgets.QDoubleSpinBox(); self.spin_ot.setRange(0,24); self.spin_ot.setSingleStep(0.25)
        self.le_notes = QtWidgets.QLineEdit()
        row.addWidget(QtWidgets.QLabel("Date:")); row.addWidget(self.date_edit)
        row.addWidget(QtWidgets.QLabel("Hours:")); row.addWidget(self.spin_hours)
        row.addWidget(QtWidgets.QLabel("OT:")); row.addWidget(self.spin_ot)
        row.addWidget(QtWidgets.QLabel("Notes:")); row.addWidget(self.le_notes)
        layout.addLayout(row)
        btn_row = QtWidgets.QHBoxLayout()
        self.btn_save = QtWidgets.QPushButton("Save Timesheet"); self.btn_view = QtWidgets.QPushButton("View My Timesheets")
        btn_row.addWidget(self.btn_save); btn_row.addWidget(self.btn_view); btn_row.addStretch()
        layout.addLayout(btn_row)
        self.tbl = QtWidgets.QTableWidget(); layout.addWidget(self.tbl,1)
        self.btn_save.clicked.connect(self.save); self.btn_view.clicked.connect(self.load_my)
        self.cmb_project.currentIndexChanged.connect(self.on_project_change)
        self.load_projects(); self.load_resources(); self.load_my()

    def load_projects(self):
        cur = self.conn.cursor(); cur.execute("SELECT id,name FROM projects ORDER BY id"); rows = cur.fetchall()
        self.cmb_project.clear()
        for r in rows:
            self.cmb_project.addItem(f"{r['id']} - {r['name']}", r['id'])
        if self.cmb_project.count()>0:
            self.cmb_project.setCurrentIndex(0)
            self.on_project_change(0)

    def on_project_change(self, idx):
        pid = self.cmb_project.currentData()
        self.cmb_activity.clear()
        if not pid: return
        cur = self.conn.cursor(); cur.execute("SELECT id,name FROM activities WHERE project_id=? ORDER BY id", (pid,))
        for r in cur.fetchall(): self.cmb_activity.addItem(f"{r['id']} - {r['name']}", r['id'])

    def load_resources(self):
        cur = self.conn.cursor(); cur.execute("SELECT id,name FROM resources ORDER BY id")
        self.cmb_resource.clear()
        for r in cur.fetchall(): self.cmb_resource.addItem(f"{r['id']} - {r['name']}", r['id'])

    def save(self):
        user = self.get_current_user()
        if not user:
            QtWidgets.QMessageBox.warning(self, "Timesheet", "Login required.")
            return
        pid = self.cmb_project.currentData(); aid = self.cmb_activity.currentData(); rid = self.cmb_resource.currentData()
        if not (pid and aid and rid):
            QtWidgets.QMessageBox.warning(self, "Timesheet", "Select project/activity/resource.")
            return
        dt = self.date_edit.date().toPyDate().isoformat(); hours = float(self.spin_hours.value()); ot = float(self.spin_ot.value()); notes = self.le_notes.text()
        add_timesheet(self.conn, user["id"], pid, aid, rid, dt, hours, ot, notes)
        QtWidgets.QMessageBox.information(self, "Timesheet", "Saved (pending approval).")
        self.load_my()

    def load_my(self):
        user = self.get_current_user()
        cur = self.conn.cursor()
        if user and user["role"] == "admin":
            cur.execute("""SELECT t.id, u.username, p.name as project, a.name as activity, r.name as resource, t.work_date, t.hours, t.overtime, t.remarks, t.status
                           FROM timesheets t
                           LEFT JOIN users u ON t.user_id=u.id
                           LEFT JOIN projects p ON t.project_id=p.id
                           LEFT JOIN activities a ON t.activity_id=a.id
                           LEFT JOIN resources r ON t.resource_id=r.id
                           ORDER BY t.work_date DESC""")
            hdr = ["ID","User","Project","Activity","Resource","Date","Hours","OT","Notes","Status"]
        else:
            cur.execute("""SELECT t.id, p.name as project, a.name as activity, r.name as resource, t.work_date, t.hours, t.overtime, t.remarks, t.status
                           FROM timesheets t
                           LEFT JOIN projects p ON t.project_id=p.id
                           LEFT JOIN activities a ON t.activity_id=a.id
                           LEFT JOIN resources r ON t.resource_id=r.id
                           WHERE t.user_id=?
                           ORDER BY t.work_date DESC""", (user["id"],))
            hdr = ["ID","Project","Activity","Resource","Date","Hours","OT","Notes","Status"]
        rows = cur.fetchall()
        self.tbl.setRowCount(len(rows)); self.tbl.setColumnCount(len(hdr)); self.tbl.setHorizontalHeaderLabels(hdr)
        for i,row in enumerate(rows):
            for j,col in enumerate(row):
                self.tbl.setItem(i,j, QtWidgets.QTableWidgetItem(str(col)))
        self.tbl.resizeColumnsToContents()

class ApprovalTab(QtWidgets.QWidget):
    def __init__(self, conn, refresh_callback):
        super().__init__()
        self.conn = conn
        self.refresh_callback = refresh_callback
        layout = QtWidgets.QVBoxLayout(self)
        h = QtWidgets.QHBoxLayout()
        self.btn_refresh = QtWidgets.QPushButton("Refresh"); self.btn_approve = QtWidgets.QPushButton("Approve"); self.btn_reject = QtWidgets.QPushButton("Reject")
        h.addWidget(self.btn_refresh); h.addWidget(self.btn_approve); h.addWidget(self.btn_reject); h.addStretch()
        layout.addLayout(h)
        self.tbl = QtWidgets.QTableWidget(); layout.addWidget(self.tbl,1)
        self.btn_refresh.clicked.connect(self.load_pending); self.btn_approve.clicked.connect(self.approve_selected); self.btn_reject.clicked.connect(self.reject_selected)
        self.load_pending()

    def load_pending(self):
        cur = self.conn.cursor()
        cur.execute("""SELECT t.id, u.username, p.name as project, a.name as activity, r.name as resource, t.work_date, t.hours, t.overtime, t.remarks
                       FROM timesheets t
                       LEFT JOIN users u ON t.user_id=u.id
                       LEFT JOIN projects p ON t.project_id=p.id
                       LEFT JOIN activities a ON t.activity_id=a.id
                       LEFT JOIN resources r ON t.resource_id=r.id
                       WHERE t.status='pending' ORDER BY t.work_date""")
        rows = cur.fetchall(); hdr=["ID","User","Project","Activity","Resource","Date","Hours","OT","Notes"]
        self.tbl.setRowCount(len(rows)); self.tbl.setColumnCount(len(hdr)); self.tbl.setHorizontalHeaderLabels(hdr)
        for i,row in enumerate(rows):
            for j,col in enumerate(row):
                self.tbl.setItem(i,j, QtWidgets.QTableWidgetItem(str(col)))
        self.tbl.resizeColumnsToContents()

    def selected_id(self):
        r = self.tbl.currentRow()
        if r < 0: return None
        return int(self.tbl.item(r,0).text())

    def approve_selected(self):
        tid = self.selected_id()
        if not tid:
            QtWidgets.QMessageBox.warning(self, "Approve", "Select a timesheet.")
            return
        approve_timesheet(self.conn, tid)
        QtWidgets.QMessageBox.information(self, "Approve", "Approved.")
        self.load_pending(); self.refresh_callback()

    def reject_selected(self):
        tid = self.selected_id()
        if not tid:
            QtWidgets.QMessageBox.warning(self, "Reject", "Select a timesheet.")
            return
        reject_timesheet(self.conn, tid)
        QtWidgets.QMessageBox.information(self, "Reject", "Rejected.")
        self.load_pending()

# ---------- Main window ----------
class EPPSMain(QtWidgets.QMainWindow):
    def __init__(self, logo_path:Optional[str]=None):
        super().__init__()
        self.conn = db_connect()
        # login
        login = LoginDialog(self.conn)
        if login.exec() != QtWidgets.QDialog.DialogCode.Accepted:
            QtWidgets.QMessageBox.information(None, "Exit", "Login required. Exiting."); sys.exit(0)
        self.current_user = login.user
        # UI
        self.setWindowTitle("Elevare Project Planner")
        self.resize(1200, 800)
        central = QtWidgets.QWidget(); self.setCentralWidget(central)
        v = QtWidgets.QVBoxLayout(central)
        # header with logo and title
        header = QtWidgets.QHBoxLayout()
        if logo_path and os.path.isfile(logo_path):
            pix = QtGui.QPixmap(logo_path)
            lbl_logo = QtWidgets.QLabel(); lbl_logo.setPixmap(pix.scaledToHeight(48, QtCore.Qt.TransformationMode.SmoothTransformation))
            header.addWidget(lbl_logo)
        header.addWidget(QtWidgets.QLabel("<h1>Elevare Project Planner</h1>"))
        header.addStretch()
        header.addWidget(QtWidgets.QLabel(f"User: <b>{self.current_user['username']}</b> ({self.current_user['role']})"))
        if self.current_user["role"] == "admin":
            btn_users = QtWidgets.QPushButton("User Management"); header.addWidget(btn_users); btn_users.clicked.connect(self.user_management)
        v.addLayout(header)
        # toolbar controls for gantt
        ctrl = QtWidgets.QHBoxLayout()
        self.cmb_proj = QtWidgets.QComboBox(); self.cmb_wbs = QtWidgets.QComboBox()
        self.chk_baseline = QtWidgets.QCheckBox("Show Baseline"); self.chk_baseline.setChecked(True)
        self.chk_crit = QtWidgets.QCheckBox("Show Only Critical")
        btn_refresh = QtWidgets.QPushButton("Refresh Gantt"); btn_export = QtWidgets.QPushButton("Export CPM CSV")
        ctrl.addWidget(QtWidgets.QLabel("Project:")); ctrl.addWidget(self.cmb_proj)
        ctrl.addWidget(QtWidgets.QLabel("WBS:")); ctrl.addWidget(self.cmb_wbs)
        ctrl.addWidget(self.chk_baseline); ctrl.addWidget(self.chk_crit)
        ctrl.addStretch(); ctrl.addWidget(btn_refresh); ctrl.addWidget(btn_export)
        v.addLayout(ctrl)
        # webview for gantt
        self.web = QWebEngineView(); v.addWidget(self.web,1)
        self.channel = QWebChannel(); self.bridge = GanttBridge(); self.channel.registerObject("bridge", self.bridge)
        self.web.page().setWebChannel(self.channel)
        # bottom tabs
        tabs = QtWidgets.QTabWidget(); v.addWidget(tabs)
        self.timesheet_tab = TimesheetTab(self.conn, lambda: self.current_user)
        tabs.addTab(self.timesheet_tab, "Timesheets")
        if self.current_user["role"] == "admin":
            self.approval_tab = ApprovalTab(self.conn, self.reload_gantt)
            tabs.addTab(self.approval_tab, "Approvals")
        # resources tab (simple)
        self.resources_tab = QtWidgets.QWidget(); tabs.addTab(self.resources_tab, "Resources")
        rlayout = QtWidgets.QVBoxLayout(self.resources_tab)
        rbtns = QtWidgets.QHBoxLayout()
        self.btn_add_resource = QtWidgets.QPushButton("Add Resource"); rbtns.addWidget(self.btn_add_resource); rbtns.addStretch()
        rlayout.addLayout(rbtns)
        self.tbl_resources = QtWidgets.QTableWidget(); rlayout.addWidget(self.tbl_resources,1)
        self.btn_add_resource.clicked.connect(self.add_resource)
        # connections
        self.cmb_proj.currentIndexChanged.connect(self.on_project_change); self.cmb_wbs.currentIndexChanged.connect(self.reload_gantt)
        btn_refresh.clicked.connect(self.reload_gantt); btn_export.clicked.connect(self.export_cpm_csv)
        # initial load
        self.load_projects()
        self.load_resources_table()
        self.reload_gantt()

    # ---------- user management ----------
    def user_management(self):
        dlg = QtWidgets.QDialog(self); dlg.setWindowTitle("User Management"); dlg.resize(700,400)
        v = QtWidgets.QVBoxLayout(dlg)
        h = QtWidgets.QHBoxLayout(); btn_add = QtWidgets.QPushButton("Create User"); h.addWidget(btn_add); h.addStretch()
        v.addLayout(h)
        tbl = QtWidgets.QTableWidget(); v.addWidget(tbl,1)
        btn_close = QtWidgets.QPushButton("Close"); v.addWidget(btn_close)
        btn_add.clicked.connect(self.create_user)
        btn_close.clicked.connect(dlg.accept)
        cur = self.conn.cursor(); cur.execute("SELECT id,username,role,active,created_at FROM users ORDER BY id"); rows = cur.fetchall()
        tbl.setRowCount(len(rows)); tbl.setColumnCount(5); tbl.setHorizontalHeaderLabels(["ID","Username","Role","Active","Created"])
        for i,r in enumerate(rows):
            tbl.setItem(i,0, QtWidgets.QTableWidgetItem(str(r["id"])))
            tbl.setItem(i,1, QtWidgets.QTableWidgetItem(r["username"]))
            tbl.setItem(i,2, QtWidgets.QTableWidgetItem(r["role"]))
            tbl.setItem(i,3, QtWidgets.QTableWidgetItem(str(r["active"])))
            tbl.setItem(i,4, QtWidgets.QTableWidgetItem(str(r["created_at"])))
        tbl.resizeColumnsToContents()
        dlg.exec()

    def create_user(self):
        dlg = CreateUserDialog(self.conn, self)
        if dlg.exec() == QtWidgets.QDialog.DialogCode.Accepted:
            QtWidgets.QMessageBox.information(self, "User", "User created.")

    # ---------- projects / wbs / gantt ----------
    def load_projects(self):
        cur = self.conn.cursor(); cur.execute("SELECT id,name FROM projects ORDER BY id"); rows = cur.fetchall()
        self.cmb_proj.clear()
        for r in rows: self.cmb_proj.addItem(f"{r['id']} - {r['name']}", r['id'])
        if self.cmb_proj.count()>0:
            self.cmb_proj.setCurrentIndex(0); self.on_project_change(0)

    def on_project_change(self, idx):
        pid = self.cmb_proj.currentData()
        self.cmb_wbs.clear()
        if not pid: return
        cur = self.conn.cursor(); cur.execute("SELECT id,name FROM wbs WHERE project_id=?", (pid,))
        rows = cur.fetchall()
        self.cmb_wbs.addItem("All WBS", None)
        for r in rows: self.cmb_wbs.addItem(f"{r['id']} - {r['name']}", r['id'])
        compute_cpm(self.conn, pid)
        self.reload_gantt()

    def reload_gantt(self):
        pid = self.cmb_proj.currentData()
        if not pid:
            self.web.setHtml("<h3>No project selected</h3>"); return
        wbs = self.cmb_wbs.currentData()
        html = generate_gantt_html(self.conn, pid, show_baseline=self.chk_baseline.isChecked(), show_crit_only=self.chk_crit.isChecked(), wbs_id=wbs)
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=".html", mode="w", encoding="utf-8")
        tmp.write(html); tmp.close()
        self.web.load(QtCore.QUrl.fromLocalFile(tmp.name))

    def export_cpm_csv(self):
        pid = self.cmb_proj.currentData()
        if not pid:
            QtWidgets.QMessageBox.warning(self, "Export", "Select project"); return
        path, _ = QtWidgets.QFileDialog.getSaveFileName(self, "Save CPM CSV", f"cpm_project_{pid}.csv", "CSV Files (*.csv)")
        if not path: return
        cur = self.conn.cursor(); cur.execute("SELECT id,name,start_date,finish_date,es,ef,ls,lf,total_float,is_critical FROM activities WHERE project_id=?", (pid,))
        rows = cur.fetchall()
        with open(path, "w", newline="") as f:
            w = csv.writer(f); w.writerow(["ID","Activity","Start","Finish","ES","EF","LS","LF","TotalFloat","IsCritical"])
            for r in rows:
                w.writerow([r["id"], r["name"], r["start_date"], r["finish_date"], r["es"], r["ef"], r["ls"], r["lf"], r["total_float"], r["is_critical"]])
        QtWidgets.QMessageBox.information(self, "Export", "Saved.")

    # ---------- resources ----------
    def load_resources_table(self):
        cur = self.conn.cursor(); cur.execute("SELECT id,name,resource_type,rate,max_usage FROM resources ORDER BY id"); rows = cur.fetchall()
        self.tbl_resources.setRowCount(len(rows)); self.tbl_resources.setColumnCount(5); self.tbl_resources.setHorizontalHeaderLabels(["ID","Name","Type","Rate","Max"])
        for i,r in enumerate(rows):
            self.tbl_resources.setItem(i,0, QtWidgets.QTableWidgetItem(str(r["id"])))
            self.tbl_resources.setItem(i,1, QtWidgets.QTableWidgetItem(r["name"]))
            self.tbl_resources.setItem(i,2, QtWidgets.QTableWidgetItem(r["resource_type"]))
            self.tbl_resources.setItem(i,3, QtWidgets.QTableWidgetItem(str(r["rate"])))
            self.tbl_resources.setItem(i,4, QtWidgets.QTableWidgetItem(str(r["max_usage"])))
        self.tbl_resources.resizeColumnsToContents()

    def add_resource(self):
        dlg = QtWidgets.QDialog(self); dlg.setWindowTitle("Add Resource"); dlg.resize(420,220)
        f = QtWidgets.QFormLayout(dlg)
        le_name = QtWidgets.QLineEdit(); cb_type = QtWidgets.QComboBox(); cb_type.addItems(["Labour","Non-Labour","Material","Cost"])
        le_desc = QtWidgets.QLineEdit(); sp_rate = QtWidgets.QDoubleSpinBox(); sp_rate.setMaximum(1e9)
        sp_max = QtWidgets.QDoubleSpinBox(); sp_max.setMaximum(1e6); sp_lump = QtWidgets.QDoubleSpinBox(); sp_lump.setMaximum(1e12)
        f.addRow("Name", le_name); f.addRow("Type", cb_type); f.addRow("Desc", le_desc); f.addRow("Rate", sp_rate)
        f.addRow("Max usage", sp_max); f.addRow("Lump sum", sp_lump)
        bb = QtWidgets.QDialogButtonBox(QtWidgets.QDialogButtonBox.StandardButton.Ok | QtWidgets.QDialogButtonBox.StandardButton.Cancel); f.addRow(bb)
        bb.accepted.connect(dlg.accept); bb.rejected.connect(dlg.reject)
        if dlg.exec() == QtWidgets.QDialog.DialogCode.Accepted:
            cur = self.conn.cursor(); cur.execute("INSERT INTO resources (name,resource_type,description,rate,max_usage,lump_sum) VALUES (?,?,?,?,?,?)",
                                                  (le_name.text(), cb_type.currentText(), le_desc.text(), sp_rate.value(), sp_max.value(), sp_lump.value()))
            self.conn.commit(); self.load_resources_table(); self.timesheet_tab.load_resources()
            QtWidgets.QMessageBox.information(self, "Resource", "Added.")

# ---------- app entry ----------
def select_logo_dialog():
    # ask user whether they have a logo to choose; they can cancel to skip
    app = QtWidgets.QApplication.instance() or QtWidgets.QApplication(sys.argv)
    path, _ = QtWidgets.QFileDialog.getOpenFileName(None, "Select Elevare Academy Logo (optional)", "", "Images (*.png *.jpg *.jpeg *.svg)")
    return path if path else None

def main():
    app = QtWidgets.QApplication(sys.argv)
    # optionally ask for logo at startup (non-blocking)
    logo = None
    choose_logo = QtWidgets.QMessageBox.question(None, "Logo", "Do you want to select the Elevare Academy logo to display in the app?", QtWidgets.QMessageBox.StandardButton.Yes | QtWidgets.QMessageBox.StandardButton.No)
    if choose_logo == QtWidgets.QMessageBox.StandardButton.Yes:
        logo = select_logo_dialog()
    mainwin = EPPSMain(logo)
    mainwin.show()
    sys.exit(app.exec())

if __name__ == "__main__":
    main()
