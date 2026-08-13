import React from "react";

const DOT_COLOR_BY_TYPE = {
  success: "bg-emerald-500",
  wishlist: "bg-rose-500",
  info: "bg-sky-400",
  error: "bg-red-500",
};

export default function Toast({ message, type = "success" }) {
  const dotColor = DOT_COLOR_BY_TYPE[type] || DOT_COLOR_BY_TYPE.success;

  return (
    <div className="fixed bottom-6 right-6 left-6 sm:left-auto z-[200] flex items-center gap-3 bg-gray-900 text-white px-5 py-4 rounded-2xl shadow-2xl border border-gray-800 animate-toast-in">
      <div className={`w-2.5 h-2.5 shrink-0 rounded-full ${dotColor}`} />
      <span className="text-sm font-semibold tracking-wide">{message}</span>
    </div>
  );
}
