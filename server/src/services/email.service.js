const nodemailer = require("nodemailer");
const env = require("../config/env");

const isConfigured = Boolean(env.gmailUser && env.gmailAppPassword);

const transporter = isConfigured
  ? nodemailer.createTransport({
      service: "gmail",
      auth: { user: env.gmailUser, pass: env.gmailAppPassword },
    })
  : null;

const sendEmail = async ({ to, subject, text }) => {
  if (!transporter) {
    if (env.isProduction) throw new Error("GMAIL_USER and GMAIL_APP_PASSWORD are not set");
    console.log(`\n[email not configured] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  await transporter.sendMail({ from: { name: "Taraz", address: env.gmailUser }, to, subject, text });
};

module.exports = sendEmail;
