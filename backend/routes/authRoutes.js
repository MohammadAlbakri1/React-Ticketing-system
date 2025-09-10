import express from "express";
import pool from "../db.js";

const router = express.Router();

// Login route (basic, no hashing/JWT)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND password = $2",
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // return user info (omit password ideally)
    const { userid, username, role } = result.rows[0];
    res.json({ userid, username, email, role });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

// Register route (basic, no hashing)
// Register route (basic, no hashing)
router.post("/register", async (req, res) => {
  const { username, email, password, role, planId } = req.body;

  try {
    // Check if email already exists
    const existing = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Insert new user with planId
    const result = await pool.query(
      "INSERT INTO users (username, email, password, role, planid) VALUES ($1, $2, $3, $4, $5) RETURNING userid, username, email, role, planid",
      [username, email, password, role || "customer", planId || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});


export default router;
