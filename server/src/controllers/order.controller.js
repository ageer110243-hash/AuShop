const orderService = require("../services/order.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// POST /api/orders — logged-in customer places an order
const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  sendSuccess(res, 201, "Order placed successfully", order);
});

// GET /api/orders/my-orders — logged-in customer's own order history
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getUserOrders(req.user.id);
  sendSuccess(res, 200, "Your orders fetched successfully", orders);
});

// GET /api/orders/:id — owner or admin only
const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user);
  sendSuccess(res, 200, "Order fetched successfully", order);
});

// GET /api/orders — admin only, all orders
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getAllOrders();
  sendSuccess(res, 200, "All orders fetched successfully", orders);
});

// PATCH /api/orders/:id/status — admin only
const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  sendSuccess(res, 200, "Order status updated successfully", order);
});

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus };
