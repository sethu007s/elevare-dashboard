# elevare_ep_planner.py
"""
Elevare Project Planner (EPPS)
Single-file app with DB auto-init, demo data, dependencies with cycle detection,
CPM, embedded Matplotlib Gantt, drag-to-reschedule, S-curve, export, undo.
"""

import os
import sqlite3
import hashlib
from datetime import datetime, date, timedelta
import tkinter as tk
from tkinter import ttk, messagebox, simpledialog, filedialog
import matplotlib
matplotlib.use("TkAgg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
from matplotlib.backends.backend_tkagg import FigureCanvasTkAgg, NavigationToolbar2Tk
import csv

# Optional pandas for excel
try:
    import pandas as pd
    PANDAS_AVAILABLE = True
except Exception:
    PANDAS_AVAILABLE = False

DB_DEFAULT = "epps_data.db"
APP_TITLE = "Elevare Project Planner (EPPS)"
ELEVARE_BLUE = "#0b5ed7"

# ---------------------------
# Utilities
# ---------------------------
def hash_pass(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()

# ---------------------------
# Database initialization + upgrade + demo-seed
# ---------------------------
def init_db(db_path=DB_DEFAULT):
    first_run = not os.path.exists(db_path)
    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    # create/ensure tables
    c.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password_hash TEXT,
        role TEXT DEFAULT 'user',
        active INTEGER DEFAULT 1
    )""")
    c.execute("""
    CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_name TEXT,
        project_code TEXT,
        start_date TEXT,
        end_date TEXT,
        description TEXT
    )""")
    c.execute("""
    CREATE TABLE IF NOT EXISTS activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        wbs TEXT,
        activity_name TEXT,
        activity_type TEXT,
        start_date TEXT,
        finish_date TEXT,
        duration INTEGER,
        es INTEGER DEFAULT 0,
        ef INTEGER DEFAULT 0,
        ls INTEGER DEFAULT 0,
        lf INTEGER DEFAULT 0,
        total_float INTEGER DEFAULT 0,
        is_critical INTEGER DEFAULT 0,
        FOREIGN KEY(project_id) REFERENCES projects(id)
    )""")
    c.execute("""
    CREATE TABLE IF NOT EXISTS activity_dependencies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER,
        predecessor_id INTEGER,
        successor_id INTEGER,
        relation_type TEXT DEFAULT 'FS',
        lag INTEGER DEFAULT 0
    )""")
    c.execute("""
    CREATE TABLE IF NOT EXISTS resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resource_name TEXT UNIQUE,
        unit_rate REAL DEFAULT 0
    )""")
    c.execute("""
    CREATE TABLE IF NOT EXISTS activity_resources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        activity_id INTEGER,
        resource_id INTEGER,
        planned_units REAL DEFAULT 0,
        actual_units REAL DEFAULT 0,
        baseline_units REAL DEFAULT 0,
        FOREIGN KEY(activity_id) REFERENCES activities(id),
        FOREIGN KEY(resource_id) REFERENCES resources(id)
    )""")
    conn.commit()

    # seed demo on first run
    if first_run:
        seed_demo(conn)

    return conn

def seed_demo(conn):
    c = conn.cursor()
    # admin user
    try:
        c.execute("INSERT INTO users (username,password_hash,role) VALUES (?,?,?)",
                  ("admin", hash_pass("admin123"), "admin"))
    except sqlite3.IntegrityError:
        pass
    # demo project
    today = date.today()
    start = today
    end = today + timedelta(days=180)
    c.execute("INSERT INTO projects (project_name,project_code,start_date,end_date,description) VALUES (?,?,?,?,?)",
              ("Demo Civil Project", "DCP-001", start.isoformat(), end.isoformat(), "Demo project with foundation/columns/slab"))
    pid = c.lastrowid
    # demo activities
    acts = [
        ("1.0", "Excavation", "task", start, start + timedelta(days=9)),
        ("2.0", "Foundation", "task", start + timedelta(days=10), start + timedelta(days=19)),
        ("3.0", "Columns", "task", start + timedelta(days=20), start + timedelta(days=35)),
        ("4.0", "Beams", "task", start + timedelta(days=36), start + timedelta(days=45)),
        ("5.0", "Slab", "task", start + timedelta(days=46), start + timedelta(days=60)),
        ("6.0", "Curing", "task", start + timedelta(days=61), start + timedelta(days=70)),
        ("7.0", "Finish", "milestone", start + timedelta(days=71), start + timedelta(days=71)),
    ]
    id_map = {}
    for wbs, name, typ, s, f in acts:
        dur = max((f - s).days + 1, 1)
        c.execute("""INSERT INTO activities (project_id,wbs,activity_name,activity_type,start_date,finish_date,duration)
                     VALUES (?,?,?,?,?,?,?)""", (pid, wbs, name, typ, s.isoformat(), f.isoformat(), dur))
        id_map[name] = c.lastrowid
    # dependencies (FS chain) and a sample SS with lag
    deps = [
        (id_map["Excavation"], id_map["Foundation"], "FS", 0),
        (id_map["Foundation"], id_map["Columns"], "FS", 0),
        (id_map["Columns"], id_map["Beams"], "FS", 0),
        (id_map["Beams"], id_map["Slab"], "FS", 0),
        (id_map["Columns"], id_map["Slab"], "SS", 2)  # sample SS +2 days
    ]
    for pred, succ, typ, lag in deps:
        c.execute("INSERT INTO activity_dependencies (project_id,predecessor_id,successor_id,relation_type,lag) VALUES (?,?,?,?,?)",
                  (pid, pred, succ, typ, lag))
    # resources
    resources = [("Excavator", 1200.0), ("Concrete Crew", 800.0), ("Steel Supplier", 5000.0)]
    for rname, rate in resources:
        try:
            c.execute("INSERT INTO resources (resource_name, unit_rate) VALUES (?,?)", (rname, rate))
        except sqlite3.IntegrityError:
            pass
    c.execute("SELECT id FROM resources")
    res_ids = [r[0] for r in c.fetchall()]
    # assign resources to activities
    c.execute("SELECT id FROM activities WHERE project_id=?", (pid,))
    act_ids = [r[0] for r in c.fetchall()]
    for i, aid in enumerate(act_ids):
        rid = res_ids[i % len(res_ids)]
        planned = 10 + i*2
        actual = int(planned * 0.9)
        baseline = planned
        c.execute("""INSERT INTO activity_resources (activity_id,resource_id,planned_units,actual_units,baseline_units)
                     VALUES (?,?,?,?,?)""", (aid, rid, planned, actual, baseline))
    conn.commit()

# ---------------------------
# Dependency graph & cycle detection
# ---------------------------
def build_graph(conn, project_id):
    c = conn.cursor()
    c.execute("SELECT predecessor_id, successor_id FROM activity_dependencies WHERE project_id=?", (project_id,))
    rows = c.fetchall()
    g = {}
    for pred, succ in rows:
        g.setdefault(pred, []).append(succ)
    return g

def would_create_cycle(conn, project_id, pred_candidate, succ_candidate):
    # Build current graph and include candidate edge; detect cycle using DFS
    g = build_graph(conn, project_id)
    g.setdefault(pred_candidate, []).append(succ_candidate)
    visited = set()
    recstack = set()
    def dfs(u):
        visited.add(u); recstack.add(u)
        for v in g.get(u, []):
            if v not in visited:
                if dfs(v): return True
            elif v in recstack:
                return True
        recstack.remove(u)
        return False
    for node in list(g.keys()):
        if node not in visited:
            if dfs(node): return True
    return False

# ---------------------------
# CPM (FS/SS/FF/SF + lag)
# ---------------------------
def compute_cpm(conn, project_id):
    c = conn.cursor()
    c.execute("SELECT start_date FROM projects WHERE id=?", (project_id,))
    row = c.fetchone()
    if not row:
        return
    proj_start = datetime.fromisoformat(row[0]).date()
    # load activities and durations
    c.execute("SELECT id,duration FROM activities WHERE project_id=?", (project_id,))
    rows = c.fetchall()
    acts = {r[0]: {"dur": r[1], "ES": None, "EF": None, "LS": None, "LF": None} for r in rows}
    # load dependencies
    c.execute("SELECT predecessor_id, successor_id, relation_type, lag FROM activity_dependencies WHERE project_id=?", (project_id,))
    deps = c.fetchall()
    preds_map = {}
    succs_map = {}
    for pred, succ, typ, lag in deps:
        preds_map.setdefault(succ, []).append((pred, typ, lag))
        succs_map.setdefault(pred, []).append((succ, typ, lag))
    # init ES/EF for no preds
    for aid in acts:
        if aid not in preds_map:
            acts[aid]["ES"] = 0
            acts[aid]["EF"] = acts[aid]["dur"]
    # forward pass iterative
    changed = True
    while changed:
        changed = False
        for aid in acts:
            if acts[aid]["ES"] is None:
                preds = preds_map.get(aid, [])
                if not preds: continue
                ready = True; candidates = []
                for pred_id, typ, lag in preds:
                    pred_info = acts.get(pred_id)
                    if pred_info is None or pred_info["ES"] is None:
                        ready = False; break
                    pred_es = pred_info["ES"]; pred_ef = pred_info["EF"]
                    if typ == "FS":
                        cand = pred_ef + int(lag)
                    elif typ == "SS":
                        cand = pred_es + int(lag)
                    elif typ == "FF":
                        cand = pred_ef + int(lag) - acts[aid]["dur"]
                    elif typ == "SF":
                        cand = pred_es + int(lag) - acts[aid]["dur"]
                    else:
                        cand = pred_ef + int(lag)
                    candidates.append(cand)
                if not ready: continue
                new_es = max(0, max(candidates) if candidates else 0)
                new_ef = new_es + acts[aid]["dur"]
                acts[aid]["ES"], acts[aid]["EF"] = new_es, new_ef
                changed = True
    project_finish = max((info["EF"] for info in acts.values() if info["EF"] is not None), default=0)
    # backward init for no successors
    for aid in acts:
        if aid not in succs_map:
            acts[aid]["LF"] = project_finish
            acts[aid]["LS"] = project_finish - acts[aid]["dur"]
    # backward iterative
    changed = True
    while changed:
        changed = False
        for aid in acts:
            succs = succs_map.get(aid, [])
            if not succs: continue
            ready = True; candidates = []
            for succ_id, typ, lag in succs:
                succ_info = acts.get(succ_id)
                if succ_info is None or succ_info["ES"] is None:
                    ready = False; break
                succ_es = succ_info["ES"]; succ_ef = succ_info["EF"]
                if typ == "FS":
                    cand_lf = succ_es - int(lag)
                elif typ == "SS":
                    cand_lf = succ_es - int(lag) + acts[aid]["dur"]
                elif typ == "FF":
                    cand_lf = succ_ef - int(lag)
                elif typ == "SF":
                    cand_lf = succ_ef - int(lag) + acts[aid]["dur"]
                else:
                    cand_lf = succ_es - int(lag)
                candidates.append(cand_lf)
            if not ready or not candidates: continue
            new_lf = min(candidates)
            new_ls = new_lf - acts[aid]["dur"]
            if acts[aid].get("LF") != new_lf or acts[aid].get("LS") != new_ls:
                acts[aid]["LF"], acts[aid]["LS"] = new_lf, new_ls
                changed = True
    # write back
    for aid, info in acts.items():
        es = int(info.get("ES", 0)); ef = int(info.get("EF", es + info["dur"]))
        ls = int(info.get("LS", es)); lf = int(info.get("LF", ef))
        tf = ls - es; is_crit = 1 if tf == 0 else 0
        start_dt = proj_start + timedelta(days=es)
        finish_dt = proj_start + timedelta(days=ef - 1)
        c.execute("""UPDATE activities SET es=?, ef=?, ls=?, lf=?, total_float=?, is_critical=?, start_date=?, finish_date=?, duration=? WHERE id=?""",
                  (es, ef, ls, lf, tf, is_crit, start_dt.isoformat(), finish_dt.isoformat(), info["dur"], aid))
    conn.commit()

# ---------------------------
# S-curve compute (PV/EV/AC)
# ---------------------------
def compute_scurve(conn, project_id, resource_id=None):
    c = conn.cursor()
    c.execute("SELECT id,start_date,finish_date FROM activities WHERE project_id=?", (project_id,))
    acts = c.fetchall()
    if not acts:
        return [], [], [], []
    starts = [datetime.fromisoformat(a[1]).date() for a in acts]
    finishes = [datetime.fromisoformat(a[2]).date() for a in acts]
    start_date = min(starts); end_date = max(finishes)
    ndays = (end_date - start_date).days + 1
    dates = [start_date + timedelta(days=i) for i in range(ndays)]
    pv = [0.0]*ndays; ev = [0.0]*ndays; ac = [0.0]*ndays
    for aid, s_text, f_text in acts:
        s = datetime.fromisoformat(s_text).date(); f = datetime.fromisoformat(f_text).date()
        dur = max((f - s).days + 1, 1)
        if resource_id:
            c.execute("SELECT planned_units, actual_units, baseline_units, r.unit_rate FROM activity_resources ar JOIN resources r ON ar.resource_id=r.id WHERE activity_id=? AND resource_id=?", (aid, resource_id))
        else:
            c.execute("SELECT planned_units, actual_units, baseline_units, r.unit_rate FROM activity_resources ar JOIN resources r ON ar.resource_id=r.id WHERE activity_id=?", (aid,))
        rows = c.fetchall()
        planned_money = sum((r[0] or 0) * (r[3] or 0) for r in rows)
        actual_money = sum((r[1] or 0) * (r[3] or 0) for r in rows)
        baseline_money = sum(((r[2] if r[2] is not None else r[0]) or 0) * (r[3] or 0) for r in rows)
        if dur == 0:
            continue
        daily_pv = baseline_money / dur
        daily_ev = planned_money / dur
        daily_ac = actual_money / dur
        for i, dt in enumerate(dates):
            if s <= dt <= f:
                pv[i] += daily_pv; ev[i] += daily_ev; ac[i] += daily_ac
    # cumulative
    pv_c = []; ev_c = []; ac_c = []
    sp = se = sa = 0.0
    for i in range(ndays):
        sp += pv[i]; se += ev[i]; sa += ac[i]
        pv_c.append(sp); ev_c.append(se); ac_c.append(sa)
    return dates, pv_c, ev_c, ac_c

# ---------------------------
# Export CPM
# ---------------------------
def export_cpm(conn, project_id, path):
    c = conn.cursor()
    c.execute("SELECT id, activity_name, es, ef, ls, lf, total_float, is_critical FROM activities WHERE project_id=? ORDER BY id", (project_id,))
    rows = c.fetchall()
    headers = ["id","activity","ES","EF","LS","LF","TotalFloat","IsCritical"]
    if PANDAS_AVAILABLE and path.lower().endswith((".xlsx",".xls")):
        df = pd.DataFrame(rows, columns=headers)
        df.to_excel(path, index=False)
    else:
        if not path.lower().endswith(".csv"):
            path = path + ".csv"
        with open(path, "w", newline='', encoding='utf-8') as f:
            w = csv.writer(f); w.writerow(headers); w.writerows(rows)

# ---------------------------
# GUI: Dependency Editor with persistent blocked entries and in-place fix dialog
# ---------------------------
class DependencyEditorDialog(tk.Toplevel):
    def __init__(self, master, conn, project_id, on_change=None):
        super().__init__(master)
        self.conn = conn; self.project_id = project_id; self.on_change = on_change
        self.title("Dependency Editor")
        self.geometry("840x420")
        self._build_ui()
        self.refresh_activities()

    def _build_ui(self):
        left = ttk.Frame(self); left.pack(side="left", fill="both", expand=True, padx=6, pady=6)
        right = ttk.Frame(self, width=260); right.pack(side="right", fill="y", padx=6, pady=6)
        # tree
        cols = ("id","predecessor","relation","lag")
        self.tree = ttk.Treeview(left, columns=cols, show="headings", height=20)
        for c in cols: self.tree.heading(c, text=c.title()); self.tree.column(c, width=140)
        self.tree.pack(fill="both", expand=True)
        self.tree.tag_configure("blocked", foreground="red", font=("Segoe UI",9,"italic"))
        self.tree.bind("<Double-1>", self.on_double_click)
        # right controls
        ttk.Label(right, text="Successor:").pack(anchor="w", pady=(6,2))
        self.succ_cb = ttk.Combobox(right, state="readonly"); self.succ_cb.pack(fill="x")
        ttk.Button(right, text="Load", command=self.load_for_successor).pack(fill="x", pady=6)
        ttk.Separator(right).pack(fill="x", pady=6)
        ttk.Label(right, text="Predecessor:").pack(anchor="w")
        self.pred_cb = ttk.Combobox(right, state="readonly"); self.pred_cb.pack(fill="x")
        ttk.Label(right, text="Relation:").pack(anchor="w", pady=(6,0))
        self.rel_cb = ttk.Combobox(right, values=["FS","SS","FF","SF"], state="readonly"); self.rel_cb.current(0); self.rel_cb.pack(fill="x")
        ttk.Label(right, text="Lag (days):").pack(anchor="w", pady=(6,0))
        self.lag_ent = ttk.Entry(right); self.lag_ent.pack(fill="x")
        ttk.Button(right, text="Add Dependency", command=self.add_dependency).pack(fill="x", pady=8)
        ttk.Button(right, text="Delete Selected", command=self.delete_selected).pack(fill="x")
        ttk.Button(right, text="Close", command=self.destroy).pack(fill="x", pady=12)

    def refresh_activities(self):
        c = self.conn.cursor()
        c.execute("SELECT id, activity_name FROM activities WHERE project_id=? ORDER BY id", (self.project_id,))
        rows = c.fetchall()
        entries = [f"{r[0]} - {r[1]}" for r in rows]
        self.succ_cb['values'] = entries; self.pred_cb['values'] = entries

    def load_for_successor(self):
        sel = self.succ_cb.get()
        if not sel:
            messagebox.showwarning("Select", "Choose a successor")
            return
        succ_id = int(sel.split(" - ")[0])
        self.tree.delete(*self.tree.get_children())
        c = self.conn.cursor()
        c.execute("SELECT id, predecessor_id, relation_type, lag FROM activity_dependencies WHERE project_id=? AND successor_id=?", (self.project_id, succ_id))
        rows = c.fetchall()
        for did, pred_id, rel, lag in rows:
            # get pred name
            c.execute("SELECT activity_name FROM activities WHERE id=?", (pred_id,))
            pname = c.fetchone()[0] if c.fetchone() is None else None
            # here existing DB entries should not be blocked, but keep logic if needed
            self.tree.insert("", "end", values=(did, f"{pred_id}", rel, lag))

    def add_dependency(self):
        succ_sel = self.succ_cb.get(); pred_sel = self.pred_cb.get()
        if not succ_sel or not pred_sel:
            messagebox.showwarning("Select", "Choose predecessor and successor")
            return
        succ_id = int(succ_sel.split(" - ")[0]); pred_id = int(pred_sel.split(" - ")[0])
        rel = self.rel_cb.get()
        try:
            lag = int(self.lag_ent.get() or 0)
        except ValueError:
            messagebox.showerror("Lag", "Lag must be integer days"); return
        # check cycle
        if would_create_cycle(self.conn, self.project_id, pred_id, succ_id):
            # add blocked UI entry - not saved
            self.tree.insert("", "end", values=("BLOCKED", f"{pred_id}", rel, lag), tags=("blocked",))
            messagebox.showerror("Blocked", "This dependency would create a cycle and was NOT added.")
            return
        c = self.conn.cursor()
        c.execute("INSERT INTO activity_dependencies (project_id,predecessor_id,successor_id,relation_type,lag) VALUES (?,?,?,?,?)",
                  (self.project_id, pred_id, succ_id, rel, lag))
        self.conn.commit()
        messagebox.showinfo("Added", "Dependency added")
        if self.on_change: self.on_change()
        self.load_for_successor()

    def delete_selected(self):
        sels = self.tree.selection()
        if not sels: return
        c = self.conn.cursor()
        for it in sels:
            val = self.tree.item(it, 'values')[0]
            if val == "BLOCKED":
                self.tree.delete(it)
            else:
                try:
                    did = int(val)
                    c.execute("DELETE FROM activity_dependencies WHERE id=?", (did,))
                except Exception:
                    pass
        self.conn.commit()
        if self.on_change: self.on_change()
        self.load_for_successor()

    def on_double_click(self, event):
        it = self.tree.identify_row(event.y)
        if not it:
            return
        vals = self.tree.item(it, 'values')
        if not vals: return
        if vals[0] != "BLOCKED":
            return
        pred_id = int(vals[1]); rel = vals[2]; lag = vals[3]
        succ_sel = self.succ_cb.get()
        if not succ_sel:
            messagebox.showwarning("Select", "Load successor first"); return
        succ_id = int(succ_sel.split(" - ")[0])
        FixBlockedDialog(self, self.conn, self.project_id, succ_id, old_pred=pred_id, old_rel=rel, old_lag=lag, on_fix=self.load_for_successor)

class FixBlockedDialog(tk.Toplevel):
    def __init__(self, master, conn, project_id, succ_id, old_pred=None, old_rel='FS', old_lag=0, on_fix=None):
        super().__init__(master)
        self.conn = conn; self.project_id = project_id; self.succ_id = succ_id; self.on_fix = on_fix
        self.title("Fix Blocked Dependency")
        self.geometry("420x220")
        ttk.Label(self, text=f"Fix predecessor for activity ID {succ_id}").pack(pady=6)
        c = conn.cursor()
        c.execute("SELECT id, activity_name FROM activities WHERE project_id=?", (project_id,))
        rows = c.fetchall()
        items = [f"{r[0]} - {r[1]}" for r in rows if r[0] != succ_id]
        ttk.Label(self, text="Choose predecessor:").pack(anchor="w", padx=8)
        self.pred_cb = ttk.Combobox(self, values=items, state="readonly"); self.pred_cb.pack(fill="x", padx=8, pady=4)
        ttk.Label(self, text="Relation:").pack(anchor="w", padx=8)
        self.rel_cb = ttk.Combobox(self, values=["FS","SS","FF","SF"], state="readonly"); self.rel_cb.pack(fill="x", padx=8, pady=4)
        ttk.Label(self, text="Lag (days):").pack(anchor="w", padx=8)
        self.lag_ent = ttk.Entry(self); self.lag_ent.pack(fill="x", padx=8, pady=4)
        ttk.Button(self, text="Apply", command=self.apply).pack(pady=8)
        if items: self.pred_cb.current(0)
        self.rel_cb.set(old_rel); self.lag_ent.insert(0, str(old_lag))

    def apply(self):
        sel = self.pred_cb.get()
        if not sel:
            messagebox.showwarning("Select", "Choose a predecessor"); return
        pred_id = int(sel.split(" - ")[0])
        rel = self.rel_cb.get()
        try:
            lag = int(self.lag_ent.get() or 0)
        except ValueError:
            messagebox.showerror("Lag", "Lag must be integer"); return
        if would_create_cycle(self.conn, self.project_id, pred_id, self.succ_id):
            messagebox.showerror("Cycle", "This still creates a cycle. Choose another.")
            return
        c = self.conn.cursor()
        c.execute("INSERT INTO activity_dependencies (project_id,predecessor_id,successor_id,relation_type,lag) VALUES (?,?,?,?,?)",
                  (self.project_id, pred_id, self.succ_id, rel, lag))
        self.conn.commit()
        if self.on_fix: self.on_fix()
        messagebox.showinfo("Fixed", "Dependency added successfully.")
        self.destroy()

# ---------------------------
# Gantt popup (Matplotlib embed) with drag-to-reschedule and undo
# ---------------------------
class GanttPopup(tk.Toplevel):
    def __init__(self, master, conn, project_id, undo_stack):
        super().__init__(master)
        self.conn = conn; self.project_id = project_id; self.undo_stack = undo_stack
        self.title("Gantt & CPM")
        self.geometry("1100x720")
        # controls
        top = ttk.Frame(self); top.pack(side="top", fill="x", padx=6, pady=6)
        ttk.Button(top, text="Recompute CPM", command=self.recompute).pack(side="left", padx=4)
        ttk.Button(top, text="Edit Dependencies", command=self.open_deps).pack(side="left", padx=4)
        ttk.Button(top, text="Export CPM", command=self.export_cpm).pack(side="left", padx=4)
        ttk.Button(top, text="Undo", command=self.undo).pack(side="right", padx=4)
        # figure
        self.fig, (self.ax_gantt, self.ax_scurve) = plt.subplots(2,1, figsize=(10,7), gridspec_kw={'height_ratios':[2,1]})
        plt.tight_layout()
        self.canvas = FigureCanvasTkAgg(self.fig, master=self)
        self.canvas.get_tk_widget().pack(fill="both", expand=True)
        self.toolbar = NavigationToolbar2Tk(self.canvas, self)
        self.toolbar.update()
        self.activities = []
        self.deps = []
        self._drag_state = None
        self.load_data()
        self.draw()
        # events
        self.canvas.mpl_connect("button_press_event", self.on_press)
        self.canvas.mpl_connect("motion_notify_event", self.on_motion)
        self.canvas.mpl_connect("button_release_event", self.on_release)

    def load_data(self):
        c = self.conn.cursor()
        c.execute("SELECT id,activity_name,start_date,finish_date,duration,is_critical FROM activities WHERE project_id=? ORDER BY id", (self.project_id,))
        rows = c.fetchall()
        self.activities = []
        for r in rows:
            aid, name, s, f, dur, is_crit = r
            sdt = datetime.fromisoformat(s).date()
            fdt = datetime.fromisoformat(f).date()
            self.activities.append({"id":aid,"name":name,"start":sdt,"finish":fdt,"duration":dur,"is_crit":is_crit})
        c.execute("SELECT id,predecessor_id,successor_id,relation_type,lag FROM activity_dependencies WHERE project_id=?", (self.project_id,))
        self.deps = c.fetchall()

    def draw(self):
        self.ax_gantt.clear(); self.ax_scurve.clear()
        if not self.activities:
            self.canvas.draw(); return
        names = [a['name'] for a in self.activities]
        y = list(range(len(names)))
        starts = [mdates.date2num(a['start']) for a in self.activities]
        ends = [mdates.date2num(a['finish']) for a in self.activities]
        widths = [e - s for e,s in zip(ends, starts)]
        colors = [ELEVARE_BLUE if not a['is_crit'] else 'red' for a in self.activities]
        bars = self.ax_gantt.barh(y, widths, left=starts, color=colors, align='center', edgecolor='k')
        self.ax_gantt.set_yticks(y); self.ax_gantt.set_yticklabels(names); self.ax_gantt.invert_yaxis()
        self.ax_gantt.xaxis_date(); self.ax_gantt.xaxis.set_major_formatter(mdates.DateFormatter('%Y-%m-%d'))
        self.ax_gantt.set_title("Gantt (drag bars to reschedule)")
        # labels
        for rect, a in zip(bars, self.activities):
            mid = rect.get_x() + rect.get_width()/2
            self.ax_gantt.text(mid, rect.get_y()+rect.get_height()/2, a['name'], ha='center', va='center', color='white', fontsize=8)
        # arrows
        id_to_idx = {a['id']: idx for idx,a in enumerate(self.activities)}
        for dep in self.deps:
            did, pred, succ, typ, lag = dep
            if pred not in id_to_idx or succ not in id_to_idx: continue
            pred_a = next((x for x in self.activities if x['id']==pred), None)
            succ_a = next((x for x in self.activities if x['id']==succ), None)
            if not pred_a or not succ_a: continue
            if typ == "FS":
                x0 = mdates.date2num(pred_a['finish']); y0 = id_to_idx[pred]
                x1 = mdates.date2num(succ_a['start']); y1 = id_to_idx[succ]
            elif typ == "SS":
                x0 = mdates.date2num(pred_a['start']); y0 = id_to_idx[pred]
                x1 = mdates.date2num(succ_a['start']); y1 = id_to_idx[succ]
            elif typ == "FF":
                x0 = mdates.date2num(pred_a['finish']); y0 = id_to_idx[pred]
                x1 = mdates.date2num(succ_a['finish']); y1 = id_to_idx[succ]
            elif typ == "SF":
                x0 = mdates.date2num(pred_a['start']); y0 = id_to_idx[pred]
                x1 = mdates.date2num(succ_a['finish']); y1 = id_to_idx[succ]
            else:
                x0 = mdates.date2num(pred_a['finish']); y0 = id_to_idx[pred]
                x1 = mdates.date2num(succ_a['start']); y1 = id_to_idx[succ]
            self.ax_gantt.annotate("", xy=(x1,y1), xytext=(x0,y0), arrowprops=dict(arrowstyle="->", color='gray', linewidth=1))
            midx = (x0 + x1)/2; midy = (y0 + y1)/2
            lbl = f"{typ}{'+'+str(lag) if lag else ''}"
            self.ax_gantt.text(midx, midy, lbl, color='gray', fontsize=7, ha='center', va='center')
        self.canvas.draw()

    def on_press(self, event):
        if event.inaxes != self.ax_gantt: return
        y = event.ydata
        for idx, a in enumerate(self.activities):
            if idx - 0.4 <= y <= idx + 0.4:
                self._drag_state = {"idx": idx, "x0": event.xdata, "orig_start": a['start'], "orig_finish": a['finish'], "aid": a['id']}
                break

    def on_motion(self, event):
        if not self._drag_state or event.inaxes != self.ax_gantt: return
        dx_days = int(round(event.xdata - self._drag_state["x0"]))
        idx = self._drag_state["idx"]
        orig_s = self._drag_state["orig_start"]; orig_f = self._drag_state["orig_finish"]
        new_s = orig_s + timedelta(days=dx_days); new_f = orig_f + timedelta(days=dx_days)
        self.activities[idx]['start'] = new_s; self.activities[idx]['finish'] = new_f; self.activities[idx]['duration'] = (new_f - new_s).days + 1
        self.draw()

    def on_release(self, event):
        if not self._drag_state: return
        idx = self._drag_state["idx"]; aid = self._drag_state["aid"]
        new_start = self.activities[idx]['start']; new_finish = self.activities[idx]['finish']; new_dur = self.activities[idx]['duration']
        # push undo
        self.undo_stack.append(("move", aid, self._drag_state["orig_start"], self._drag_state["orig_finish"]))
        # update DB
        c = self.conn.cursor()
        c.execute("UPDATE activities SET start_date=?, finish_date=?, duration=? WHERE id=?", (new_start.isoformat(), new_finish.isoformat(), new_dur, aid))
        self.conn.commit()
        # recompute CPM to enforce
        compute_cpm(self.conn, self.project_id)
        self.load_data(); self.draw()
        self._drag_state = None

    def recompute(self):
        compute_cpm(self.conn, self.project_id)
        self.load_data(); self.draw()
        messagebox.showinfo("CPM", "CPM recomputed")

    def open_deps(self):
        def on_change(): compute_cpm(self.conn, self.project_id); self.load_data(); self.draw()
        DependencyEditorDialog(self, self.conn, self.project_id, on_change=on_change)

    def export_cpm(self):
        path = filedialog.asksaveasfilename(defaultextension=".xlsx" if PANDAS_AVAILABLE else ".csv",
                                            filetypes=[("Excel","*.xlsx"),("CSV","*.csv")])
        if not path: return
        export_cpm(self.conn, self.project_id, path)
        messagebox.showinfo("Export", f"Exported to {path}")

    def undo(self):
        if not self.undo_stack:
            messagebox.showinfo("Undo", "Nothing to undo"); return
        typ, aid, old_s, old_f = self.undo_stack.pop()
        if typ == "move":
            c = self.conn.cursor()
            c.execute("UPDATE activities SET start_date=?, finish_date=?, duration=? WHERE id=?", (old_s.isoformat(), old_f.isoformat(), (old_f-old_s).days+1, aid))
            self.conn.commit()
            compute_cpm(self.conn, self.project_id)
            self.load_data(); self.draw()
            messagebox.showinfo("Undo", "Undo successful")

# ---------------------------
# Activity Manager, Resource Manager, Project Window, and Main app
# ---------------------------
class ActivityManager(tk.Toplevel):
    def __init__(self, master, conn, project_id):
        super().__init__(master); self.conn = conn; self.project_id = project_id
        self.title("Activity Manager"); self.geometry("900x520")
        self._build_ui(); self.load_activities()

    def _build_ui(self):
        top = ttk.Frame(self); top.pack(fill="x", padx=6, pady=6)
        ttk.Button(top, text="Add", command=self.add).pack(side="left", padx=4)
        ttk.Button(top, text="Edit", command=self.edit).pack(side="left", padx=4)
        ttk.Button(top, text="Delete", command=self.delete).pack(side="left", padx=4)
        ttk.Button(top, text="Refresh", command=self.load_activities).pack(side="left", padx=4)
        cols = ("id","wbs","name","type","start","finish","dur","ES","EF","LS","LF","TF","CRIT")
        self.tree = ttk.Treeview(self, columns=cols, show="headings", height=22)
        for c in cols: self.tree.heading(c, text=c); self.tree.column(c, width=80)
        self.tree.pack(fill="both", expand=True, padx=6, pady=6)

    def load_activities(self):
        self.tree.delete(*self.tree.get_children())
        c = self.conn.cursor()
        c.execute("SELECT id,wbs,activity_name,activity_type,start_date,finish_date,duration,es,ef,ls,lf,total_float,is_critical FROM activities WHERE project_id=? ORDER BY id", (self.project_id,))
        for r in c.fetchall(): self.tree.insert("", "end", values=r)

    def add(self):
        dlg = ActivityEditDialog(self, self.conn, self.project_id)
        self.wait_window(dlg); self.load_activities()

    def edit(self):
        sel = self.tree.selection()
        if not sel: messagebox.showwarning("Select","Select activity"); return
        aid = int(self.tree.item(sel[0])['values'][0])
        dlg = ActivityEditDialog(self, self.conn, self.project_id, aid)
        self.wait_window(dlg); self.load_activities()

    def delete(self):
        sels = self.tree.selection()
        if not sels: return
        if not messagebox.askyesno("Delete", "Delete selected?"): return
        c = self.conn.cursor()
        for it in sels:
            aid = int(self.tree.item(it)['values'][0])
            c.execute("DELETE FROM activities WHERE id=?", (aid,))
            c.execute("DELETE FROM activity_dependencies WHERE predecessor_id=? OR successor_id=?", (aid, aid))
            c.execute("DELETE FROM activity_resources WHERE activity_id=?", (aid,))
        self.conn.commit(); self.load_activities()

class ActivityEditDialog(tk.Toplevel):
    def __init__(self, master, conn, project_id, activity_id=None):
        super().__init__(master); self.conn = conn; self.project_id = project_id; self.activity_id = activity_id
        self.title("Activity Editor"); self.geometry("420x380"); self._build_ui()
        if activity_id: self.load_activity()

    def _build_ui(self):
        frm = ttk.Frame(self); frm.pack(fill="both", expand=True, padx=8, pady=8)
        ttk.Label(frm, text="WBS:").grid(row=0,column=0, sticky="w"); self.wbs = ttk.Entry(frm); self.wbs.grid(row=0,column=1, sticky="ew")
        ttk.Label(frm, text="Name:").grid(row=1,column=0, sticky="w"); self.name = ttk.Entry(frm); self.name.grid(row=1,column=1, sticky="ew")
        ttk.Label(frm, text="Type:").grid(row=2,column=0, sticky="w"); self.atype = ttk.Combobox(frm, values=["task","resource","milestone","LOE"], state="readonly"); self.atype.grid(row=2,column=1, sticky="ew"); self.atype.current(0)
        ttk.Label(frm, text="Start (YYYY-MM-DD):").grid(row=3,column=0, sticky="w"); self.start = ttk.Entry(frm); self.start.grid(row=3,column=1, sticky="ew")
        ttk.Label(frm, text="Finish (YYYY-MM-DD):").grid(row=4,column=0, sticky="w"); self.finish = ttk.Entry(frm); self.finish.grid(row=4,column=1, sticky="ew")
        ttk.Label(frm, text="Duration (days):").grid(row=5,column=0, sticky="w"); self.dur = ttk.Entry(frm); self.dur.grid(row=5,column=1, sticky="ew")
        ttk.Button(frm, text="Save", command=self.save).grid(row=6,column=0,columnspan=2, pady=8)
        frm.columnconfigure(1, weight=1)

    def load_activity(self):
        c = self.conn.cursor(); c.execute("SELECT wbs,activity_name,activity_type,start_date,finish_date,duration FROM activities WHERE id=?", (self.activity_id,))
        r = c.fetchone()
        if not r: return
        self.wbs.insert(0,r[0]); self.name.insert(0,r[1]); self.atype.set(r[2]); self.start.insert(0,r[3]); self.finish.insert(0,r[4]); self.dur.insert(0,str(r[5]))

    def save(self):
        wbs = self.wbs.get(); name = self.name.get(); typ = self.atype.get(); s = self.start.get(); f = self.finish.get()
        try:
            d = int(self.dur.get())
        except ValueError:
            messagebox.showerror("Duration","Duration must be integer"); return
        c = self.conn.cursor()
        if self.activity_id:
            c.execute("UPDATE activities SET wbs=?, activity_name=?, activity_type=?, start_date=?, finish_date=?, duration=? WHERE id=?",
                      (wbs, name, typ, s, f, d, self.activity_id))
        else:
            c.execute("INSERT INTO activities (project_id,wbs,activity_name,activity_type,start_date,finish_date,duration) VALUES (?,?,?,?,?,?,?)",
                      (self.project_id, wbs, name, typ, s, f, d))
        self.conn.commit(); self.destroy()

class ResourceManager(tk.Toplevel):
    def __init__(self, master, conn):
        super().__init__(master); self.conn = conn; self.title("Resource Manager"); self.geometry("560x380")
        self._build_ui(); self.load()

    def _build_ui(self):
        top = ttk.Frame(self); top.pack(fill="x", padx=8, pady=6)
        ttk.Button(top, text="Add", command=self.add).pack(side="left", padx=4)
        ttk.Button(top, text="Edit", command=self.edit).pack(side="left", padx=4)
        ttk.Button(top, text="Delete", command=self.delete).pack(side="left", padx=4)
        self.tree = ttk.Treeview(self, columns=("id","name","rate"), show="headings", height=18)
        for c in ("id","name","rate"): self.tree.heading(c, text=c); self.tree.column(c, width=150)
        self.tree.pack(fill="both", expand=True, padx=8, pady=6)

    def load(self):
        self.tree.delete(*self.tree.get_children()); c = self.conn.cursor()
        c.execute("SELECT id, resource_name, unit_rate FROM resources ORDER BY id")
        for r in c.fetchall(): self.tree.insert("", "end", values=r)

    def add(self):
        name = simpledialog.askstring("Resource","Enter name"); 
        if not name: return
        rate = simpledialog.askfloat("Rate","Unit rate", minvalue=0.0)
        if rate is None: return
        c = self.conn.cursor(); c.execute("INSERT INTO resources (resource_name,unit_rate) VALUES (?,?)", (name, rate)); self.conn.commit(); self.load()

    def edit(self):
        sel = self.tree.selection(); 
        if not sel: return
        rid = int(self.tree.item(sel[0])['values'][0])
        name = simpledialog.askstring("Name","Resource name", initialvalue=self.tree.item(sel[0])['values'][1])
        rate = simpledialog.askfloat("Rate","Unit rate", initialvalue=float(self.tree.item(sel[0])['values'][2]))
        if name and rate is not None:
            c = self.conn.cursor(); c.execute("UPDATE resources SET resource_name=?, unit_rate=? WHERE id=?", (name, rate, rid)); self.conn.commit(); self.load()

    def delete(self):
        sel = self.tree.selection(); 
        if not sel: return
        if not messagebox.askyesno("Delete","Delete selected?"): return
        c = self.conn.cursor()
        for it in sel:
            rid = int(self.tree.item(it)['values'][0]); c.execute("DELETE FROM resources WHERE id=?", (rid,)); c.execute("DELETE FROM activity_resources WHERE resource_id=?", (rid,))
        self.conn.commit(); self.load()

class ProjectWindow(tk.Toplevel):
    def __init__(self, master, conn, project_id, undo_stack):
        super().__init__(master); self.conn = conn; self.project_id = project_id; self.undo_stack = undo_stack
        self.title(f"Project {project_id}"); self.geometry("880x480")
        ttk.Label(self, text=f"Project ID: {project_id}").pack(anchor="nw", padx=8, pady=6)
        ttk.Button(self, text="Open Gantt & CPM", command=self.open_gantt).pack(fill="x", padx=8, pady=4)
        ttk.Button(self, text="Manage Activities", command=self.manage_activities).pack(fill="x", padx=8, pady=4)
        ttk.Button(self, text="Dependencies Editor", command=self.open_deps).pack(fill="x", padx=8, pady=4)

    def open_gantt(self):
        compute_cpm(self.conn, self.project_id)
        GanttPopup(self, self.conn, self.project_id, self.undo_stack)

    def manage_activities(self):
        ActivityManager(self, self.conn, self.project_id)

    def open_deps(self):
        DependencyEditorDialog(self, self.conn, self.project_id, on_change=lambda: compute_cpm(self.conn, self.project_id))

class EPPSApp(tk.Tk):
    def __init__(self, db_path):
        super().__init__()
        self.title(APP_TITLE); self.geometry("980x520")
        self.db_path = db_path; self.conn = init_db(self.db_path)
        self.undo_stack = []
        self._build_ui(); self.refresh_projects()

    def _build_ui(self):
        toolbar = ttk.Frame(self); toolbar.pack(side="top", fill="x", padx=6, pady=6)
        ttk.Button(toolbar, text="New Project", command=self.new_project).pack(side="left", padx=4)
        ttk.Button(toolbar, text="Create User", command=self.create_user).pack(side="left", padx=4)
        ttk.Button(toolbar, text="Help", command=self.show_help).pack(side="right", padx=4)
        left = ttk.Frame(self); left.pack(side="left", fill="both", expand=True, padx=8, pady=6)
        ttk.Label(left, text="Projects").pack(anchor="nw")
        self.lst_projects = tk.Listbox(left, height=20); self.lst_projects.pack(fill="both", expand=True)
        right = ttk.Frame(self); right.pack(side="right", fill="y", padx=8, pady=6)
        ttk.Button(right, text="Open Project Window", command=self.open_project).pack(fill="x", pady=3)
        ttk.Button(right, text="Open Gantt & CPM", command=self.open_gantt).pack(fill="x", pady=3)
        ttk.Button(right, text="Manage Activities", command=self.manage_activities).pack(fill="x", pady=3)
        ttk.Button(right, text="Manage Resources", command=self.manage_resources).pack(fill="x", pady=3)
        ttk.Button(right, text="Dependencies Editor", command=self.open_deps).pack(fill="x", pady=3)
        ttk.Button(right, text="Export CPM (selected)", command=self.export_selected).pack(fill="x", pady=3)

    def refresh_projects(self):
        c = self.conn.cursor()
        c.execute("SELECT id, project_name FROM projects ORDER BY id")
        rows = c.fetchall()
        self.lst_projects.delete(0, tk.END)
        for r in rows:
            self.lst_projects.insert(tk.END, f"{r[0]} - {r[1]}")

    def new_project(self):
        name = simpledialog.askstring("Project name", "Project name:")
        if not name: return
        code = simpledialog.askstring("Project code", "Project code:", initialvalue="PRJ-001")
        start = simpledialog.askstring("Start date", "YYYY-MM-DD:", initialvalue=date.today().isoformat())
        end = simpledialog.askstring("End date", "YYYY-MM-DD:", initialvalue=(date.today() + timedelta(days=180)).isoformat())
        c = self.conn.cursor(); c.execute("INSERT INTO projects (project_name,project_code,start_date,end_date) VALUES (?,?,?,?)", (name, code, start, end)); self.conn.commit()
        self.refresh_projects(); messagebox.showinfo("Created", "Project created")

    def create_user(self):
        uname = simpledialog.askstring("Username", "Enter username:")
        if not uname: return
        pwd = simpledialog.askstring("Password", "Password:", show="*")
        if not pwd: return
        role = simpledialog.askstring("Role", "Role (admin/user):", initialvalue="user")
        try:
            c = self.conn.cursor(); c.execute("INSERT INTO users (username,password_hash,role) VALUES (?,?,?)", (uname, hash_pass(pwd), role or "user")); self.conn.commit(); messagebox.showinfo("User", "Created")
        except sqlite3.IntegrityError:
            messagebox.showerror("Error", "Username exists")

    def open_project(self):
        sel = self.lst_projects.curselection()
        if not sel: messagebox.showwarning("Select","Select a project"); return
        pid = int(self.lst_projects.get(sel[0]).split(" - ")[0])
        ProjectWindow(self, self.conn, pid, self.undo_stack)

    def open_gantt(self):
        sel = self.lst_projects.curselection()
        if not sel: messagebox.showwarning("Select","Select a project"); return
        pid = int(self.lst_projects.get(sel[0]).split(" - ")[0])
        compute_cpm(self.conn, pid)
        GanttPopup(self, self.conn, pid, self.undo_stack)

    def manage_activities(self):
        sel = self.lst_projects.curselection()
        if not sel: messagebox.showwarning("Select","Select a project"); return
        pid = int(self.lst_projects.get(sel[0]).split(" - ")[0])
        ActivityManager(self, self.conn, pid)

    def manage_resources(self):
        ResourceManager(self, self.conn)

    def open_deps(self):
        sel = self.lst_projects.curselection()
        if not sel: messagebox.showwarning("Select","Select a project"); return
        pid = int(self.lst_projects.get(sel[0]).split(" - ")[0])
        DependencyEditorDialog(self, self.conn, pid, on_change=lambda: compute_cpm(self.conn, pid))

    def export_selected(self):
        sel = self.lst_projects.curselection()
        if not sel: messagebox.showwarning("Select","Select a project"); return
        pid = int(self.lst_projects.get(sel[0]).split(" - ")[0])
        path = filedialog.asksaveasfilename(defaultextension=".xlsx" if PANDAS_AVAILABLE else ".csv",
                                            filetypes=[("Excel","*.xlsx"),("CSV","*.csv")])
        if not path: return
        export_cpm(self.conn, pid, path); messagebox.showinfo("Export", f"Saved to {path}")

    def show_help(self):
        txt = ("Elevare Project Planner Demo\n\n"
               "Features: projects, activities, dependencies (FS/SS/FF/SF + lag) with cycle prevention,\n"
               "embedded Gantt with drag-to-reschedule, CPM, S-curve, export, undo.\n\n"
               "Demo credentials: admin / admin123")
        messagebox.showinfo("Help", txt)

# ---------------------------
# Main
# ---------------------------
def choose_db():
    root = tk.Tk(); root.withdraw()
    if os.path.exists(DB_DEFAULT):
        use = messagebox.askyesno("Database", f"Use existing {DB_DEFAULT}? (No -> pick/create another)")
        if use:
            root.destroy(); return DB_DEFAULT
    path = filedialog.asksaveasfilename(title="Select or create DB", defaultextension=".db", filetypes=[("SQLite DB","*.db"),("All","*.*")], initialfile="epps_data.db")
    root.destroy()
    return path or DB_DEFAULT

def main():
    db = choose_db()
    app = EPPSApp(db)
    app.mainloop()

if __name__ == "__main__":
    main()
