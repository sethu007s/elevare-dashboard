import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

const app = express();
app.use(cors());
app.use(express.json());

let db;

// Initialize the SQLite database
const initDB = async () => {
  db = await open({
    filename: "./database.sqlite",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      image TEXT
    )
  `);

  console.log("✅ Database initialized successfully!");
};

// -------------------------------
// CRUD API ROUTES for /api/courses
// -------------------------------

// Get all courses
app.get("/api/courses", async (req, res) => {
  try {
    const courses = await db.all("SELECT * FROM courses");
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

// Add a new course
app.post("/api/courses", async (req, res) => {
  const { title, description, image } = req.body;
  try {
    const result = await db.run(
      "INSERT INTO courses (title, description, image) VALUES (?, ?, ?)",
      [title, description, image]
    );
    res.json({ id: result.lastID, title, description, image });
  } catch (error) {
    res.status(500).json({ error: "Failed to add course" });
  }
});

// Update a course
app.put("/api/courses/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, image } = req.body;
  try {
    await db.run(
      "UPDATE courses SET title = ?, description = ?, image = ? WHERE id = ?",
      [title, description, image, id]
    );
    res.json({ message: "Course updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update course" });
  }
});

// Delete a course
app.delete("/api/courses/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.run("DELETE FROM courses WHERE id = ?", [id]);
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete course" });
  }
});

// -------------------------------
// Friendly Root Route
// -------------------------------
app.get("/", (req, res) => {
  res.send("✅ Elevare Dashboard Backend is running successfully!");
});

// -------------------------------
// Start the Server
// -------------------------------
const PORT = 5000;

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
});
