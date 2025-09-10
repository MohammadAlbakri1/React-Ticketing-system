import express from "express";
import pool from "../db.js";

const router = express.Router();
// Get all users
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT userid, username, email, role, planid FROM users"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err.message);
    res.status(500).send("Server error");
  }
});

// Get a single user by ID (with plan name + status)
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.userid, u.username, u.email, u.role, u.planid,
              p.name AS plan, p.status
       FROM users u
       LEFT JOIN plans p ON u.planid = p.planid
       WHERE u.userid = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching user:", err.message);
    res.status(500).send("Server error");
  }
});

// Create new user
router.post("/", async (req, res) => {
  const { username, email, password, role, planId } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO users (username, email, password, role, planid)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [username, email, password, role || "customer", planId || null]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error creating user:", err.message);
    res.status(500).send("Server error");
  }
});

// Update user role
router.put("/:userId/role", async (req, res) => {
  const { role } = req.body;
  try {
    const result = await pool.query(
      "UPDATE users SET role = $1 WHERE userid = $2 RETURNING *",
      [role, req.params.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating role:", err.message);
    res.status(500).send("Server error");
  }
});

export default router;
