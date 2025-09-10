const EMAILJS_SERVICE_ID = process.env.EMAILJS_SERVICE_ID;
const EMAILJS_TEMPLATE_ID = process.env.EMAILJS_TEMPLATE_ID;
const EMAILJS_PUBLIC_KEY = process.env.EMAILJS_PUBLIC_KEY; // using public key

export async function sendEmail(toEmail, name) {
  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY, // 👈 here public key works
        template_params: {
          to_email: toEmail,
          name: name,
          date: new Date().toLocaleString(),
        },
      }),
    });

    const text = await response.text();
    console.log("EmailJS response:", text);

    if (!response.ok) {
      console.error("❌ Failed to send email");
    } else {
      console.log("✅ Email sent to:", toEmail);
    }
  } catch (err) {
    console.error("EmailJS error:", err.message);
  }
}
