import React from "react";
import { FaArrowRight, FaFire, FaStar, FaShieldAlt } from "react-icons/fa";
import heroImage from "../../assets/hero.png";
import Button from "../ui/Button";

export default function HeroBanner() {
  return (
    <section className="relative w-full overflow-hidden bg-white px-2 sm:px-6 py-8 md:py-14">
      {/* Soft pastel background blobs — same brand colors, light-theme strength
          so the Hero blends into the white Navbar/sections around it instead
          of sitting as a disconnected dark block. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -left-16 w-96 h-96 bg-brand-100 rounded-full blur-3xl opacity-70 animate-blob" />
        <div className="absolute -bottom-28 -right-10 w-[26rem] h-[26rem] bg-accent-100 rounded-full blur-3xl opacity-70 animate-blob animation-delay-2000" />
        <div className="absolute top-1/4 right-1/3 w-72 h-72 bg-brand-50 rounded-full blur-3xl opacity-60 animate-blob animation-delay-4000" />
      </div>

      <div className="relative max-w-[1300px] mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-8 min-h-0 md:min-h-[400px]">
        {/* Left: text content */}
        <div className="flex-1 w-full md:w-1/2 flex flex-col items-center md:items-start text-center md:text-left animate-slide-up">
          <span className="inline-flex items-center gap-2 text-[11px] md:text-xs font-bold text-brand-500 uppercase tracking-[0.2em] px-4 py-2 rounded-pill mb-5 bg-brand-50 border border-brand-100">
            <FaFire className="text-accent-500" /> New Season Arrivals
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 leading-[1.08] mb-4 tracking-tight">
            Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-accent-500">Everyday</span> Style
          </h1>

          <p className="text-sm md:text-base text-gray-500 max-w-md mb-7 leading-relaxed">
            Discover a curated collection of premium fashion — handpicked pieces, unbeatable quality, delivered to your door.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-7">
            <Button
              variant="primary"
              className="px-8 py-3.5 text-sm shadow-lift hover:-translate-y-0.5"
              to="/shop"
            >
              Shop Now <FaArrowRight className="text-xs" />
            </Button>
            <a
              href="#categories"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold text-gray-800 rounded-pill bg-white border border-gray-200 hover:border-brand-500 hover:text-brand-500 shadow-soft transition-all duration-300"
            >
              Explore Collection
            </a>
          </div>

          <div className="flex items-center gap-3 text-gray-500">
            <div className="flex text-accent-500 text-sm">
              {Array.from({ length: 5 }).map((_, i) => (
                <FaStar key={i} />
              ))}
            </div>
            <span className="text-xs font-semibold">4.9/5 from 2,000+ happy customers</span>
          </div>
        </div>

        {/* Right: hero image inside a premium light-glass frame, with floating cards */}
        <div className="flex-1 w-full md:w-1/2 relative min-h-[320px] sm:min-h-[400px] md:min-h-[420px] flex items-center justify-center">
          <div className="absolute w-[90%] h-[90%] bg-gradient-to-br from-brand-100 to-accent-100 rounded-full blur-3xl opacity-80" />

          {/* Glass frame around the hero image */}
          <div className="glass-light relative z-10 w-[90%] sm:w-[75%] md:w-[80%] aspect-square rounded-[2rem] p-4 sm:p-6 shadow-lift animate-float flex items-center justify-center overflow-hidden border border-white">
            <img
              src={heroImage}
              alt="Featured collection"
              className="relative z-10 h-full w-full object-contain drop-shadow-2xl"
              onError={(e) => {
                e.target.style.display = "none";
                const parent = e.target.parentElement;
                const placeholder = document.createElement("div");
                placeholder.innerText = "AU.SHOP";
                placeholder.className =
                  "relative z-10 flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 text-white font-black text-2xl h-full w-full rounded-2xl";
                parent.appendChild(placeholder);
              }}
            />
          </div>

          {/* Floating discount card */}
          <div className="absolute top-0 left-0 sm:top-2 sm:left-2 md:-left-2 flex items-center gap-2 sm:gap-3 px-2.5 py-2 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl shadow-lift animate-float-slow z-20 bg-white border border-gray-100">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-accent-400 flex items-center justify-center text-white font-black text-[10px] sm:text-xs shrink-0">
              %
            </div>
            <div className="text-left">
              <p className="text-gray-900 text-[11px] sm:text-sm font-black leading-none whitespace-nowrap">Up to 40% Off</p>
              <p className="text-gray-400 text-[9px] sm:text-[10px] font-semibold mt-1 whitespace-nowrap">On select styles</p>
            </div>
          </div>

          {/* Floating trust/reviews card */}
          <div className="absolute bottom-0 right-0 sm:bottom-2 sm:right-2 md:-right-2 flex items-center gap-2 sm:gap-3 px-2.5 py-2 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl shadow-lift animate-float z-20 bg-white border border-gray-100">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
              <FaShieldAlt className="text-brand-500 text-xs sm:text-sm" />
            </div>
            <div className="text-left">
              <p className="text-gray-900 text-[11px] sm:text-sm font-black leading-none whitespace-nowrap">Secure Checkout</p>
              <p className="text-gray-400 text-[9px] sm:text-[10px] font-semibold mt-1 whitespace-nowrap">100% buyer protection</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
