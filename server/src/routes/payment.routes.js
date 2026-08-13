const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/payment.controller");
const { protect } = require("../middleware/auth.middleware");

router.post("/create-intent", protect, paymentController.createIntent);

module.exports = router;
