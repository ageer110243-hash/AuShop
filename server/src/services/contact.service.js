const contactModel = require("../models/contact.model");
const AppError = require("../utils/AppError");
const { isEmpty, isValidEmail } = require("../validations/validators");
const { isEmailConfigured, sendContactMessageEmail } = require("../utils/mailer");

// Emails the admin about a new Contact Us message, but never lets an email
// failure break the submission itself — the message is already saved to
// the DB by this point, so if SMTP isn't configured or the send fails, we
// just log it and move on (same pattern as order status emails).
async function notifyAdminOfMessage(savedMessage) {
  if (!isEmailConfigured()) return;
  try {
    await sendContactMessageEmail(savedMessage);
  } catch (err) {
    console.error(`Could not send Contact Us notification email for message #${savedMessage.id}:`, err.message);
  }
}

async function submitMessage({ name, email, subject, message }) {
  const errors = [];
  if (isEmpty(name)) errors.push("Name is required");
  if (isEmpty(email)) errors.push("Email is required");
  else if (!isValidEmail(email)) errors.push("Email is not valid");
  if (isEmpty(message)) errors.push("Message is required");

  if (errors.length > 0) {
    const error = new AppError("Validation failed", 400);
    error.errors = errors;
    throw error;
  }

  const savedMessage = await contactModel.create({
    name: name.trim(),
    email: email.trim(),
    subject: subject?.trim() || null,
    message: message.trim(),
  });

  // Fire the admin notification without making the customer wait on it —
  // the message is already saved and visible in Admin > Messages either way.
  notifyAdminOfMessage(savedMessage);

  return savedMessage;
}

async function getAllMessages() {
  return contactModel.findAll();
}

async function markAsRead(id) {
  const existing = await contactModel.findById(id);
  if (!existing) throw new AppError("Message not found", 404);
  return contactModel.markAsRead(id);
}

async function deleteMessage(id) {
  const existing = await contactModel.findById(id);
  if (!existing) throw new AppError("Message not found", 404);
  return contactModel.remove(id);
}

module.exports = { submitMessage, getAllMessages, markAsRead, deleteMessage };
