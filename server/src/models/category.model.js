const { pool } = require("../config/database");

async function findAll() {
  const [rows] = await pool.query("SELECT * FROM categories ORDER BY name ASC");
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM categories WHERE id = ?", [id]);
  return rows[0] || null;
}

async function findBySlug(slug) {
  const [rows] = await pool.query("SELECT * FROM categories WHERE slug = ?", [slug]);
  return rows[0] || null;
}

// Direct children (subcategories) of a given category.
async function findChildren(parentId) {
  const [rows] = await pool.query("SELECT * FROM categories WHERE parent_id = ?", [parentId]);
  return rows;
}

async function create({ name, slug, image_url, parent_id }) {
  const [result] = await pool.query(
    "INSERT INTO categories (name, slug, image_url, parent_id) VALUES (?, ?, ?, ?)",
    [name, slug, image_url || null, parent_id || null]
  );
  return { id: result.insertId, name, slug, image_url, parent_id: parent_id || null };
}

async function update(id, { name, slug, image_url, parent_id }) {
  await pool.query("UPDATE categories SET name = ?, slug = ?, image_url = ?, parent_id = ? WHERE id = ?", [
    name,
    slug,
    image_url || null,
    parent_id || null,
    id,
  ]);
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query("DELETE FROM categories WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, findBySlug, findChildren, create, update, remove };
