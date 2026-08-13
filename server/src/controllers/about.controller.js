const aboutService = require("../services/about.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/about — public, powers the storefront's About Us page
const getAbout = asyncHandler(async (req, res) => {
  const content = await aboutService.getAboutContent();
  sendSuccess(res, 200, "About content fetched successfully", content);
});

// PUT /api/about — admin only, used by the admin panel's About Page editor
const updateAbout = asyncHandler(async (req, res) => {
  const content = await aboutService.updateAboutContent(req.body);
  sendSuccess(res, 200, "About content updated successfully", content);
});

module.exports = { getAbout, updateAbout };
