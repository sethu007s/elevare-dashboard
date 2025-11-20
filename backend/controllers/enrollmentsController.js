import db from "../config/db.js";

export const listEnrollments = (req, res) => {
  const sql = `
    SELECT e.id, s.id AS student_id, s.name AS student_name, c.id AS course_id, c.course_name, e.payment_amount, e.payment_date
    FROM enrollments e
    JOIN students s ON e.student_id = s.id
    JOIN courses c ON e.course_id = c.id
    ORDER BY e.id DESC
  `;
  db.execute(sql, [])
    .then(([rows]) => res.json(rows))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const getEnrollment = (req, res) => {
  const id = req.params.id;
  db.execute(
    `SELECT e.*, s.name AS student_name, c.course_name
     FROM enrollments e
     JOIN students s ON e.student_id = s.id
     JOIN courses c ON e.course_id = c.id
     WHERE e.id = ?`, [id]
  )
    .then(([rows]) => res.json(rows[0] || null))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const createEnrollment = (req, res) => {
  const { student_id, course_id, payment_amount, payment_date } = req.body;
  db.execute(
    "INSERT INTO enrollments (student_id, course_id, payment_amount, payment_date) VALUES (?, ?, ?, ?)",
    [student_id, course_id, payment_amount || 0, payment_date || null]
  )
    .then(([result]) => db.execute(`
      SELECT e.id, s.name AS student_name, c.course_name, e.payment_amount, e.payment_date
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
      WHERE e.id = ?`, [result.insertId]))
    .then(([rows]) => res.status(201).json(rows[0]))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const updateEnrollment = (req, res) => {
  const id = req.params.id;
  const { student_id, course_id, payment_amount, payment_date } = req.body;
  db.execute(
    "UPDATE enrollments SET student_id=?, course_id=?, payment_amount=?, payment_date=? WHERE id=?",
    [student_id, course_id, payment_amount || 0, payment_date || null, id]
  )
    .then(() => db.execute("SELECT * FROM enrollments WHERE id = ?", [id]))
    .then(([rows]) => res.json(rows[0]))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};

export const deleteEnrollment = (req, res) => {
  const id = req.params.id;
  db.execute("DELETE FROM enrollments WHERE id = ?", [id])
    .then(() => res.json({ message: "Deleted" }))
    .catch(err => res.status(500).json({ message: "DB error", err }));
};
