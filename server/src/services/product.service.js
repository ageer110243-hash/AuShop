const productModel = require("../models/product.model");
const categoryModel = require("../models/category.model");
const AppError = require("../utils/AppError");

async function getAllProducts(query) {
  const filters = {
    category: query.category,
    search: query.search,
    featured: query.featured !== undefined ? query.featured === "true" : undefined,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
  };
  return productModel.findAll(filters);
}

async function getProductById(id) {
  const product = await productModel.findById(id);
  if (!product) throw new AppError("Product not found", 404);
  return product;
}

async function getRelatedProducts(id, limit = 4) {
  const product = await getProductById(id); // throws 404 if missing
  return productModel.findRelated(id, product.category_id, Number(limit));
}

async function searchProducts(searchTerm) {
  if (!searchTerm || !searchTerm.trim()) return [];
  return productModel.findAll({ search: searchTerm.trim() });
}

async function createProduct(data) {
  const category = await categoryModel.findById(data.category_id);
  if (!category) throw new AppError("Category does not exist", 400);
  return productModel.create(data);
}

async function updateProduct(id, data) {
  await getProductById(id); // ensures it exists (404 otherwise)
  if (data.category_id) {
    const category = await categoryModel.findById(data.category_id);
    if (!category) throw new AppError("Category does not exist", 400);
  }
  return productModel.update(id, data);
}

async function deleteProduct(id) {
  await getProductById(id);
  return productModel.remove(id);
}

module.exports = {
  getAllProducts,
  getProductById,
  getRelatedProducts,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
