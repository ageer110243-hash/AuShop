import React, { useEffect, useState } from "react";
import { FaStar, FaQuoteRight } from "react-icons/fa";
import { getTestimonials } from "../../services/reviewService";

// "Ali Khan" -> "Ali K." — same privacy-friendly display the old hardcoded
// testimonials used, now applied to real customer names.
function formatName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getTestimonials()
      .then((data) => {
        if (!cancelled) setTestimonials(data);
      })
      .catch(() => {
        // No reviews yet, or the request failed — section just stays hidden.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Real reviews only — nothing to show yet (new store, no reviews), so
  // don't render an empty section.
  if (testimonials.length === 0) return null;

  return (
    <section className="w-full bg-surface-50 px-[4%] py-14 md:py-20 box-border">
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-12">
          <span className="text-[11px] font-bold text-brand-500 uppercase tracking-[0.2em]">
            Testimonials
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-gray-900 mt-2">
            Loved by shoppers everywhere
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.slice(0, 3).map((t) => (
            <div
              key={t.id}
              className="relative bg-white border border-gray-100 rounded-card p-7 shadow-soft hover:shadow-lift hover:-translate-y-1 transition-all duration-300"
            >
              <FaQuoteRight className="text-brand-50 text-4xl absolute top-6 right-6" />
              <div className="flex text-accent-400 text-sm mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <FaStar key={i} className={i < t.rating ? "" : "text-gray-200"} />
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 relative z-10">"{t.comment}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-sm font-black shrink-0">
                  {t.user_name[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm leading-none">{formatName(t.user_name)}</p>
                  <p className="text-gray-400 text-xs mt-1">Verified Customer</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
