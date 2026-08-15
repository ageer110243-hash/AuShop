// -----------------------------------------------------------------------
// server.js — the actual entry point (`npm start` runs this file).
// Confirms the database is reachable BEFORE accepting any requests, so
// the server fails fast and loudly if MySQL isn't configured correctly,
// instead of silently accepting requests that would all error out.
// -----------------------------------------------------------------------
require("dotenv").config();
const app = require("./app");
const { testConnection } = require("./config/database");
const { verifyMailer } = require("./utils/mailer");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await testConnection();
    await verifyMailer(); // logs a clear ✅/❌ so a broken SMTP setup is obvious right away

    app.listen(PORT, () => {
      console.log(`🚀 AU.SHOP API running on http://localhost:${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server — could not connect to MySQL.");
    console.error(err.message);
    process.exit(1);
  }
}

startServer();

// Catch anything that slips through asyncHandler (e.g. errors outside
// request handling) so the process doesn't crash silently.
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
});
