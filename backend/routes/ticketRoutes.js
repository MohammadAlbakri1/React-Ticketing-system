import express from "express";
import pool from "../db.js";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

// Get all tickets
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
          t.ticketid,
          t.title,
          t.description,
          t.status,
          t.createdat,
          t.response,
          u.userid AS customer_id,
          u.username AS customer_name,
          u.email AS customer_email,
          p.planid,
          p.name AS plan_name,
          p.status AS plan_status,
          a.userid AS agent_id,
          a.username AS agent_name
       FROM tickets t
       JOIN users u ON t.createdby = u.userid
       LEFT JOIN plans p ON u.planid = p.planid
       LEFT JOIN users a ON t.pickedupby = a.userid
       ORDER BY t.ticketid DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching tickets:", err.message);
    res.status(500).send("Server error");
  }
});

// Create new ticket
router.post("/", async (req, res) => {
  const { title, description, createdBy } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO tickets (title, description, createdBy) VALUES ($1, $2, $3) RETURNING *",
      [title, description, createdBy]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error creating ticket:", err.message);
    res.status(500).send("Server error");
  }
});

// Update ticket response + send email
router.put("/:ticketId/response", async (req, res) => {
  const { response } = req.body;
  try {
    await pool.query(
      "UPDATE tickets SET response = $1 WHERE ticketid = $2",
      [response, req.params.ticketId]
    );

    const result = await pool.query(
      `SELECT 
          t.ticketid,
          t.title,
          t.description,
          t.status,
          t.createdat,
          t.response,
          u.userid AS customer_id,
          u.username AS customer_name,
          u.email AS customer_email,
          p.planid,
          p.name AS plan_name,
          p.status AS plan_status,
          a.userid AS agent_id,
          a.username AS agent_name
       FROM tickets t
       JOIN users u ON t.createdby = u.userid
       LEFT JOIN plans p ON u.planid = p.planid
       LEFT JOIN users a ON t.pickedupby = a.userid
       WHERE t.ticketid = $1`,
      [req.params.ticketId]
    );

    const ticket = result.rows[0];

    // send email to customer
    await sendEmail(ticket.customer_email, ticket.customer_name);

    res.json(ticket);
  } catch (err) {
    console.error("Error updating ticket response:", err.message);
    res.status(500).send("Server error");
  }
});

// Update ticket status + send email
router.put("/:ticketId/status", async (req, res) => {
  const { status } = req.body;
  try {
    await pool.query(
      "UPDATE tickets SET status = $1 WHERE ticketid = $2",
      [status, req.params.ticketId]
    );

    const result = await pool.query(
      `SELECT 
          t.ticketid,
          t.title,
          t.description,
          t.status,
          t.createdat,
          t.response,
          u.userid AS customer_id,
          u.username AS customer_name,
          u.email AS customer_email,
          p.planid,
          p.name AS plan_name,
          p.status AS plan_status,
          a.userid AS agent_id,
          a.username AS agent_name
       FROM tickets t
       JOIN users u ON t.createdby = u.userid
       LEFT JOIN plans p ON u.planid = p.planid
       LEFT JOIN users a ON t.pickedupby = a.userid
       WHERE t.ticketid = $1`,
      [req.params.ticketId]
    );

    const ticket = result.rows[0];

    // send email to customer
    await sendEmail(ticket.customer_email, ticket.customer_name);

    res.json(ticket);
  } catch (err) {
    console.error("Error updating status:", err.message);
    res.status(500).send("Server error");
  }
});

// Assign ticket to an agent
router.put("/:ticketId/assign", async (req, res) => {
  const { agentId } = req.body;
  try {
    await pool.query(
      "UPDATE tickets SET pickedupby = $1 WHERE ticketid = $2",
      [agentId, req.params.ticketId]
    );

    const result = await pool.query(
      `SELECT 
          t.ticketid,
          t.title,
          t.description,
          t.status,
          t.createdat,
          t.response,
          u.userid AS customer_id,
          u.username AS customer_name,
          u.email AS customer_email,
          p.planid,
          p.name AS plan_name,
          p.status AS plan_status,
          a.userid AS agent_id,
          a.username AS agent_name
       FROM tickets t
       JOIN users u ON t.createdby = u.userid
       LEFT JOIN plans p ON u.planid = p.planid
       LEFT JOIN users a ON t.pickedupby = a.userid
       WHERE t.ticketid = $1`,
      [req.params.ticketId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error assigning agent:", err.message);
    res.status(500).send("Server error");
  }
});

// Delete a ticket
router.delete("/:ticketId", async (req, res) => {
  try {
    await pool.query("DELETE FROM tickets WHERE ticketid = $1", [
      req.params.ticketId,
    ]);
    res.json({ message: "Ticket deleted" });
  } catch (err) {
    console.error("Error deleting ticket:", err.message);
    res.status(500).send("Server error");
  }
});

// Get ticket by ID (with customer, agent, and plan info)
router.get("/:ticketId", async (req, res) => {
  try {
    const { ticketId } = req.params;

    const result = await pool.query(
      `SELECT 
          t.ticketid,
          t.title,
          t.description,
          t.status,
          t.createdat,
          t.response,
          u.userid AS customer_id,
          u.username AS customer_name,
          u.email AS customer_email,
          p.planid,
          p.name AS plan_name,
          p.status AS plan_status,
          a.userid AS agent_id,
          a.username AS agent_name
       FROM tickets t
       JOIN users u ON t.createdby = u.userid
       LEFT JOIN plans p ON u.planid = p.planid
       LEFT JOIN users a ON t.pickedupby = a.userid
       WHERE t.ticketid = $1`,
      [ticketId]
    );

    if (result.rows.length === 0) {
      return res.status(404).send({ message: "Ticket not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching ticket details:", err.message);
    res.status(500).send("Server error");
  }
});

export default router;
