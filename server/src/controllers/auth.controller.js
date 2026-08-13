const authService = require("../services/auth.service");
const userModel = require("../models/user.model");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  sendSuccess(res, 201, "Account created successfully", { user, token });
});

const login = asyncHandler(async (req, res) => {
  const { user, token } = await authService.login(req.body);
  sendSuccess(res, 200, "Login successful", { user, token });
});

// POST /api/auth/google  { credential } — credential is the ID token from
// Google's "Sign in with Google" client-side button.
const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const { user, token } = await authService.loginWithGoogle(credential);
  sendSuccess(res, 200, "Signed in with Google successfully", { user, token });
});

// GET /api/auth/me — returns the currently logged-in user (via `protect` middleware)
const getMe = asyncHandler(async (req, res) => {
  const user = await userModel.findById(req.user.id);
  sendSuccess(res, 200, "Current user fetched", user);
});

// POST /api/auth/forgot-password
// Emails the reset link when SMTP is configured; otherwise falls back to
// "demo mode" and returns the token directly. See auth.service.js.
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const { emailed, resetToken } = await authService.forgotPassword(email);

  // Always respond the same way whether or not the email exists, so the
  // endpoint can't be used to check which emails are registered.
  sendSuccess(res, 200, emailed ? "Reset link sent to your email" : "Reset link generated", {
    emailed,
    resetToken: resetToken || undefined,
  });
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  await authService.resetPassword({ token, newPassword });
  sendSuccess(res, 200, "Password has been reset — you can now log in");
});

module.exports = { register, login, googleAuth, getMe, forgotPassword, resetPassword };
