const express = require("express");
const router = express.Router();

const settingsController = require("../controllers/settings.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Admin-only — this is internal store configuration, not public storefront data
router.get("/", protect, restrictTo("admin"), settingsController.getSettings);
router.put("/:section", protect, restrictTo("admin"), settingsController.updateSettings);

module.exports = router;
