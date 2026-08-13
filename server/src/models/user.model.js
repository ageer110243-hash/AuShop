const { pool } = require("../config/database");

async function create({ name, email, password = null, role = "customer", phone = null, google_id = null }) {
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password, role, phone, google_id) VALUES (?, ?, ?, ?, ?, ?)",
    [name, email, password, role, phone, google_id]
  );
  return { id: result.insertId, name, email, role, phone };
}

async function findByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0] || null;
}

async function findByGoogleId(googleId) {
  const [rows] = await pool.query("SELECT * FROM users WHERE google_id = ?", [googleId]);
  return rows[0] || null;
}

// Links a Google account to an existing (email/password) user — used when
// someone signs in with Google using the same email they already registered
// with directly, so they end up as one account instead of two.
async function linkGoogleId(id, googleId) {
  await pool.query("UPDATE users SET google_id = ? WHERE id = ?", [googleId, id]);
}

async function findById(id) {
  const [rows] = await pool.query(
    "SELECT id, name, email, role, phone, created_at FROM users WHERE id = ?",
    [id]
  );
  return rows[0] || null;
}

async function findAll() {
  const [rows] = await pool.query(
    "SELECT id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC"
  );
  return rows;
}

async function updateProfile(id, { name, phone }) {
  await pool.query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [name, phone, id]);
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query("DELETE FROM users WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

// Saves a (hashed) reset token + its expiry on the user, for the
// forgot-password flow.
async function setResetToken(id, { hashedToken, expiresAt }) {
  await pool.query("UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?", [
    hashedToken,
    expiresAt,
    id,
  ]);
}

// Looks up a user by their hashed reset token, but only if it hasn't expired.
async function findByResetToken(hashedToken) {
  const [rows] = await pool.query(
    "SELECT * FROM users WHERE reset_token = ? AND reset_token_expires > NOW()",
    [hashedToken]
  );
  return rows[0] || null;
}

// Sets a new password and clears the reset token so it can't be reused.
async function updatePassword(id, hashedPassword) {
  await pool.query(
    "UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?",
    [hashedPassword, id]
  );
}

module.exports = {
  create,
  findByEmail,
  findByGoogleId,
  linkGoogleId,
  findById,
  findAll,
  updateProfile,
  remove,
  setResetToken,
  findByResetToken,
  updatePassword,
};
