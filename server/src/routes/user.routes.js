const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const { validateCreateUser } = require("../validations/user.validation");
const { protect, restrictTo } = require("../middleware/auth.middleware");

// Admin-only — powers the admin Customers page
router.get("/", protect, restrictTo("admin"), userController.getAllUsers);

// Admin-only — powers the admin Users page (create an admin or a customer account)
router.post("/", protect, restrictTo("admin"), validateCreateUser, userController.createUser);

// Admin-only — powers the admin Users page (delete an account)
router.delete("/:id", protect, restrictTo("admin"), userController.deleteUser);

module.exports = router;
