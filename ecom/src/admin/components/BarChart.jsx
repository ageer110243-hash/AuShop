import React from "react";

export default function BarChart({ data, valueKey = "value", labelKey = "month" }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1);

  return (
    <div className="flex items-end justify-between gap-3 h-52 px-2">
      {data.map((d) => {
        const heightPct = Math.max(6, Math.round((d[valueKey] / max) * 100));
        return (
          <div key={d[labelKey]} className="flex-1 flex flex-col items-center gap-2 group">
            <span className="text-[10px] font-bold text-gray-400 group-hover:text-brand-500 transition-colors duration-200">
              ${(d[valueKey] / 1000).toFixed(1)}k
            </span>
            <div className="w-full flex items-end h-40">
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-brand-500 to-brand-600 group-hover:from-accent-400 group-hover:to-accent-500 transition-all duration-300"
                style={{ height: `${heightPct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-gray-600">{d[labelKey]}</span>
          </div>
        );
      })}
    </div>
  );
}
