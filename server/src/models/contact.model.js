const { pool } = require("../config/database");

async function create({ name, email, subject, message }) {
  const [result] = await pool.query(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
    [name, email, subject || null, message]
  );
  const [rows] = await pool.query("SELECT * FROM contact_messages WHERE id = ?", [result.insertId]);
  return rows[0];
}

async function findAll() {
  const [rows] = await pool.query("SELECT * FROM contact_messages ORDER BY created_at DESC");
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM contact_messages WHERE id = ?", [id]);
  return rows[0] || null;
}

async function markAsRead(id) {
  await pool.query("UPDATE contact_messages SET is_read = TRUE WHERE id = ?", [id]);
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.query("DELETE FROM contact_messages WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

module.exports = { create, findAll, findById, markAsRead, remove };
