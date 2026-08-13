const { pool } = require("../config/database");

async function findByProduct(productId) {
  const [rows] = await pool.query(
    `SELECT r.*, u.name AS user_name
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.product_id = ?
     ORDER BY r.created_at DESC`,
    [productId]
  );
  return rows;
}

async function findById(reviewId) {
  const [rows] = await pool.query("SELECT * FROM reviews WHERE id = ?", [reviewId]);
  return rows[0] || null;
}

async function findOne(userId, productId) {
  const [rows] = await pool.query("SELECT * FROM reviews WHERE user_id = ? AND product_id = ?", [
    userId,
    productId,
  ]);
  return rows[0] || null;
}

async function create(userId, { product_id, rating, comment }) {
  const [result] = await pool.query(
    "INSERT INTO reviews (user_id, product_id, rating, comment) VALUES (?, ?, ?, ?)",
    [userId, product_id, rating, comment || null]
  );
  const [rows] = await pool.query("SELECT * FROM reviews WHERE id = ?", [result.insertId]);
  return rows[0];
}

async function update(reviewId, { rating, comment }) {
  await pool.query("UPDATE reviews SET rating = ?, comment = ? WHERE id = ?", [
    rating,
    comment || null,
    reviewId,
  ]);
  const [rows] = await pool.query("SELECT * FROM reviews WHERE id = ?", [reviewId]);
  return rows[0];
}

async function remove(reviewId) {
  const [result] = await pool.query("DELETE FROM reviews WHERE id = ?", [reviewId]);
  return result.affectedRows > 0;
}

// Best real reviews site-wide — powers the homepage testimonials section.
// Only reviews with an actual comment and a decent rating qualify, so the
// homepage never shows an empty "..." quote.
async function findTopReviews(limit = 6) {
  const [rows] = await pool.query(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.rating >= 4 AND r.comment IS NOT NULL AND TRIM(r.comment) != ''
     ORDER BY r.rating DESC, r.created_at DESC
     LIMIT ?`,
    [limit]
  );
  return rows;
}

// All reviews site-wide, newest first — powers the admin Reviews page.
async function findAll() {
  const [rows] = await pool.query(
    `SELECT r.*, u.name AS user_name, u.email AS user_email, p.name AS product_name
     FROM reviews r
     JOIN users u ON r.user_id = u.id
     JOIN products p ON r.product_id = p.id
     ORDER BY r.created_at DESC`
  );
  return rows;
}

async function addReply(reviewId, replyText) {
  await pool.query("UPDATE reviews SET admin_reply = ?, replied_at = NOW() WHERE id = ?", [replyText, reviewId]);
  const [rows] = await pool.query("SELECT * FROM reviews WHERE id = ?", [reviewId]);
  return rows[0];
}

module.exports = { findById, findByProduct, findAll, findOne, findTopReviews, create, update, addReply, remove };
