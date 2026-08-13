const express = require("express");
const router = express.Router();

const productController = require("../controllers/product.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { validateProduct } = require("../validations/product.validation");
const upload = require("../middleware/upload.middleware");

// Public routes
router.get("/", productController.getAllProducts);
router.get("/search/:term", productController.searchProducts); // must be BEFORE /:id
router.get("/:id/related", productController.getRelatedProducts); // must be BEFORE /:id
router.get("/:id", productController.getProductById);

// Admin-only routes
router.post(
  "/",
  protect,
  restrictTo("admin"),
  upload.single("image"),
  validateProduct,
  productController.createProduct
);
router.put("/:id", protect, restrictTo("admin"), upload.single("image"), productController.updateProduct);
router.delete("/:id", protect, restrictTo("admin"), productController.deleteProduct);

module.exports = router;
