// -----------------------------------------------------------------------
// app.js — configures the Express application: global middleware, route
// mounting, and error handling. Does NOT start the server (see server.js)
// — keeping these separate makes the app importable/testable on its own.
// -----------------------------------------------------------------------
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

const { errorMiddleware, notFoundMiddleware } = require("./middleware/error.middleware");

// Route files
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const categoryRoutes = require("./routes/category.routes");
const orderRoutes = require("./routes/order.routes");
const reviewRoutes = require("./routes/review.routes");
const userRoutes = require("./routes/user.routes");
const statsRoutes = require("./routes/stats.routes");
const paymentRoutes = require("./routes/payment.routes");
const settingsRoutes = require("./routes/settings.routes");
const contactRoutes = require("./routes/contact.routes");

const app = express();

// ---------------- Global middleware ----------------

// Allow requests from the React frontend (Vite dev server / deployed URL)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json()); // parse application/json request bodies
app.use(express.urlencoded({ extended: true })); // parse form-data bodies

// Request logging — only in development, keeps production logs clean
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Serve uploaded images statically, e.g. GET /uploads/product-123.png
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------------- Health check ----------------
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "AU.SHOP API is running" });
});

// ---------------- API routes ----------------
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/users", userRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/contact", contactRoutes);

// ---------------- Error handling (must be LAST) ----------------
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
