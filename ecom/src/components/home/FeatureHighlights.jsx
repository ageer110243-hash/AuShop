import React from "react";
import { FaTruck, FaHeadset, FaUndoAlt, FaLock, FaTag } from "react-icons/fa";

const FEATURES = [
  { icon: FaTruck, title: "Free Shipping", description: "Get your orders delivered with no extra cost" },
  { icon: FaHeadset, title: "Support 24/7", description: "We are here to assist you anytime" },
  { icon: FaUndoAlt, title: "100% Money Back", description: "Full refund if you are not satisfied" },
  { icon: FaLock, title: "Payment Secure", description: "Your payment information is safe with us" },
  { icon: FaTag, title: "Best Prices", description: "Enjoy great value on every product" },
];

export default function FeatureHighlights() {
  return (
    <section className="w-full bg-surface-50 px-[4%] py-10 box-border">
      <div className="w-full max-w-[1400px] mx-auto grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="group flex flex-col items-center justify-center text-center p-6 border border-gray-200/60 rounded-card bg-white shadow-soft hover:shadow-lift hover:border-brand-100 hover:-translate-y-1.5 transition-all duration-300 min-h-[175px]"
          >
            <div className="mb-4 flex items-center justify-center h-12 w-12 bg-brand-50 group-hover:bg-brand-500 rounded-xl transition-all duration-300">
              <Icon className="text-brand-500 group-hover:text-white text-xl transition-colors duration-300" />
            </div>
            <h3 className="text-slate-800 font-bold text-sm tracking-wide mb-1">{title}</h3>
            <p className="text-slate-400 text-[11px] leading-relaxed max-w-[170px]">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
