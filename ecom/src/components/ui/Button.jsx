import React from "react";
import { Link } from "react-router-dom";

const VARIANT_CLASSES = {
  primary:
    "bg-brand-500 hover:bg-brand-600 text-white shadow-soft hover:shadow-lift",
  dark: "bg-gray-900 hover:bg-brand-500 text-white shadow-soft",
  outline:
    "bg-white border border-gray-200 hover:border-brand-500 text-gray-800 hover:text-brand-500",
  ghost: "bg-gray-50 hover:bg-gray-100 text-gray-700",
};

/**
 * A single Button component used everywhere in the app, so every
 * call-to-action shares the same size, radius, and hover behaviour.
 * Renders a <Link> when `to` is provided, otherwise a <button>.
 */
export default function Button({
  children,
  variant = "primary",
  className = "",
  to,
  ...props
}) {
  const baseClasses = `inline-flex items-center justify-center gap-2 font-bold rounded-pill px-6 py-3 text-sm transition-all duration-300 active:scale-95 ${VARIANT_CLASSES[variant]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={baseClasses} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button className={baseClasses} {...props}>
      {children}
    </button>
  );
}
