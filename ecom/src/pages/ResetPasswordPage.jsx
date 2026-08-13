import React, { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import * as authService from "../services/authService";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();
  const { openLogin } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isDone, setIsDone] = useState(false);

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword({ token, newPassword: form.newPassword });
      setIsDone(true);
      showToast("Password reset successfully — you can log in now.", "success");
    } catch (err) {
      setError(err.message || "Could not reset password. The link may have expired.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <FaExclamationTriangle className="text-4xl text-amber-500 mx-auto mb-4" />
        <h1 className="text-2xl font-black text-gray-900 mb-2">Invalid Reset Link</h1>
        <p className="text-sm text-gray-500 mb-6">
          This link is missing its reset token. Please request a new one from the login form.
        </p>
        <Link to="/" className="text-brand-500 font-bold hover:underline text-sm">
          ← Back to Home
        </Link>
      </div>
    );
  }

  if (isDone) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <FaCheckCircle className="text-4xl text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-black text-gray-900 mb-2">Password Reset!</h1>
        <p className="text-sm text-gray-500 mb-6">Your password has been updated. You can now log in.</p>
        <button
          onClick={() => {
            navigate("/");
            openLogin();
          }}
          className="bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-pill py-3 px-8 text-sm shadow-soft transition-all duration-300"
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-2xl font-black text-gray-900 mb-2 text-center">Set a New Password</h1>
      <p className="text-sm text-gray-500 mb-8 text-center">Choose a new password for your account.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-white border border-gray-100 rounded-card p-8 shadow-soft">
        <FormField
          label="New password"
          type="password"
          value={form.newPassword}
          onChange={handleChange("newPassword")}
        />
        <FormField
          label="Confirm new password"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange("confirmPassword")}
        />

        {error && <p className="text-xs font-bold text-red-500 -mt-2">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-bold rounded-pill py-3 text-sm shadow-soft hover:shadow-lift active:scale-95 transition-all duration-300"
        >
          {isSubmitting ? "Please wait..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}

function FormField({ label, type, value, onChange }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        required
        className="w-full border border-gray-200 bg-gray-50/50 rounded-xl py-2.5 px-4 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100 transition-all duration-200"
      />
    </label>
  );
}
