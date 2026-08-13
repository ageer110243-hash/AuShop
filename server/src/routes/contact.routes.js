const express = require("express");
const router = express.Router();

const contactController = require("../controllers/contact.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Public — anyone can send a message, no login required
router.post("/", contactController.submitMessage);

// Admin only — viewing/managing submitted messages
router.get("/", protect, restrictTo("admin"), contactController.getAllMessages);
router.patch("/:id/read", protect, restrictTo("admin"), contactController.markAsRead);
router.delete("/:id", protect, restrictTo("admin"), contactController.deleteMessage);

module.exports = router;
