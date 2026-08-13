const { pool } = require("../config/database");

// Real, live counts pulled straight from the data — no admin-editable
// content involved. These naturally grow as customers, products, and
// orders are added.
async function getRawStats() {
  const [[{ customerCount }]] = await pool.query(
    "SELECT COUNT(*) AS customerCount FROM users WHERE role = 'customer'"
  );
  const [[{ productCount }]] = await pool.query("SELECT COUNT(*) AS productCount FROM products");
  const [[{ orderCount }]] = await pool.query("SELECT COUNT(*) AS orderCount FROM orders");
  const [[{ avgRating }]] = await pool.query("SELECT AVG(rating) AS avgRating FROM reviews");

  return {
    customerCount,
    productCount,
    orderCount,
    avgRating: avgRating !== null ? Number(avgRating) : null,
  };
}

module.exports = { getRawStats };
