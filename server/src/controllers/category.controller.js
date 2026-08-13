const categoryService = require("../services/category.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// Form data always sends parent_id as a string ("" when "no parent" was
// picked) — normalize to a number or null before it reaches the service.
function parseParentId(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getAllCategories();
  sendSuccess(res, 200, "Categories fetched successfully", categories);
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  sendSuccess(res, 200, "Category fetched successfully", category);
});

const createCategory = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
  const category = await categoryService.createCategory({
    ...req.body,
    image_url: imageUrl,
    parent_id: parseParentId(req.body.parent_id),
  });
  sendSuccess(res, 201, "Category created successfully", category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
  const category = await categoryService.updateCategory(req.params.id, {
    ...req.body,
    image_url: imageUrl,
    parent_id: parseParentId(req.body.parent_id),
  });
  sendSuccess(res, 200, "Category updated successfully", category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  sendSuccess(res, 200, "Category deleted successfully");
});

module.exports = { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
