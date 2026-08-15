const bcrypt = require("bcryptjs");
const userModel = require("../models/user.model");
const AppError = require("../utils/AppError");

const SALT_ROUNDS = 10;

// Admin-only: list every registered account (customers + admins).
// The frontend filters to role === "customer" for the Customers page.
async function getAllUsers() {
  return userModel.findAll();
}

// Admin-only: create a new account directly — either another admin, or a
// plain customer/user account. This is the ONLY way an "admin" role account
// gets created after the very first one (seeded directly in the database);
// there's no public "become an admin" endpoint, by design.
async function createUser({ name, email, password, role = "customer", phone = null }) {
  const existingUser = await userModel.findByEmail(email);
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  if (!["admin", "customer"].includes(role)) {
    throw new AppError("Role must be either 'admin' or 'customer'", 400);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.create({ name, email, password: hashedPassword, role, phone });

  // Never send the password hash back to the client.
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

// Admin-only: remove an account. Guards against an admin deleting their own
// account by mistake from this screen — that should happen from Settings.
async function deleteUser(id, requesterId) {
  if (Number(id) === Number(requesterId)) {
    throw new AppError("You can't delete your own account from here", 400);
  }
  const deleted = await userModel.remove(id);
  if (!deleted) {
    throw new AppError("User not found", 404);
  }
}

module.exports = { getAllUsers, createUser, deleteUser };
