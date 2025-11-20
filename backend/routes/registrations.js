import express from "express";
import db from "../db.js";

const router = express.Router();

// Get all registrations
router.get("/", (req, res) => {
  db.query("SELECT * FROM registrations", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Register a student
router.post("/", (req, res) => {
  const { student_id, course_id } = req.body;

  db.query(
    "INSERT INTO registrations (student_id, course_id) VALUES (?, ?)",
    [student_id, course_id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Registration successful", id: result.insertId });
    }
  );
});

export default router;
