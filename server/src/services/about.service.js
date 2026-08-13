const aboutModel = require("../models/about.model");
const AppError = require("../utils/AppError");

// Whitelist of icon keys the admin can pick for a "core value" card — the
// frontend maps each key to a react-icons component. Keeping this closed
// list (instead of accepting any string) means the storefront never has to
// handle an icon it doesn't recognize.
const ALLOWED_ICONS = ["gem", "truck", "leaf", "heart", "star", "shield", "gift", "users"];

async function getAboutContent() {
  const content = await aboutModel.getContent();
  if (!content) throw new AppError("About page content has not been set up yet — run the DB migration", 500);
  return content;
}

async function updateAboutContent(data) {
  const errors = [];

  if (!data.hero_badge?.trim()) errors.push("Hero badge is required");
  if (!data.hero_title?.trim()) errors.push("Hero title is required");
  if (!data.hero_description?.trim()) errors.push("Hero description is required");
  if (!data.cta_title?.trim()) errors.push("CTA title is required");
  if (!data.cta_description?.trim()) errors.push("CTA description is required");

  if (!Array.isArray(data.stats) || data.stats.length === 0) {
    errors.push("At least one stat is required");
  } else if (data.stats.some((s) => !s.n?.trim() || !s.l?.trim())) {
    errors.push("Every stat needs a number and a label");
  }

  if (!Array.isArray(data.core_values) || data.core_values.length === 0) {
    errors.push("At least one core value is required");
  } else if (data.core_values.some((v) => !v.title?.trim() || !v.desc?.trim() || !ALLOWED_ICONS.includes(v.icon))) {
    errors.push(`Every core value needs a title, description, and a valid icon (${ALLOWED_ICONS.join(", ")})`);
  }

  if (errors.length > 0) throw new AppError(errors.join(". "), 400);

  return aboutModel.updateContent(data);
}

module.exports = { getAboutContent, updateAboutContent, ALLOWED_ICONS };
