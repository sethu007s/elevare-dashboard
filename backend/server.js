// backend/server.js
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// config from env or fallback
const PORT = process.env.PORT || 5000;
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASS = process.env.DB_PASS || "";
const DB_NAME = process.env.DB_NAME || "elevare";
const JWT_SECRET = process.env.JWT_SECRET || "ELEVARE_SUPER_SECRET_KEY";
const SALT_ROUNDS = 10;

// mysql pool
const pool = mysql.createPool({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASS,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function dbQuery(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// JWT middleware
function verifyToken(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token" });
  const token = auth.split(" ")[1] || auth;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
}

/* ------------------ AUTH ------------------ */
// POST /api/auth/login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "email & password required" });

    const rows = await dbQuery("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) return res.status(400).json({ message: "Invalid credentials" });

    const user = rows[0];
    let ok = false;

    try {
      ok = await bcrypt.compare(password, user.password);
    } catch (e) {
      ok = false;
    }

    // if sample data used plain password: migrate to hashed
    if (!ok && user.password === password) {
      const hashed = await bcrypt.hash(password, SALT_ROUNDS);
      await dbQuery("UPDATE users SET password = ? WHERE id = ?", [hashed, user.id]);
      ok = true;
    }

    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const userSafe = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "6h" });

    res.json({ message: "Login success", token, user: userSafe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ------------------ USERS (register) ------------------ */
// Protected: only admin can create new user
app.post("/api/auth/register", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden" });
    const { name, email, password, role = "student" } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Missing fields" });

    const exists = await dbQuery("SELECT id FROM users WHERE email = ?", [email]);
    if (exists.length) return res.status(400).json({ message: "User exists" });

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await dbQuery("INSERT INTO users (name,email,password,role) VALUES (?, ?, ?, ?)", [name, email, hashed, role]);
    res.status(201).json({ message: "User created", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ------------------ COURSES CRUD ------------------ */
app.get("/api/courses", verifyToken, async (req, res) => {
  const rows = await dbQuery("SELECT * FROM courses ORDER BY id DESC");
  res.json(rows);
});
app.get("/api/courses/:id", verifyToken, async (req, res) => {
  const rows = await dbQuery("SELECT * FROM courses WHERE id = ?", [req.params.id]);
  res.json(rows[0] || null);
});
app.post("/api/courses", verifyToken, async (req, res) => {
  const { course_name, description = "", price = 0, duration = "" } = req.body;
  const result = await dbQuery("INSERT INTO courses (course_name, description, price, duration) VALUES (?, ?, ?, ?)", [course_name, description, price, duration]);
  res.status(201).json({ message: "Course created", id: result.insertId });
});
app.put("/api/courses/:id", verifyToken, async (req, res) => {
  const { course_name, description = "", price = 0, duration = "" } = req.body;
  await dbQuery("UPDATE courses SET course_name=?, description=?, price=?, duration=? WHERE id=?", [course_name, description, price, duration, req.params.id]);
  res.json({ message: "Course updated" });
});
app.delete("/api/courses/:id", verifyToken, async (req, res) => {
  await dbQuery("DELETE FROM courses WHERE id = ?", [req.params.id]);
  res.json({ message: "Course deleted" });
});

/* ------------------ STUDENTS CRUD ------------------ */
app.get("/api/students", verifyToken, async (req, res) => {
  const rows = await dbQuery("SELECT * FROM students ORDER BY id DESC");
  res.json(rows);
});
app.get("/api/students/:id", verifyToken, async (req, res) => {
  const rows = await dbQuery("SELECT * FROM students WHERE id = ?", [req.params.id]);
  res.json(rows[0] || null);
});
app.post("/api/students", verifyToken, async (req, res) => {
  const { name, email, phone = '', address = '' } = req.body;
  const result = await dbQuery("INSERT INTO students (name, email, phone, address) VALUES (?, ?, ?, ?)", [name, email, phone, address]);
  res.status(201).json({ message: "Student created", id: result.insertId });
});
app.put("/api/students/:id", verifyToken, async (req, res) => {
  const { name, email, phone = '', address = '' } = req.body;
  await dbQuery("UPDATE students SET name=?, email=?, phone=?, address=? WHERE id=?", [name, email, phone, address, req.params.id]);
  res.json({ message: "Student updated" });
});
app.delete("/api/students/:id", verifyToken, async (req, res) => {
  await dbQuery("DELETE FROM students WHERE id = ?", [req.params.id]);
  res.json({ message: "Student deleted" });
});

/* ------------------ ENROLLMENTS CRUD ------------------ */
app.get("/api/enrollments", verifyToken, async (req, res) => {
  const rows = await dbQuery(`
    SELECT e.id, e.student_id, s.name AS student_name, e.course_id, c.course_name, e.enrollment_date, e.status
    FROM enrollments e
    JOIN students s ON e.student_id = s.id
    JOIN courses c ON e.course_id = c.id
    ORDER BY e.id DESC
  `);
  res.json(rows);
});
app.post("/api/enrollments", verifyToken, async (req, res) => {
  const { student_id, course_id, enrollment_date = null, status = 'pending' } = req.body;
  const result = await dbQuery("INSERT INTO enrollments (student_id, course_id, enrollment_date, status) VALUES (?, ?, ?, ?)", [student_id, course_id, enrollment_date, status]);
  res.status(201).json({ message: "Enrollment created", id: result.insertId });
});
app.put("/api/enrollments/:id", verifyToken, async (req, res) => {
  const { status } = req.body;
  await dbQuery("UPDATE enrollments SET status=? WHERE id=?", [status, req.params.id]);
  res.json({ message: "Enrollment updated" });
});
app.delete("/api/enrollments/:id", verifyToken, async (req, res) => {
  await dbQuery("DELETE FROM enrollments WHERE id = ?", [req.params.id]);
  res.json({ message: "Enrollment deleted" });
});

/* ------------------ PAYMENTS CRUD ------------------ */
app.get("/api/payments", verifyToken, async (req, res) => {
  const rows = await dbQuery(`
    SELECT p.id, p.enrollment_id, s.name AS student_name, c.course_name, p.amount, p.payment_date, p.method, p.status
    FROM payments p
    JOIN enrollments e ON p.enrollment_id = e.id
    JOIN students s ON e.student_id = s.id
    JOIN courses c ON e.course_id = c.id
    ORDER BY p.id DESC
  `);
  res.json(rows);
});
app.post("/api/payments", verifyToken, async (req, res) => {
  const { enrollment_id, amount, method='online', status='success' } = req.body;
  const result = await dbQuery("INSERT INTO payments (enrollment_id, amount, method, status) VALUES (?, ?, ?, ?)", [enrollment_id, amount, method, status]);
  res.status(201).json({ message: "Payment recorded", id: result.insertId });
});
app.delete("/api/payments/:id", verifyToken, async (req, res) => {
  await dbQuery("DELETE FROM payments WHERE id = ?", [req.params.id]);
  res.json({ message: "Payment deleted" });
});

/* ------------------ STATS ------------------ */
app.get("/api/stats/overview", verifyToken, async (req, res) => {
  const [studentsCount] = await pool.execute("SELECT COUNT(*) AS cnt FROM students");
  const [coursesCount] = await pool.execute("SELECT COUNT(*) AS cnt FROM courses");
  const [enrollCount] = await pool.execute("SELECT COUNT(*) AS cnt FROM enrollments");
  const [paymentsSum] = await pool.execute("SELECT IFNULL(SUM(amount),0) AS total FROM payments");
  res.json({
    students: studentsCount[0].cnt,
    courses: coursesCount[0].cnt,
    enrollments: enrollCount[0].cnt,
    revenue: paymentsSum[0].total
  });
});

/* ------------------ START ------------------ */
app.get("/", (req, res) => res.send("Elevare Backend running"));
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
