import express from "express";
import pool from "../db.js";

const router = express.Router();

// Get notifications for a user
router.get("/:userId", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM notifications WHERE userId = $1 ORDER BY createdAt DESC",
      [req.params.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Mark a notification as read
router.put("/:notificationId/read", async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE notifications SET isRead = TRUE WHERE notificationId = $1 RETURNING *",
      [req.params.notificationId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

export default router;
