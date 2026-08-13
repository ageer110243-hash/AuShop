const categoryModel = require("../models/category.model");
const AppError = require("../utils/AppError");

async function getAllCategories() {
  return categoryModel.findAll();
}

async function getCategoryById(id) {
  const category = await categoryModel.findById(id);
  if (!category) throw new AppError("Category not found", 404);
  return category;
}

// Makes sure a chosen parent_id is valid: the parent must exist, and only
// one level of subcategories is supported — a subcategory can't itself
// have a parent that's already a subcategory.
async function assertValidParent(parentId, selfId = null) {
  if (!parentId) return;

  if (selfId && Number(parentId) === Number(selfId)) {
    throw new AppError("A category can't be its own parent", 400);
  }

  const parent = await categoryModel.findById(parentId);
  if (!parent) throw new AppError("Parent category not found", 404);
  if (parent.parent_id) {
    throw new AppError("Only one level of subcategories is supported — pick a top-level category as the parent", 400);
  }
}

async function createCategory(data) {
  const existing = await categoryModel.findBySlug(data.slug);
  if (existing) throw new AppError("A category with this slug already exists", 409);

  await assertValidParent(data.parent_id);
  return categoryModel.create(data);
}

async function updateCategory(id, data) {
  await getCategoryById(id);
  await assertValidParent(data.parent_id, id);

  // If this category is about to become a subcategory itself, it can't
  // already have subcategories of its own (would make a 3-level tree).
  if (data.parent_id) {
    const children = await categoryModel.findChildren(id);
    if (children.length > 0) {
      throw new AppError(
        "This category has subcategories under it — reassign or remove them before making it a subcategory itself",
        409
      );
    }
  }

  return categoryModel.update(id, data);
}

async function deleteCategory(id) {
  await getCategoryById(id);

  const children = await categoryModel.findChildren(id);
  if (children.length > 0) {
    throw new AppError(
      `This category has ${children.length} subcategor${children.length === 1 ? "y" : "ies"} under it — delete or reassign them first`,
      409
    );
  }

  return categoryModel.remove(id);
}

module.exports = { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
