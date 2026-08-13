import React, { useEffect, useState } from "react";
import { FaGem, FaTruck, FaLeaf, FaHeart } from "react-icons/fa";
import Button from "../components/ui/Button";
import { getPublicStats } from "../api/statsService";

const VALUES = [
  { icon: FaGem, title: "Premium Quality", desc: "Every piece is checked for fabric, fit, and finish before it ships." },
  { icon: FaTruck, title: "Fast Delivery", desc: "Reliable shipping with real-time order tracking, every time." },
  { icon: FaLeaf, title: "Responsible Sourcing", desc: "We partner with makers who care about ethical production." },
  { icon: FaHeart, title: "Customer First", desc: "Easy returns, honest sizing, and support that actually helps." },
];

// Shown briefly while the real numbers load, and as a safe fallback if the
// stats request fails — the rest of the page never depends on this.
const FALLBACK_STATS = [
  { n: "—", l: "Happy Customers" },
  { n: "—", l: "Products Curated" },
  { n: "—", l: "Average Rating" },
  { n: "—", l: "Orders Delivered" },
];

export default function AboutPage() {
  const [stats, setStats] = useState(FALLBACK_STATS);

  useEffect(() => {
    let cancelled = false;
    getPublicStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        // Keep the fallback dashes — the rest of the page is static and
        // shouldn't be blocked by a stats request failing.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-900 px-4 py-16 md:py-20">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 -left-10 w-80 h-80 bg-brand-500/30 rounded-full blur-3xl animate-blob" />
          <div className="absolute -bottom-20 -right-10 w-80 h-80 bg-accent-400/20 rounded-full blur-3xl animate-blob animation-delay-2000" />
        </div>
        <div className="relative max-w-3xl mx-auto text-center animate-slide-up">
          <span className="glass-dark inline-flex items-center gap-2 text-[11px] font-bold text-amber-200 uppercase tracking-[0.2em] px-4 py-2 rounded-pill mb-5">
            About AU.SHOP
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">
            Elevating Your Shopping Experience
          </h1>
          <p className="text-gray-300 text-sm md:text-base leading-relaxed max-w-xl mx-auto">
            We started AU.SHOP with one goal — bring premium-feeling fashion to everyone, without the
            premium markup. Every product is chosen, checked, and shipped with care.
          </p>
        </div>
      </section>

      {/* Stats — live numbers from the backend, grow on their own */}
      <section className="bg-white px-[4%] py-12 -mt-8 relative z-10">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.l}
              className="bg-white border border-gray-100 rounded-card p-6 text-center shadow-lift"
            >
              <p className="text-2xl md:text-3xl font-black text-brand-500">{s.n}</p>
              <p className="text-[11px] font-bold text-gray-500 mt-1 uppercase tracking-wide">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="bg-surface-50 px-[4%] py-14 md:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[11px] font-bold text-brand-500 uppercase tracking-[0.2em]">
              What We Stand For
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mt-2">Our Core Values</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white border border-gray-100 rounded-card p-7 shadow-soft hover:shadow-lift hover:-translate-y-1.5 transition-all duration-300 text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-brand-50 flex items-center justify-center">
                  <Icon className="text-brand-500 text-lg" />
                </div>
                <h3 className="font-black text-gray-900 text-sm mb-2">{title}</h3>
                <p className="text-gray-500 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-[4%] py-14 md:py-16">
        <div className="max-w-4xl mx-auto bg-ink-900 rounded-card p-10 md:p-14 text-center relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-brand-500/30 rounded-full blur-3xl" />
          <h2 className="relative text-2xl md:text-3xl font-black text-white mb-3">
            Ready to explore our collection?
          </h2>
          <p className="relative text-gray-300 text-sm mb-7 max-w-md mx-auto">
            New arrivals drop every week — find your next favorite piece today.
          </p>
          <Button to="/shop" variant="primary" className="relative">
            Explore Shop Now
          </Button>
        </div>
      </section>
    </div>
  );
}
