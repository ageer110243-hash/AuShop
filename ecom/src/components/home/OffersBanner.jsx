import React from "react";
import { FaArrowRight, FaBolt } from "react-icons/fa";
import Button from "../ui/Button";

export default function OffersBanner() {
  return (
    <section className="w-full px-[4%] py-10 md:py-14 box-border">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="relative overflow-hidden rounded-card bg-ink-900 p-9 md:p-11 min-h-[220px] flex flex-col justify-center">
          <div className="absolute -top-10 -right-10 w-52 h-52 bg-brand-500/30 rounded-full blur-3xl" />
          <span className="relative inline-flex items-center gap-2 text-[11px] font-bold text-amber-200 uppercase tracking-[0.2em] mb-4">
            <FaBolt className="text-accent-400" /> Limited Time
          </span>
          <h3 className="relative text-2xl md:text-3xl font-black text-white mb-2 leading-tight">
            Flat 30% Off <br className="hidden sm:block" />
            on Men's Collection
          </h3>
          <p className="relative text-gray-300 text-sm mb-6 max-w-xs">
            Fresh cuts, premium fabric — grab it before the sale ends.
          </p>
          <Button to="/shop?category=men" variant="primary" className="relative w-fit">
            Shop Men <FaArrowRight className="text-xs" />
          </Button>
        </div>

        <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-accent-400 to-accent-500 p-9 md:p-11 min-h-[220px] flex flex-col justify-center">
          <div className="absolute -bottom-10 -left-10 w-52 h-52 bg-white/20 rounded-full blur-3xl" />
          <span className="relative inline-flex items-center gap-2 text-[11px] font-bold text-ink-900/70 uppercase tracking-[0.2em] mb-4">
            <FaBolt className="text-ink-900" /> New Drop
          </span>
          <h3 className="relative text-2xl md:text-3xl font-black text-ink-900 mb-2 leading-tight">
            Women's Edit <br className="hidden sm:block" />
            Starting at $19.99
          </h3>
          <p className="relative text-ink-900/70 text-sm mb-6 max-w-xs">
            Effortless everyday pieces, curated for the season.
          </p>
          <Button to="/shop?category=women" variant="dark" className="relative w-fit">
            Shop Women <FaArrowRight className="text-xs" />
          </Button>
        </div>
      </div>
    </section>
  );
}
