const settingsModel = require("../models/settings.model");
const AppError = require("../utils/AppError");

// The DB row is flat (store_name, profile_full_name, ...) but the admin
// panel's Settings page is organized into 4 tabbed sections — this shapes
// the row into that structure once, in one place.
function toClientShape(row) {
  return {
    store: {
      name: row.store_name,
      email: row.support_email,
      currency: row.currency,
      description: row.store_description || "",
    },
    profile: {
      fullName: row.profile_full_name,
      email: row.profile_email,
      role: row.profile_role,
    },
    notifications: {
      orderAlerts: Boolean(row.order_alerts),
      lowStockAlerts: Boolean(row.low_stock_alerts),
      weeklyReports: Boolean(row.weekly_reports),
    },
    theme: {
      mode: row.theme_mode,
      accent: row.theme_accent,
    },
  };
}

async function getSettings() {
  const row = await settingsModel.getSettings();
  if (!row) throw new AppError("Settings have not been set up yet — run the DB migration", 500);
  return toClientShape(row);
}

const VALID_CURRENCIES = ["USD", "PKR", "EUR"];
const VALID_THEME_MODES = ["light", "dark"];
const VALID_ACCENTS = ["crimson", "amber"];

// Accepts a partial update to ONE section at a time (store / profile /
// notifications / theme) — merges it onto the existing row so editing one
// tab never wipes out the others.
async function updateSettings(section, values) {
  const validSections = ["store", "profile", "notifications", "theme"];
  if (!validSections.includes(section)) {
    throw new AppError(`Settings section must be one of: ${validSections.join(", ")}`, 400);
  }

  const current = await settingsModel.getSettings();
  if (!current) throw new AppError("Settings have not been set up yet — run the DB migration", 500);

  const next = { ...current };

  if (section === "store") {
    if (!values.name?.trim()) throw new AppError("Store name is required", 400);
    if (values.currency && !VALID_CURRENCIES.includes(values.currency)) {
      throw new AppError(`Currency must be one of: ${VALID_CURRENCIES.join(", ")}`, 400);
    }
    next.store_name = values.name.trim();
    next.support_email = values.email?.trim() || current.support_email;
    next.currency = values.currency || current.currency;
    next.store_description = values.description ?? current.store_description;
  } else if (section === "profile") {
    if (!values.fullName?.trim()) throw new AppError("Full name is required", 400);
    next.profile_full_name = values.fullName.trim();
    next.profile_email = values.email?.trim() || current.profile_email;
    next.profile_role = values.role?.trim() || current.profile_role;
  } else if (section === "notifications") {
    next.order_alerts = Boolean(values.orderAlerts);
    next.low_stock_alerts = Boolean(values.lowStockAlerts);
    next.weekly_reports = Boolean(values.weeklyReports);
  } else if (section === "theme") {
    if (values.mode && !VALID_THEME_MODES.includes(values.mode)) {
      throw new AppError(`Theme mode must be one of: ${VALID_THEME_MODES.join(", ")}`, 400);
    }
    if (values.accent && !VALID_ACCENTS.includes(values.accent)) {
      throw new AppError(`Accent must be one of: ${VALID_ACCENTS.join(", ")}`, 400);
    }
    next.theme_mode = values.mode || current.theme_mode;
    next.theme_accent = values.accent || current.theme_accent;
  }

  const updatedRow = await settingsModel.updateSettings(next);
  return toClientShape(updatedRow);
}

module.exports = { getSettings, updateSettings };
