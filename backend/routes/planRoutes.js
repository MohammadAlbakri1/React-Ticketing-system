import express from "express";
import pool from "../db.js";

const router = express.Router();

// Get all plans
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM plans");
    res.json(result.rows);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Update plan details (name, description, price, status)
router.put("/:planId", async (req, res) => {
  const { name, description, price, status } = req.body;
  try {
    const result = await pool.query(
      "UPDATE plans SET name = $1, description = $2, price = $3, status = $4 WHERE planId = $5 RETURNING *",
      [name, description, price, status, req.params.planId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Server error");
  }
});
// Update only plan status (active/inactive)
router.put("/:planId/status", async (req, res) => {
  const { status } = req.body;
  try {
    const result = await pool.query(
      "UPDATE plans SET status = $1 WHERE planid = $2 RETURNING *",
      [status, req.params.planId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Plan not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

export default router;
