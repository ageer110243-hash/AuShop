// -----------------------------------------------------------------------
// database/migrate.js — run with: npm run db:migrate
// Executes schema.sql against MySQL. Safe to re-run (every table uses
// CREATE TABLE IF NOT EXISTS).
// -----------------------------------------------------------------------
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

// Adds a column to a table only if it doesn't already exist — needed because
// CREATE TABLE IF NOT EXISTS does nothing to a table that was already created
// by an older version of schema.sql (e.g. before the forgot-password columns
// were added).
async function addColumnIfMissing(connection, table, column, definition) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS count FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );
  if (rows[0].count > 0) return;
  await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  console.log(`   ↳ added column ${table}.${column}`);
}

// Drops a table if it exists — used to clean up the about_content table
// from any database that ran an earlier version of this migration
// (that feature was replaced by live-computed /api/stats instead).
async function dropTableIfExists(connection, table) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS count FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = ?`,
    [table]
  );
  if (rows[0].count === 0) return;
  await connection.query(`DROP TABLE \`${table}\``);
  console.log(`   ↳ dropped table ${table} (no longer used)`);
}

// Relaxes an existing NOT NULL column to allow NULL — needed for `password`,
// since Google-only accounts don't have one. No-ops if it's already nullable.
async function makeColumnNullable(connection, table, column, definition) {
  const [rows] = await connection.query(
    `SELECT IS_NULLABLE FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );
  if (rows.length === 0 || rows[0].IS_NULLABLE === "YES") return;
  await connection.query(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` ${definition} NULL`);
  console.log(`   ↳ relaxed ${table}.${column} to allow NULL`);
}

async function migrate() {
  console.log("📦 Running migration...\n");

  // Connect WITHOUT selecting a database yet — schema.sql creates it.
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true, // required to run a whole .sql file in one go
  });

  try {
    const schemaPath = path.join(__dirname, "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");

    await connection.query(schemaSql);
    await addColumnIfMissing(connection, "users", "reset_token", "VARCHAR(255) NULL");
    await addColumnIfMissing(connection, "users", "reset_token_expires", "DATETIME NULL");
    await addColumnIfMissing(connection, "users", "google_id", "VARCHAR(255) NULL UNIQUE");
    await makeColumnNullable(connection, "users", "password", "VARCHAR(255)");
    await addColumnIfMissing(connection, "categories", "parent_id", "INT NULL");
    await addColumnIfMissing(connection, "reviews", "admin_reply", "TEXT NULL");
    await addColumnIfMissing(connection, "reviews", "replied_at", "TIMESTAMP NULL");
    await addColumnIfMissing(connection, "orders", "payment_method", "ENUM('cod', 'card') NOT NULL DEFAULT 'cod'");
    await addColumnIfMissing(connection, "orders", "payment_status", "ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending'");
    await addColumnIfMissing(connection, "orders", "stripe_payment_intent_id", "VARCHAR(255) NULL");
    await dropTableIfExists(connection, "about_content");
    console.log("✅ Migration complete — all tables created (or already existed).");
  } catch (err) {
    console.error("❌ Migration failed:", err.message);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

migrate();
