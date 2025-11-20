import db from "../config/db.js";

// list all courses
export const listCourses = (req, res) => {
  db.execute("SELECT * FROM courses ORDER BY id DESC", [])
    .then(([rows]) => res.json(rows))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

// get one course
export const getCourse = (req, res) => {
  const id = req.params.id;
  db.execute("SELECT * FROM courses WHERE id = ?", [id])
    .then(([rows]) => res.json(rows[0] || null))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

// create course
export const createCourse = (req, res) => {
  const { course_name, fee = 0, duration = "" } = req.body;
  db.execute(
    "INSERT INTO courses (course_name, fee, duration) VALUES (?, ?, ?)",
    [course_name, fee, duration]
  )
    .then(([result]) => db.execute("SELECT * FROM courses WHERE id = ?", [result.insertId]))
    .then(([rows]) => res.status(201).json(rows[0]))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

// update course
export const updateCourse = (req, res) => {
  const id = req.params.id;
  const { course_name, fee, duration } = req.body;
  db.execute(
    "UPDATE courses SET course_name = ?, fee = ?, duration = ? WHERE id = ?",
    [course_name, fee, duration, id]
  )
    .then(() => db.execute("SELECT * FROM courses WHERE id = ?", [id]))
    .then(([rows]) => res.json(rows[0]))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

// delete course
export const deleteCourse = (req, res) => {
  const id = req.params.id;
  db.execute("DELETE FROM courses WHERE id = ?", [id])
    .then(() => res.json({ message: "Deleted" }))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};
