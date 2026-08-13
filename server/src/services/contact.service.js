const contactModel = require("../models/contact.model");
const AppError = require("../utils/AppError");
const { isEmpty, isValidEmail } = require("../validations/validators");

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

  return contactModel.create({
    name: name.trim(),
    email: email.trim(),
    subject: subject?.trim() || null,
    message: message.trim(),
  });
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
