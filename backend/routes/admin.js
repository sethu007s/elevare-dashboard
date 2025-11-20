import express from "express";
import db from "../db.js";
import bcrypt from "bcrypt";

const router = express.Router();

// Admin Login
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query("SELECT * FROM admins WHERE username = ?", [username], async (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(400).json({ message: "Invalid username" });

    const admin = results[0];
    const match = await bcrypt.compare(password, admin.password);

    if (!match) return res.status(400).json({ message: "Invalid password" });

    res.json({ message: "Login success", adminId: admin.id });
  });
});

// Change Password
router.put("/change-password", async (req, res) => {
  const { adminId, newPassword } = req.body;

  const hashed = await bcrypt.hash(newPassword, 10);

  db.query(
    "UPDATE admins SET password = ? WHERE id = ?",
    [hashed, adminId],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "Password updated successfully" });
    }
  );
});

export default router;
