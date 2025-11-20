from flask import Flask, render_template, request, redirect, url_for, jsonify
import sqlite3

app = Flask(__name__)
DB_FILE = 'project_data.db'

# ---------- DB Init ----------
def init_db():
    conn = sqlite3.connect(DB_FILE, check_same_thread=False)
    cur = conn.cursor()
    # Users
    cur.execute('''CREATE TABLE IF NOT EXISTS users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT
    )''')
    # EPPS
    cur.execute('''CREATE TABLE IF NOT EXISTS epps(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        parent_id INTEGER
    )''')
    # Projects
    cur.execute('''CREATE TABLE IF NOT EXISTS projects(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        epps_id INTEGER
    )''')
    # WBS
    cur.execute('''CREATE TABLE IF NOT EXISTS wbs(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        project_id INTEGER
    )''')
    # Tasks
    cur.execute('''CREATE TABLE IF NOT EXISTS tasks(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        wbs_id INTEGER,
        color TEXT,
        x INTEGER,
        y INTEGER
    )''')
    # Dependencies
    cur.execute('''CREATE TABLE IF NOT EXISTS dependencies(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        from_task INTEGER,
        to_task INTEGER
    )''')
    # Insert default admin/user if not exists
    cur.execute("SELECT * FROM users WHERE username='admin'")
    if not cur.fetchone():
        cur.execute("INSERT INTO users(username,password,role) VALUES (?,?,?)", ('admin','admin123','Admin'))
    cur.execute("SELECT * FROM users WHERE username='user1'")
    if not cur.fetchone():
        cur.execute("INSERT INTO users(username,password,role) VALUES (?,?,?)", ('user1','user123','User'))
    conn.commit()
    return conn

conn = init_db()

# ---------- Routes ----------
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login', methods=['POST'])
def login():
    username = request.form['username']
    password = request.form['password']
    role = request.form['role']
    cur = conn.cursor()
    cur.execute("SELECT * FROM users WHERE username=? AND password=? AND role=?", (username,password,role))
    user = cur.fetchone()
    if user:
        return jsonify({'status':'ok','role':role})
    return jsonify({'status':'fail'})

@app.route('/get_canvas_data')
def get_canvas_data():
    cur = conn.cursor()
    cur.execute("SELECT t.id, t.name, t.color, t.x, t.y, w.name, p.name, e.name FROM tasks t "
                "LEFT JOIN wbs w ON t.wbs_id=w.id "
                "LEFT JOIN projects p ON w.project_id=p.id "
                "LEFT JOIN epps e ON p.epps_id=e.id")
    tasks = [{'id':r[0],'name':r[1],'color':r[2] or '#99ccff','x':r[3] or 50,'y':r[4] or (50+r[0]*60),
              'wbs_name':r[5] or 'WBS','project_name':r[6] or 'Project','epps_name':r[7] or 'EPPS'} for r in cur.fetchall()]
    cur.execute("SELECT from_task,to_task FROM dependencies")
    deps = [{'from_task':r[0],'to_task':r[1]} for r in cur.fetchall()]
    return jsonify({'tasks':tasks,'dependencies':deps})

@app.route('/update_task_position', methods=['POST'])
def update_task_position():
    task_id = request.form['task_id']
    x = int(request.form['x'])
    y = int(request.form['y'])
    cur = conn.cursor()
    cur.execute("UPDATE tasks SET x=?, y=? WHERE id=?", (x,y,task_id))
    conn.commit()
    return jsonify({'status':'ok'})

if __name__=='__main__':
    app.run(debug=True)
