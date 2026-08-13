const { pool } = require("../config/database");

// about_content is a single-row table — the row always has id = 1.
async function getContent() {
  const [rows] = await pool.query("SELECT * FROM about_content WHERE id = 1");
  return rows[0] || null;
}

async function updateContent({
  hero_badge,
  hero_title,
  hero_description,
  stats,
  core_values,
  cta_title,
  cta_description,
}) {
  await pool.query(
    `UPDATE about_content
     SET hero_badge = ?, hero_title = ?, hero_description = ?,
         stats = ?, core_values = ?, cta_title = ?, cta_description = ?
     WHERE id = 1`,
    [
      hero_badge,
      hero_title,
      hero_description,
      JSON.stringify(stats),
      JSON.stringify(core_values),
      cta_title,
      cta_description,
    ]
  );
  return getContent();
}

module.exports = { getContent, updateContent };
