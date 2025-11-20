import express from "express";
import db from "../db.js";

const router = express.Router();

// GET all courses
router.get("/", (req, res) => {
  db.query("SELECT * FROM courses", (err, data) => {
    if (err) return res.status(500).json({ error: err });
    res.json(data);
  });
});

// Add course
router.post("/", (req, res) => {
  const { title, description, fee } = req.body;
  db.query(
    "INSERT INTO courses (title, description, fee) VALUES (?, ?, ?)",
    [title, description, fee],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Course added", id: result.insertId });
    }
  );
});

// Update course
router.put("/:id", (req, res) => {
  const { title, description, fee } = req.body;
  db.query(
    "UPDATE courses SET title=?, description=?, fee=? WHERE id=?",
    [title, description, fee, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Course updated" });
    }
  );
});

// Delete course
router.delete("/:id", (req, res) => {
  db.query("DELETE FROM courses WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: "Course deleted" });
  });
});

export default router;
