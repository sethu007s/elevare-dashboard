import express from "express";
import db from "../db.js";

const router = express.Router();

// Get all students
router.get("/", (req, res) => {
  db.query("SELECT * FROM students", (err, data) => {
    if (err) return res.status(500).json({ error: err });
    res.json(data);
  });
});

// Add student
router.post("/", (req, res) => {
  const { name, email, phone } = req.body;
  db.query(
    "INSERT INTO students (name, email, phone) VALUES (?, ?, ?)",
    [name, email, phone],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Student added", id: result.insertId });
    }
  );
});

// Update student
router.put("/:id", (req, res) => {
  const { name, email, phone } = req.body;
  db.query(
    "UPDATE students SET name=?, email=?, phone=? WHERE id=?",
    [name, email, phone, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Student updated" });
    }
  );
});

// Delete student
router.delete("/:id", (req, res) => {
  db.query("DELETE FROM students WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "Student deleted" });
  });
});

export default router;
