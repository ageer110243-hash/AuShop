const { pool } = require("../config/database");

// admin_settings is a single-row table — the row always has id = 1
// (same pattern used elsewhere for singleton, admin-editable content).
async function getSettings() {
  const [rows] = await pool.query("SELECT * FROM admin_settings WHERE id = 1");
  return rows[0] || null;
}

async function updateSettings({
  store_name,
  support_email,
  currency,
  store_description,
  profile_full_name,
  profile_email,
  profile_role,
  order_alerts,
  low_stock_alerts,
  weekly_reports,
  theme_mode,
  theme_accent,
}) {
  await pool.query(
    `UPDATE admin_settings
     SET store_name = ?, support_email = ?, currency = ?, store_description = ?,
         profile_full_name = ?, profile_email = ?, profile_role = ?,
         order_alerts = ?, low_stock_alerts = ?, weekly_reports = ?,
         theme_mode = ?, theme_accent = ?
     WHERE id = 1`,
    [
      store_name,
      support_email,
      currency,
      store_description || null,
      profile_full_name,
      profile_email,
      profile_role,
      Boolean(order_alerts),
      Boolean(low_stock_alerts),
      Boolean(weekly_reports),
      theme_mode,
      theme_accent,
    ]
  );
  return getSettings();
}

module.exports = { getSettings, updateSettings };
