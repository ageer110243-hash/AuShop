const express = require("express");
const router = express.Router();

const orderController = require("../controllers/order.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { validateOrder } = require("../validations/order.validation");

// Customer routes
router.post("/", protect, validateOrder, orderController.createOrder);
router.get("/my-orders", protect, orderController.getMyOrders);
router.get("/:id", protect, orderController.getOrderById); // service layer enforces ownership

// Admin routes
router.get("/", protect, restrictTo("admin"), orderController.getAllOrders);
router.patch("/:id/status", protect, restrictTo("admin"), orderController.updateOrderStatus);

module.exports = router;
