const productService = require("../services/product.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/products?category=men&search=jacket&featured=true
const getAllProducts = asyncHandler(async (req, res) => {
  const products = await productService.getAllProducts(req.query);
  sendSuccess(res, 200, "Products fetched successfully", products);
});

// GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, 200, "Product fetched successfully", product);
});

// GET /api/products/:id/related?limit=4
const getRelatedProducts = asyncHandler(async (req, res) => {
  const related = await productService.getRelatedProducts(req.params.id, req.query.limit);
  sendSuccess(res, 200, "Related products fetched successfully", related);
});

// GET /api/products/search/:term
const searchProducts = asyncHandler(async (req, res) => {
  const results = await productService.searchProducts(req.params.term);
  sendSuccess(res, 200, "Search results fetched successfully", results);
});

// POST /api/products (admin only)
const createProduct = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
  const product = await productService.createProduct({ ...req.body, image_url: imageUrl });
  sendSuccess(res, 201, "Product created successfully", product);
});

// PUT /api/products/:id (admin only)
const updateProduct = asyncHandler(async (req, res) => {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.image_url;
  const product = await productService.updateProduct(req.params.id, { ...req.body, image_url: imageUrl });
  sendSuccess(res, 200, "Product updated successfully", product);
});

// DELETE /api/products/:id (admin only)
const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  sendSuccess(res, 200, "Product deleted successfully");
});

module.exports = {
  getAllProducts,
  getProductById,
  getRelatedProducts,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
