import express from "express";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();

router.post("/test-email", async (req, res) => {
  try {
    const { toEmail, subject, message } = req.body;

    await sendEmail(toEmail, subject, message);

    res.json({ message: "Test email sent!" });
  } catch (err) {
    console.error("Test email error:", err.message);
    res.status(500).send("Failed to send test email");
  }
});

export default router;
