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

// .trim() everything — a stray trailing space from copy-pasting into .env
// (e.g. "SMTP_HOST=smtp.gmail.com ") is invisible but breaks the SMTP
// connection outright, so we defend against it here rather than relying on
// every .env file being perfectly clean.
function env(key) {
  return (process.env[key] || "").trim();
}

function isEmailConfigured() {
  return Boolean(env("SMTP_HOST") && env("SMTP_USER") && env("SMTP_PASS"));
}

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: env("SMTP_HOST"),
    port: Number(env("SMTP_PORT")) || 587,
    secure: Number(env("SMTP_PORT")) === 465, // true for port 465, false for 587/others (STARTTLS)
    auth: {
      user: env("SMTP_USER"),
      pass: env("SMTP_PASS"),
    },
  });

  return transporter;
}

// Verifies the SMTP connection/credentials actually work — called once at
// server startup (see server.js) so a broken mail setup shows up clearly in
// the logs immediately, instead of silently failing later on a real order.
async function verifyMailer() {
  if (!isEmailConfigured()) {
    console.log("✉️  SMTP not configured — order/reset emails will be skipped (set SMTP_HOST/USER/PASS in .env to enable).");
    return;
  }
  try {
    await getTransporter().verify();
    console.log(`✉️  SMTP ready — emails will send from ${env("SMTP_FROM") || env("SMTP_USER")}`);
  } catch (err) {
    console.error("✉️  SMTP configuration error — emails will NOT send:", err.message);
  }
}

async function sendPasswordResetEmail({ to, resetLink }) {
  const from = env("SMTP_FROM") || env("SMTP_USER");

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

// -----------------------------------------------------------------------
// Order status emails — one distinct email per order status, so a
// customer gets a fresh, clearly-labelled email every time their order
// moves forward (placed → processing → shipped → delivered), or if it's
// cancelled. Keyed by the exact `orders.status` values used across the app.
// -----------------------------------------------------------------------
const ORDER_STATUS_CONTENT = {
  pending: {
    subject: (id) => `We've received your order #${id} 🛍️`,
    badge: "ORDER RECEIVED",
    color: "#a30014",
    heading: "Thanks for shopping with AU.SHOP!",
    message:
      "We've received your order and it's now being reviewed by our team. We'll email you again as soon as it moves to processing.",
  },
  processing: {
    subject: (id) => `Your order #${id} is being processed ⚙️`,
    badge: "PROCESSING",
    color: "#e8952a",
    heading: "Your order is being prepared",
    message:
      "Good news — we're now picking, packing, and getting your order ready to ship. We'll let you know the moment it's on its way.",
  },
  shipped: {
    subject: (id) => `Your order #${id} has shipped 🚚`,
    badge: "SHIPPED",
    color: "#2563eb",
    heading: "Your order is on its way!",
    message:
      "Your order has left our warehouse and is headed your way. Keep an eye out — it should arrive soon.",
  },
  delivered: {
    subject: (id) => `Your order #${id} has been delivered 📦`,
    badge: "DELIVERED",
    color: "#16a34a",
    heading: "Delivered! Enjoy your order",
    message:
      "Your order has been marked as delivered. We hope you love it! If anything's not right, just reply to this email or reach out via our Contact page.",
  },
  cancelled: {
    subject: (id) => `Your order #${id} was cancelled`,
    badge: "CANCELLED",
    color: "#dc2626",
    heading: "Your order has been cancelled",
    message:
      "Your order has been cancelled. If you didn't request this or think it's a mistake, please contact our support team right away.",
  },
};

async function sendOrderStatusEmail({ to, name, orderId, status, totalAmount, items = [] }) {
  const content = ORDER_STATUS_CONTENT[status];
  if (!content) return; // unknown/custom status — nothing to send

  const from = env("SMTP_FROM") || env("SMTP_USER");
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  const orderLink = `${clientUrl}/account/orders`;

  const itemsHtml = items
    .map(
      (it) => `
        <tr>
          <td style="padding: 8px 0; color: #374151; font-size: 13px;">${it.product_name} <span style="color:#9ca3af;">× ${it.quantity}</span></td>
          <td style="padding: 8px 0; color: #374151; font-size: 13px; text-align: right;">$${Number(it.price * it.quantity).toFixed(2)}</td>
        </tr>`
    )
    .join("");

  await getTransporter().sendMail({
    from,
    to,
    subject: content.subject(orderId),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <p style="display: inline-block; margin: 0 0 14px; padding: 5px 14px; border-radius: 999px;
                   background: ${content.color}1a; color: ${content.color}; font-size: 11px; font-weight: bold; letter-spacing: 0.08em;">
          ${content.badge}
        </p>
        <h2 style="color: #111827; margin: 0 0 10px;">${content.heading}</h2>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 6px;">Hi ${name || "there"},</p>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 18px;">${content.message}</p>

        <div style="border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 18px;">
          <p style="margin: 0 0 10px; font-size: 12px; font-weight: bold; color: #111827;">Order #${orderId}</p>
          ${itemsHtml ? `<table style="width: 100%; border-collapse: collapse;">${itemsHtml}</table>` : ""}
          ${
            totalAmount != null
              ? `<div style="display: flex; justify-content: space-between; margin-top: 10px; padding-top: 10px; border-top: 1px solid #f3f4f6;">
                   <span style="font-size: 13px; font-weight: bold; color: #111827;">Total</span>
                   <span style="font-size: 13px; font-weight: bold; color: ${content.color};">$${Number(totalAmount).toFixed(2)}</span>
                 </div>`
              : ""
          }
        </div>

        <a href="${orderLink}"
           style="display: inline-block; padding: 12px 28px; background: ${content.color};
                  color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: bold; font-size: 14px;">
          View Order
        </a>
        <p style="color: #9ca3af; font-size: 12px; margin-top: 20px;">— The AU.SHOP Team</p>
      </div>
    `,
    text: `${content.heading}\n\nHi ${name || "there"}, ${content.message}\n\nOrder #${orderId}${totalAmount != null ? ` — Total: $${Number(totalAmount).toFixed(2)}` : ""}\nView your order: ${orderLink}`,
  });
}

// -----------------------------------------------------------------------
// Contact Us notification — sent to the store admin (ADMIN_EMAIL in .env,
// falling back to SMTP_USER) every time a visitor submits the Contact Us
// form, in addition to the message being saved for the admin panel's
// Messages page. Lets you find out about a new message directly in your
// inbox instead of having to check the panel.
// -----------------------------------------------------------------------
async function sendContactMessageEmail({ name, email, subject, message }) {
  const from = env("SMTP_FROM") || env("SMTP_USER");
  const to = env("ADMIN_EMAIL") || env("SMTP_USER");

  await getTransporter().sendMail({
    from,
    to,
    replyTo: email,
    subject: `New Contact Us message: ${subject || "No subject"}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #111827; margin: 0 0 14px;">New message from AU.SHOP Contact Us</h2>
        <p style="color: #374151; font-size: 14px; margin: 0 0 6px;"><strong>Name:</strong> ${name}</p>
        <p style="color: #374151; font-size: 14px; margin: 0 0 6px;"><strong>Email:</strong> ${email}</p>
        <p style="color: #374151; font-size: 14px; margin: 0 0 6px;"><strong>Subject:</strong> ${subject || "—"}</p>
        <p style="color: #374151; font-size: 14px; margin: 12px 0 6px;"><strong>Message:</strong></p>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.6; white-space: pre-wrap; border-left: 3px solid #f97316; padding-left: 12px;">${message}</p>
        <p style="color: #9ca3af; font-size: 12px; margin-top: 20px;">Reply-to is set to the sender's email, so you can just hit Reply. This message is also saved in Admin &gt; Messages.</p>
      </div>
    `,
    text: `New Contact Us message\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject || "—"}\n\n${message}`,
  });
}

module.exports = {
  isEmailConfigured,
  verifyMailer,
  sendPasswordResetEmail,
  sendOrderStatusEmail,
  sendContactMessageEmail,
};
