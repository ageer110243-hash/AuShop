const express = require("express");
const router = express.Router();

const categoryController = require("../controllers/category.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { validateCategory } = require("../validations/category.validation");
const upload = require("../middleware/upload.middleware");

router.get("/", categoryController.getAllCategories);
router.get("/:id", categoryController.getCategoryById);

router.post(
  "/",
  protect,
  restrictTo("admin"),
  upload.single("image"),
  validateCategory,
  categoryController.createCategory
);
router.put("/:id", protect, restrictTo("admin"), upload.single("image"), categoryController.updateCategory);
router.delete("/:id", protect, restrictTo("admin"), categoryController.deleteCategory);

module.exports = router;
