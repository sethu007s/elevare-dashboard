import db from "../config/db.js";

export const getRegistrations = (req, res) => {
  const sql = `
    SELECT MONTHNAME(created_at) AS month, COUNT(*) AS count
    FROM students 
    GROUP BY MONTH(created_at)
    ORDER BY MONTH(created_at)
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "DB Error", err });

    res.json({
      months: results.map(r => r.month),
      values: results.map(r => r.count),
    });
  });
};

export const getRevenue = (req, res) => {
  const sql = `
    SELECT MONTHNAME(payment_date) AS month, SUM(payment_amount) AS revenue
    FROM enrollments
    GROUP BY MONTH(payment_date)
    ORDER BY MONTH(payment_date)
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "DB Error", err });

    res.json({
      months: results.map(r => r.month),
      values: results.map(r => r.revenue || 0),
    });
  });
};

export const getCourseEnrollments = (req, res) => {
  const sql = `
    SELECT c.course_name, COUNT(e.id) AS count
    FROM courses c
    LEFT JOIN enrollments e ON c.id = e.course_id
    GROUP BY c.id
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: "DB Error", err });

    res.json({
      courses: results.map(r => r.course_name),
      values: results.map(r => r.count),
    });
  });
};
