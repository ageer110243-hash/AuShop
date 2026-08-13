import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import Modal from "../ui/Modal";

export default function AuthModal() {
  const { authModal, closeAuthModal, switchMode, login, register, forgotPassword } = useAuth();
  const { isOpen, mode } = authModal;

  return (
    <Modal isOpen={isOpen} onClose={closeAuthModal}>
      <div className="p-8 pt-10">
        {mode !== "forgot" && (
          <div className="flex items-center gap-2 mb-8 bg-gray-50 rounded-pill p-1">
            <TabButton active={mode === "login"} onClick={() => switchMode("login")}>
              Login
            </TabButton>
            <TabButton active={mode === "register"} onClick={() => switchMode("register")}>
              Register
            </TabButton>
          </div>
        )}

        {mode === "login" && (
          <LoginForm onSubmit={login} onDone={closeAuthModal} onForgotPassword={() => switchMode("forgot")} />
        )}
        {mode === "register" && <RegisterForm onSubmit={register} onDone={closeAuthModal} />}
        {mode === "forgot" && (
          <ForgotPasswordForm onSubmit={forgotPassword} onBackToLogin={() => switchMode("login")} />
        )}
      </div>
    </Modal>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2.5 rounded-pill text-sm font-bold transition-all duration-200 ${
        active ? "bg-brand-500 text-white shadow-soft" : "text-gray-500 hover:text-gray-800"
      }`}
    >
      {children}
    </button>
  );
}

// Renders Google's own "Sign in with Google" button (via the script tag
// loaded in index.html) and wires its result into our auth flow. Hides
// itself silently if VITE_GOOGLE_CLIENT_ID hasn't been set up yet, instead
// of showing a broken button.
function GoogleButton({ onSuccess, onError }) {
  const buttonRef = useRef(null);
  const { loginWithGoogle } = useAuth();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !buttonRef.current) return;

    let cancelled = false;
    // The GIS script loads async — poll briefly until window.google is ready.
    const tryInit = () => {
      if (cancelled) return;
      if (!window.google?.accounts?.id) {
        setTimeout(tryInit, 150);
        return;
      }
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const user = await loginWithGoogle(response.credential);
            onSuccess(user);
          } catch (err) {
            onError(err.message || "Google sign-in failed. Please try again.");
          }
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
      });
    };
    tryInit();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  if (!clientId) return null;

  return (
    <div className="flex flex-col gap-4 mb-1">
      <div ref={buttonRef} className="flex justify-center [&>div]:w-full" />
      <div className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wide">
        <div className="flex-1 h-px bg-gray-200" /> or <div className="flex-1 h-px bg-gray-200" />
      </div>
    </div>
  );
}

function LoginForm({ onSubmit, onDone, onForgotPassword }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: "", password: "", rememberMe: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (event) => {
    const value = field === "rememberMe" ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await onSubmit(form);
      showToast(`Welcome back, ${form.email.split("@")[0]}!`, "success");
      onDone();
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-black text-gray-900 -mt-1">Login to your account</h2>

      <GoogleButton
        onSuccess={(user) => {
          showToast(`Welcome back, ${user.name.split(" ")[0]}!`, "success");
          onDone();
        }}
        onError={(msg) => setError(msg)}
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <FormField label="Email address" type="email" required value={form.email} onChange={handleChange("email")} />
        <FormField label="Password" type="password" required value={form.password} onChange={handleChange("password")} />

        <div className="flex items-center justify-between text-xs -mt-1">
          <label className="flex items-center gap-2 text-gray-500 font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.rememberMe}
              onChange={handleChange("rememberMe")}
              className="accent-brand-500 w-3.5 h-3.5"
            />
            Remember me
          </label>
          <button type="button" onClick={onForgotPassword} className="text-brand-500 font-bold hover:underline">
            Forgot Password?
          </button>
        </div>

        {error && <p className="text-xs font-bold text-red-500 -mt-2">{error}</p>}

        <SubmitButton isSubmitting={isSubmitting} label="Login" />
      </form>
    </div>
  );
}

function RegisterForm({ onSubmit, onDone }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(form);
      showToast(`Account created — welcome, ${form.fullName.split(" ")[0]}!`, "success");
      onDone();
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-black text-gray-900 -mt-1">Create your account</h2>

      <GoogleButton
        onSuccess={(user) => {
          showToast(`Account ready — welcome, ${user.name.split(" ")[0]}!`, "success");
          onDone();
        }}
        onError={(msg) => setError(msg)}
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <FormField label="Full name" type="text" required value={form.fullName} onChange={handleChange("fullName")} />
        <FormField label="Email address" type="email" required value={form.email} onChange={handleChange("email")} />
        <FormField label="Password" type="password" required value={form.password} onChange={handleChange("password")} />
        <FormField
          label="Confirm password"
          type="password"
          required
          value={form.confirmPassword}
          onChange={handleChange("confirmPassword")}
        />

        {error && <p className="text-xs font-bold text-red-500 -mt-2">{error}</p>}

        <SubmitButton isSubmitting={isSubmitting} label="Create Account" />
      </form>
    </div>
  );
}

function ForgotPasswordForm({ onSubmit, onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null); // { emailed, resetLink }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const { emailed, resetToken } = await onSubmit(email);
      setResult({
        emailed,
        resetLink: resetToken ? `${window.location.origin}/reset-password?token=${resetToken}` : null,
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result?.emailed) {
    return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-black text-gray-900 -mt-1">Check your inbox</h2>
        <p className="text-sm text-gray-500 -mt-3">
          If an account exists for <span className="font-semibold text-gray-700">{email}</span>, we've sent a
          password reset link. It's valid for 30 minutes.
        </p>
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-xs font-bold text-gray-500 hover:text-brand-500 text-center"
        >
          ← Back to Login
        </button>
      </div>
    );
  }

  if (result && !result.emailed && !result.resetLink) {
    return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-black text-gray-900 -mt-1">Check your reset link</h2>
        <p className="text-sm text-gray-500 -mt-3">
          If an account exists for <span className="font-semibold text-gray-700">{email}</span>, a reset link
          has been generated.
        </p>
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-xs font-bold text-gray-500 hover:text-brand-500 text-center"
        >
          ← Back to Login
        </button>
      </div>
    );
  }
  if (result?.resetLink) {
    return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-black text-gray-900 -mt-1">Check your reset link</h2>
        <p className="text-sm text-gray-500 -mt-3">
          No email service is set up yet, so here's your reset link directly (valid for 30 minutes):
        </p>
        <a
          href={result.resetLink}
          className="break-all text-xs font-semibold text-brand-500 bg-brand-50 border border-brand-100 rounded-xl p-3 hover:underline"
        >
          {result.resetLink}
        </a>
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-xs font-bold text-gray-500 hover:text-brand-500 text-center"
        >
          ← Back to Login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <h2 className="text-2xl font-black text-gray-900 -mt-1">Reset your password</h2>
      <p className="text-sm text-gray-500 -mt-3">Enter your account email and we'll generate a reset link.</p>

      <FormField label="Email address" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />

      {error && <p className="text-xs font-bold text-red-500 -mt-2">{error}</p>}

      <SubmitButton isSubmitting={isSubmitting} label="Send Reset Link" />

      <button
        type="button"
        onClick={onBackToLogin}
        className="text-xs font-bold text-gray-500 hover:text-brand-500 text-center -mt-1"
      >
        ← Back to Login
      </button>
    </form>
  );
}

function FormField({ label, type, value, onChange, required }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-gray-600 uppercase tracking-wide">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full border border-gray-200 bg-gray-50/50 rounded-xl py-2.5 px-4 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100 transition-all duration-200"
      />
    </label>
  );
}

function SubmitButton({ isSubmitting, label }) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      className="mt-2 w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-bold rounded-pill py-3 text-sm shadow-soft hover:shadow-lift active:scale-95 transition-all duration-300"
    >
      {isSubmitting ? "Please wait..." : label}
    </button>
  );
}
