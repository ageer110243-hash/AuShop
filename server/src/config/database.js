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

// Fail fast instead of hanging until the platform's own function timeout
// kicks in. A plain TCP connect to Aiven should take well under a second;
// if it's not done in 8s, the real cause is almost always the DB host
// blocking the connection at the network level (e.g. an IP allowlist that
// doesn't include Vercel's egress IPs) — not something worth waiting on.
const CONNECT_TIMEOUT_MS = 8000;

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  // Serverless functions can have many concurrent cold-start instances,
  // each opening its own pool — a high per-instance limit can quietly
  // exhaust Aiven's total connection cap. Keep this low; the pool still
  // queues and reuses connections fine at this size for typical traffic.
  connectionLimit: 3,
  queueLimit: 0,
  dateStrings: true, // return DATE/DATETIME as plain strings, not JS Date objects
  connectTimeout: CONNECT_TIMEOUT_MS,
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

// Quick helper to verify the DB is reachable — called once on server startup.
async function testConnection() {
  // Log (without the password) exactly what we're trying to connect to —
  // if an env var is missing/wrong on Vercel, this makes it obvious in the
  // function logs instead of leaving you to guess from a bare ETIMEDOUT.
  console.log(
    `🔌 Connecting to MySQL at ${process.env.DB_HOST}:${process.env.DB_PORT} ` +
      `(db=${process.env.DB_NAME}, ssl=${useSsl}) ...`
  );
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log("✅ MySQL connected successfully");
  } finally {
    connection.release();
  }
}

module.exports = { pool, testConnection };