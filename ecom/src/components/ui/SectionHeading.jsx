import React from "react";

export default function SectionHeading({ title, subtitle, align = "center" }) {
  const alignmentClass = align === "left" ? "text-left" : "text-center mx-auto";

  return (
    <div className={`mb-12 max-w-xl ${alignmentClass}`}>
      <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
        {title}
      </h2>
      <div
        className={`w-14 h-1.5 bg-brand-500 rounded-full mt-4 ${
          align === "left" ? "" : "mx-auto"
        }`}
      />
      {subtitle && <p className="text-gray-500 text-sm mt-4 leading-relaxed">{subtitle}</p>}
    </div>
  );
}
