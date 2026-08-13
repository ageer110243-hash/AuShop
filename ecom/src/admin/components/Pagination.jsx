import React from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-1 py-4">
      <p className="text-xs text-gray-500 font-semibold">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="p-2 rounded-lg border border-gray-200 text-gray-500 disabled:opacity-40 hover:border-brand-500 hover:text-brand-500 transition-colors duration-200"
        >
          <FaChevronLeft className="text-xs" />
        </button>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            onClick={() => onChange(i + 1)}
            className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors duration-200 ${
              page === i + 1 ? "bg-brand-500 text-white" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="p-2 rounded-lg border border-gray-200 text-gray-500 disabled:opacity-40 hover:border-brand-500 hover:text-brand-500 transition-colors duration-200"
        >
          <FaChevronRight className="text-xs" />
        </button>
      </div>
    </div>
  );
}
