const contactService = require("../services/contact.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// POST /api/contact — public, powers the storefront's "Contact Us" form
const submitMessage = asyncHandler(async (req, res) => {
  const savedMessage = await contactService.submitMessage(req.body);
  sendSuccess(res, 201, "Your message has been sent successfully", savedMessage);
});

// GET /api/contact — admin only, powers the admin panel's Messages page
const getAllMessages = asyncHandler(async (req, res) => {
  const messages = await contactService.getAllMessages();
  sendSuccess(res, 200, "Messages fetched successfully", messages);
});

// PATCH /api/contact/:id/read — admin only
const markAsRead = asyncHandler(async (req, res) => {
  const updated = await contactService.markAsRead(req.params.id);
  sendSuccess(res, 200, "Message marked as read", updated);
});

// DELETE /api/contact/:id — admin only
const deleteMessage = asyncHandler(async (req, res) => {
  await contactService.deleteMessage(req.params.id);
  sendSuccess(res, 200, "Message deleted successfully");
});

module.exports = { submitMessage, getAllMessages, markAsRead, deleteMessage };
