const settingsService = require("../services/settings.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/settings — admin only, powers the admin panel's Settings page
const getSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  sendSuccess(res, 200, "Settings fetched successfully", settings);
});

// PUT /api/settings/:section  { ...values } — admin only.
// :section is one of store / profile / notifications / theme — each tab
// on the Settings page saves independently, same as before, just against
// the real backend now instead of localStorage.
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.params.section, req.body);
  sendSuccess(res, 200, "Settings updated successfully", settings);
});

module.exports = { getSettings, updateSettings };
