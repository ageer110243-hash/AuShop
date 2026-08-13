const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Admin-only — powers the admin Customers page
router.get("/", protect, restrictTo("admin"), userController.getAllUsers);

module.exports = router;
