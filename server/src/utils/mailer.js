// -----------------------------------------------------------------------
// mailer.js — sends transactional emails (currently just the
// forgot-password reset link) over SMTP via nodemailer.
//
// If SMTP_HOST/SMTP_USER/SMTP_PASS aren't set in .env, isEmailConfigured()
// returns false and auth.service.js falls back to "demo mode" (returning
// the raw reset token in the API response instead of emailing it) — so the
// app keeps working even before SMTP is set up.
// -----------------------------------------------------------------------
const nodemailer = require("nodemailer");

function isEmailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465, // true for port 465, false for 587/others (STARTTLS)
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
}

async function sendPasswordResetEmail({ to, resetLink }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;

  await getTransporter().sendMail({
    from,
    to,
    subject: "Reset your AU.SHOP password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #111827;">Reset your password</h2>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.6;">
          We received a request to reset your AU.SHOP account password. Click the button below to
          choose a new one. This link expires in 30 minutes.
        </p>
        <a href="${resetLink}"
           style="display: inline-block; margin: 16px 0; padding: 12px 28px; background: #f97316;
                  color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: bold; font-size: 14px;">
          Reset Password
        </a>
        <p style="color: #9ca3af; font-size: 12px; line-height: 1.6;">
          If you didn't request this, you can safely ignore this email — your password won't change.
        </p>
        <p style="color: #9ca3af; font-size: 12px; word-break: break-all;">${resetLink}</p>
      </div>
    `,
    text: `Reset your AU.SHOP password: ${resetLink} (expires in 30 minutes). If you didn't request this, ignore this email.`,
  });
}

module.exports = { isEmailConfigured, sendPasswordResetEmail };
