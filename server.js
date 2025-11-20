// server.js
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ----------------------
// MYSQL CONNECTION
// ----------------------
const db = mysql.createConnection({
  host: "localhost",
  user: "root",          // your MySQL username
  password: "",          // your MySQL password
  database: "elevare_db" // your database
});

db.connect((err) => {
  if (err) {
    console.error("MySQL Connection Error:", err);
    return;
  }
  console.log("Connected to MySQL Database");
});

// ----------------------
// COURSES CRUD
// ----------------------

// GET all courses
app.get("/api/courses", (req, res) => {
  const q = "SELECT * FROM courses ORDER BY id DESC";
  db.query(q, (err, data) => {
    if (err) return res.status(500).json({ error: err });
    return res.json(data);
  });
});

// ADD course
app.post("/api/courses", (req, res) => {
  const { name, duration, fee } = req.body;
  const q = "INSERT INTO courses (`name`, `duration`, `fee`) VALUES (?, ?, ?)";
  db.query(q, [name, duration, fee], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Course added", id: result.insertId });
  });
});

// UPDATE course
app.put("/api/courses/:id", (req, res) => {
  const { name, duration, fee } = req.body;
  const { id } = req.params;

  const q = "UPDATE courses SET name=?, duration=?, fee=? WHERE id=?";
  db.query(q, [name, duration, fee, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Course updated" });
  });
});

// DELETE course
app.delete("/api/courses/:id", (req, res) => {
  const { id } = req.params;
  const q = "DELETE FROM courses WHERE id=?";
  db.query(q, [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Course deleted" });
  });
});

// ----------------------
// STUDENTS CRUD
// ----------------------

// GET all students
app.get("/api/students", (req, res) => {
  db.query("SELECT * FROM students ORDER BY id DESC", (err, data) => {
    if (err) return res.status(500).json({ error: err });
    return res.json(data);
  });
});

// ADD student
app.post("/api/students", (req, res) => {
  const { name, email, course } = req.body;
  const q = "INSERT INTO students (`name`, `email`, `course`) VALUES (?, ?, ?)";
  db.query(q, [name, email, course], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Student added", id: result.insertId });
  });
});

// UPDATE student
app.put("/api/students/:id", (req, res) => {
  const { name, email, course } = req.body;
  const { id } = req.params;

  const q = "UPDATE students SET name=?, email=?, course=? WHERE id=?";
  db.query(q, [name, email, course, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Student updated" });
  });
});

// DELETE student
app.delete("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const q = "DELETE FROM students WHERE id=?";
  db.query(q, [id], (err) => {
    if (err) return res.status(500).json({ error: err });
    return res.json({ message: "Student deleted" });
  });
});

// ----------------------
// SERVER START
// ----------------------
app.listen(5000, () => {
  console.log("Backend running at http://localhost:5000");
});
