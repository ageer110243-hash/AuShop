// -----------------------------------------------------------------------
// Database connection (MySQL via mysql2).
//
// We use a *connection pool* instead of a single connection because a
// pool automatically manages multiple connections, reuses them between
// requests, and reconnects if one drops — exactly what a real API server
// running many concurrent requests needs. Every model file imports
// `pool` from here and never opens its own connection.
// -----------------------------------------------------------------------

const mysql = require("mysql2/promise");
require("dotenv").config();

// Aiven (and most managed MySQL hosts) require an SSL connection. Set
// DB_SSL=true in the environment (Vercel/production) to enable it — local
// XAMPP/MySQL doesn't need this, so it's off by default.
const useSsl = process.env.DB_SSL === "true";

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10, // max simultaneous connections in the pool
  queueLimit: 0,
  dateStrings: true, // return DATE/DATETIME as plain strings, not JS Date objects
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

// Quick helper to verify the DB is reachable — called once on server startup.
async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log("✅ MySQL connected successfully");
  } finally {
    connection.release();
  }
}

module.exports = { pool, testConnection };