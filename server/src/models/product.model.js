const { pool } = require("../config/database");

// Base SELECT reused everywhere so every product response has the same shape,
// including a joined `category_slug` / `category_name` for convenience.
const BASE_SELECT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug
  FROM products p
  JOIN categories c ON p.category_id = c.id
`;

// filters: { category, search, featured, minPrice, maxPrice }
async function findAll(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.category) {
    conditions.push("c.slug = ?");
    params.push(filters.category);
  }
  if (filters.search) {
    conditions.push("(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`, `%${filters.search}%`);
  }
  if (filters.featured !== undefined) {
    conditions.push("p.featured = ?");
    params.push(filters.featured ? 1 : 0);
  }
  if (filters.minPrice) {
    conditions.push("p.price >= ?");
    params.push(filters.minPrice);
  }
  if (filters.maxPrice) {
    conditions.push("p.price <= ?");
    params.push(filters.maxPrice);
  }

  let sql = BASE_SELECT;
  if (conditions.length > 0) sql += ` WHERE ${conditions.join(" AND ")}`;
  sql += " ORDER BY p.created_at DESC";

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE p.id = ?`, [id]);
  return rows[0] || null;
}

// Related products: same category, excluding the current product.
// Falls back to filling with other products if the category doesn't
// have enough (mirrors the frontend's RelatedProducts logic).
async function findRelated(productId, categoryId, limit = 4) {
  const [sameCategory] = await pool.query(
    `${BASE_SELECT} WHERE p.category_id = ? AND p.id != ? ORDER BY p.created_at DESC LIMIT ?`,
    [categoryId, productId, limit]
  );

  if (sameCategory.length >= limit) return sameCategory;

  const remaining = limit - sameCategory.length;
  const excludeIds = [productId, ...sameCategory.map((p) => p.id)];
  const placeholders = excludeIds.map(() => "?").join(",");

  const [fillers] = await pool.query(
    `${BASE_SELECT} WHERE p.id NOT IN (${placeholders}) ORDER BY p.created_at DESC LIMIT ?`,
    [...excludeIds, remaining]
  );

  return [...sameCategory, ...fillers];
}

async function create(data) {
  const { name, description, price, old_price, category_id, stock, image_url, featured } = data;
  const [result] = await pool.query(
    `INSERT INTO products (name, description, price, old_price, category_id, stock, image_url, featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, description || null, price, old_price || null, category_id, stock || 0, image_url || null, Boolean(featured)]
  );
  return findById(result.insertId);
}

async function update(id, data) {
  const { name, description, price, old_price, category_id, stock, image_url, featured } = data;
  await pool.query(
    `UPDATE products
     SET name = ?, description = ?, price = ?, old_price = ?, category_id = ?, stock = ?, image_url = ?, featured = ?
     WHERE id = ?`,
    [name, description || null, price, old_price || null, category_id, stock, image_url || null, Boolean(featured), id]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query("DELETE FROM products WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

async function updateStock(id, quantityChange) {
  await pool.query("UPDATE products SET stock = stock + ? WHERE id = ?", [quantityChange, id]);
}

// Recomputes and stores a product's average rating from its reviews.
async function recalculateRating(id) {
  const [[{ avgRating }]] = await pool.query(
    "SELECT COALESCE(AVG(rating), 0) AS avgRating FROM reviews WHERE product_id = ?",
    [id]
  );
  await pool.query("UPDATE products SET rating = ? WHERE id = ?", [Number(avgRating).toFixed(1), id]);
}

module.exports = {
  findAll,
  findById,
  findRelated,
  create,
  update,
  remove,
  updateStock,
  recalculateRating,
};
