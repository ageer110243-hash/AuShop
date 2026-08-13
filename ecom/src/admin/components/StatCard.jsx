import React from "react";

export default function StatCard({ icon: Icon, label, value, trend, accent = "brand" }) {
  const accentClasses = {
    brand: "bg-brand-50 text-brand-500",
    amber: "bg-amber-50 text-amber-500",
    green: "bg-green-50 text-green-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-soft">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${accentClasses[accent]}`}>
          <Icon className="text-lg" />
        </div>
        {trend && (
          <span className={`text-[11px] font-bold ${trend.startsWith("-") ? "text-red-500" : "text-green-600"}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-black text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 font-semibold mt-0.5">{label}</p>
    </div>
  );
}
