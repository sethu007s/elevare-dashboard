import db from "../config/db.js";

export const listStudents = (req, res) => {
  db.execute("SELECT * FROM students ORDER BY id DESC", [])
    .then(([rows]) => res.json(rows))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const getStudent = (req, res) => {
  const id = req.params.id;
  db.execute("SELECT * FROM students WHERE id = ?", [id])
    .then(([rows]) => res.json(rows[0] || null))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const createStudent = (req, res) => {
  const { name, email, phone } = req.body;
  db.execute(
    "INSERT INTO students (name, email, phone) VALUES (?, ?, ?)",
    [name, email, phone]
  )
    .then(([result]) => db.execute("SELECT * FROM students WHERE id = ?", [result.insertId]))
    .then(([rows]) => res.status(201).json(rows[0]))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const updateStudent = (req, res) => {
  const id = req.params.id;
  const { name, email, phone } = req.body;
  db.execute(
    "UPDATE students SET name = ?, email = ?, phone = ? WHERE id = ?",
    [name, email, phone, id]
  )
    .then(() => db.execute("SELECT * FROM students WHERE id = ?", [id]))
    .then(([rows]) => res.json(rows[0]))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const deleteStudent = (req, res) => {
  const id = req.params.id;
  db.execute("DELETE FROM students WHERE id = ?", [id])
    .then(() => res.json({ message: "Deleted" }))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};
