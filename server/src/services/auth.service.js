const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const userModel = require("../models/user.model");
const { generateToken } = require("../utils/generateToken");
const AppError = require("../utils/AppError");
const { isEmailConfigured, sendPasswordResetEmail } = require("../utils/mailer");

const SALT_ROUNDS = 10;
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // reset link is valid for 30 minutes

// Hash the raw token before storing it — same idea as password hashing, so
// a leaked database doesn't hand out working reset links.
function hashToken(rawToken) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function register({ name, email, password, phone }) {
  const existingUser = await userModel.findByEmail(email);
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Everyone who registers through the public API is a "customer".
  // Admin accounts are created directly in the database (see database/seed.js)
  // — there is no public "become an admin" endpoint, by design.
  const user = await userModel.create({ name, email, password: hashedPassword, role: "customer", phone });

  const token = generateToken({ id: user.id, role: user.role });
  return { user, token };
}

async function login({ email, password }) {
  const user = await userModel.findByEmail(email);
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.password) {
    throw new AppError("This account uses Google Sign-In — continue with Google instead", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken({ id: user.id, role: user.role });

  // Never send the password hash back to the client
  const { password: _password, ...safeUser } = user;
  return { user: safeUser, token };
}

// -----------------------------------------------------------------------
// Sign in with Google — verifies the ID token Google's client-side widget
// hands back, then finds/links/creates the matching account.
//
// Verification uses Google's own tokeninfo endpoint (a plain HTTPS GET) —
// no extra npm package required, so this works the moment GOOGLE_CLIENT_ID
// is set in .env, without waiting on an `npm install`.
// -----------------------------------------------------------------------
async function loginWithGoogle(idToken) {
  if (!idToken) throw new AppError("Missing Google credential", 400);

  let payload;
  try {
    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!res.ok) throw new Error("Google rejected this token");
    payload = await res.json();
  } catch (err) {
    throw new AppError("Could not verify Google sign-in — please try again", 401);
  }

  // If a client ID is configured, make sure this token was actually issued
  // for OUR app (not some other site) — skipped only if not set up yet.
  const expectedClientId = process.env.GOOGLE_CLIENT_ID;
  if (expectedClientId && payload.aud !== expectedClientId) {
    throw new AppError("Google sign-in token was not issued for this app", 401);
  }

  if (payload.email_verified !== "true" && payload.email_verified !== true) {
    throw new AppError("Your Google email is not verified", 401);
  }

  const googleId = payload.sub;
  const email = payload.email;
  const name = payload.name || email.split("@")[0];

  let user = await userModel.findByGoogleId(googleId);

  if (!user) {
    const existingByEmail = await userModel.findByEmail(email);
    if (existingByEmail) {
      // Same person already has a password account with this email —
      // link the two instead of creating a duplicate account.
      await userModel.linkGoogleId(existingByEmail.id, googleId);
      user = { ...existingByEmail, google_id: googleId };
    } else {
      const created = await userModel.create({ name, email, google_id: googleId, role: "customer" });
      user = await userModel.findByEmail(email);
      user = user || created;
    }
  }

  const token = generateToken({ id: user.id, role: user.role });
  const { password: _password, ...safeUser } = user;
  return { user: safeUser, token };
}

// -----------------------------------------------------------------------
// forgotPassword — generates a one-time reset token for the account.
//
// If SMTP is configured (see utils/mailer.js), the reset link is emailed
// to the user and this returns { emailed: true }. Otherwise it falls back
// to "demo mode": the raw token comes back in the return value so the
// controller/frontend can show the link directly instead.
// -----------------------------------------------------------------------
async function forgotPassword(email) {
  const user = await userModel.findByEmail(email);

  // Don't reveal whether the email exists — respond the same way either
  // way (an "emailed" response when SMTP is on, a token in demo mode).
  if (!user) {
    return isEmailConfigured() ? { emailed: true, resetToken: null } : { emailed: false, resetToken: null };
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await userModel.setResetToken(user.id, { hashedToken: hashToken(rawToken), expiresAt });

  if (isEmailConfigured()) {
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetLink = `${clientUrl}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail({ to: user.email, resetLink });
    return { emailed: true, resetToken: null };
  }

  return { emailed: false, resetToken: rawToken };
}

async function resetPassword({ token, newPassword }) {
  const user = await userModel.findByResetToken(hashToken(token));
  if (!user) {
    throw new AppError("This reset link is invalid or has expired", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await userModel.updatePassword(user.id, hashedPassword);
}

module.exports = { register, login, loginWithGoogle, forgotPassword, resetPassword };
