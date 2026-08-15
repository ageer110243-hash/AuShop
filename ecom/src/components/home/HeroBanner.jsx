import React, { useEffect, useState } from "react";
import { FaArrowRight, FaFire, FaStar, FaShieldAlt } from "react-icons/fa";
import Button from "../ui/Button";

// -----------------------------------------------------------------------
// Background slides: hand-drawn, brand-colored store illustrations,
// rendered as inline SVG (crisp at any size, zero network requests —
// they can never fail to load or show up blurry). The Hero cycles
// through them automatically every 2 seconds with a soft crossfade.
// -----------------------------------------------------------------------

function ShoppingBagsScene({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="bagsBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5c000b" />
          <stop offset="55%" stopColor="#80000f" />
          <stop offset="100%" stopColor="#a30014" />
        </linearGradient>
        <linearGradient id="bagFill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f3a83b" />
          <stop offset="100%" stopColor="#e8952a" />
        </linearGradient>
        <linearGradient id="bagFill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fdf1dc" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#bagsBg)" />
      {/* soft ambient circles */}
      <circle cx="220" cy="150" r="220" fill="#ffffff" opacity="0.05" />
      <circle cx="1420" cy="760" r="260" fill="#f3a83b" opacity="0.08" />
      <circle cx="1300" cy="140" r="120" fill="#ffffff" opacity="0.06" />

      {/* Bag 1 (left, amber) */}
      <g transform="translate(300,330)">
        <path d="M -20 40 Q -20 -60 60 -60 Q 140 -60 140 40" fill="none" stroke="#fdf1dc" strokeWidth="14" strokeLinecap="round" />
        <rect x="-90" y="30" width="300" height="330" rx="24" fill="url(#bagFill1)" />
        <rect x="-90" y="30" width="300" height="60" rx="18" fill="#ffffff" opacity="0.12" />
      </g>

      {/* Bag 2 (center-right, white/cream, taller) */}
      <g transform="translate(680,230)">
        <path d="M -10 50 Q -10 -70 70 -70 Q 150 -70 150 50" fill="none" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" />
        <rect x="-90" y="40" width="320" height="430" rx="26" fill="url(#bagFill2)" />
        <circle cx="70" cy="220" r="46" fill="#a30014" opacity="0.85" />
        <text x="70" y="234" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="40" fontWeight="900" fill="#ffffff">%</text>
      </g>

      {/* Bag 3 (right, small, amber outline) */}
      <g transform="translate(1120,400)">
        <path d="M -10 35 Q -10 -55 55 -55 Q 120 -55 120 35" fill="none" stroke="#f3a83b" strokeWidth="12" strokeLinecap="round" />
        <rect x="-70" y="26" width="240" height="260" rx="20" fill="#5c000b" opacity="0.55" stroke="#f3a83b" strokeWidth="4" />
      </g>

      {/* floating dots / sparkle accents */}
      <circle cx="500" cy="150" r="8" fill="#f3a83b" opacity="0.8" />
      <circle cx="960" cy="620" r="10" fill="#ffffff" opacity="0.5" />
      <circle cx="1250" cy="260" r="6" fill="#ffffff" opacity="0.6" />
      <circle cx="230" cy="620" r="7" fill="#f3a83b" opacity="0.6" />
    </svg>
  );
}

function ClothingRackScene({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="rackBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#111827" />
          <stop offset="55%" stopColor="#3d0a12" />
          <stop offset="100%" stopColor="#80000f" />
        </linearGradient>
        <linearGradient id="shirtA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8952a" />
          <stop offset="100%" stopColor="#f3a83b" />
        </linearGradient>
        <linearGradient id="shirtB" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fdf2f2" />
          <stop offset="100%" stopColor="#fbdfe0" />
        </linearGradient>
        <linearGradient id="shirtC" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a30014" />
          <stop offset="100%" stopColor="#5c000b" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#rackBg)" />
      <circle cx="1400" cy="180" r="230" fill="#f3a83b" opacity="0.06" />
      <circle cx="180" cy="740" r="200" fill="#ffffff" opacity="0.04" />

      {/* rail */}
      <rect x="180" y="230" width="1240" height="10" rx="5" fill="#f3a83b" opacity="0.9" />
      <rect x="160" y="200" width="14" height="70" rx="6" fill="#f3a83b" opacity="0.7" />
      <rect x="1426" y="200" width="14" height="70" rx="6" fill="#f3a83b" opacity="0.7" />

      {/* hanging garments */}
      {[
        { x: 320, fill: "url(#shirtA)" },
        { x: 560, fill: "url(#shirtB)" },
        { x: 800, fill: "url(#shirtC)" },
        { x: 1040, fill: "url(#shirtA)" },
        { x: 1280, fill: "url(#shirtB)" },
      ].map((g, i) => (
        <g key={i} transform={`translate(${g.x},240)`}>
          {/* hanger */}
          <path d="M 0 -10 L 0 10 M -34 40 Q 0 0 34 40" fill="none" stroke="#e5e7eb" strokeWidth="4" opacity="0.7" />
          {/* shirt body */}
          <path
            d="M -60 60 L -32 30 L -14 44 L 0 34 L 14 44 L 32 30 L 60 60 L 44 110 L 44 320 L -44 320 L -44 110 Z"
            fill={g.fill}
          />
        </g>
      ))}
    </svg>
  );
}

function GiftBoxScene({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="giftBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5c000b" />
          <stop offset="50%" stopColor="#a30014" />
          <stop offset="100%" stopColor="#e8952a" />
        </linearGradient>
        <linearGradient id="boxTop" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fdf1dc" />
          <stop offset="100%" stopColor="#f3a83b" />
        </linearGradient>
        <linearGradient id="boxFront" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fdf1dc" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#giftBg)" />
      <circle cx="240" cy="180" r="200" fill="#ffffff" opacity="0.05" />
      <circle cx="1360" cy="700" r="260" fill="#5c000b" opacity="0.15" />

      {/* confetti */}
      {[
        [180, 620], [1440, 190], [1250, 700], [420, 150], [980, 720], [1500, 470], [140, 400],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={i % 2 === 0 ? 7 : 5} fill="#ffffff" opacity="0.55" />
      ))}

      {/* gift box */}
      <g transform="translate(650,300)">
        <polygon points="150,0 300,60 150,120 0,60" fill="url(#boxTop)" />
        <polygon points="0,60 150,120 150,340 0,280" fill="url(#boxFront)" />
        <polygon points="150,120 300,60 300,280 150,340" fill="#fbdfe0" />
        {/* ribbon */}
        <polygon points="140,0 160,0 175,340 125,340" fill="#a30014" />
        <polygon points="0,55 300,55 300,72 0,72" fill="#a30014" opacity="0.9" />
        {/* bow */}
        <circle cx="150" cy="8" r="26" fill="#a30014" />
        <circle cx="120" cy="4" r="16" fill="#80000f" />
        <circle cx="180" cy="4" r="16" fill="#80000f" />
      </g>

      {/* sale badge */}
      <g transform="translate(1080,470)">
        <circle cx="0" cy="0" r="100" fill="#111827" opacity="0.85" />
        <circle cx="0" cy="0" r="86" fill="none" stroke="#f3a83b" strokeWidth="4" strokeDasharray="10 8" />
        <text x="0" y="-6" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="34" fontWeight="900" fill="#f3a83b">SALE</text>
        <text x="0" y="34" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="26" fontWeight="900" fill="#ffffff">40% OFF</text>
      </g>
    </svg>
  );
}

const SLIDES = [ShoppingBagsScene, ClothingRackScene, GiftBoxScene];
const SLIDE_DURATION = 2000; // ms — matches the "change every 2 seconds" request

export default function HeroBanner() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((i) => (i + 1) % SLIDES.length);
    }, SLIDE_DURATION);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative w-full overflow-hidden min-h-[520px] md:min-h-[600px] flex items-center">
      {/* Background: 3 store-themed illustrations, crossfading every 2s */}
      <div className="absolute inset-0">
        {SLIDES.map((Scene, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-in-out ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
          >
            <Scene className={`h-full w-full ${i === active ? "animate-ken-burns" : ""}`} />
          </div>
        ))}
      </div>

      {/* Dark gradient overlay so text stays readable over the illustrations */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/60" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

      {/* Slide indicator dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 flex items-center gap-2 z-20">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            aria-label={`Show slide ${i + 1}`}
            className={`h-1.5 rounded-pill transition-all duration-300 ${
              i === active ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/60"
            }`}
          />
        ))}
      </div>

      {/* Foreground content */}
      <div className="relative z-10 max-w-[1300px] mx-auto w-full px-4 sm:px-6 py-14 md:py-20">
        <div className="flex flex-col items-center md:items-start text-center md:text-left max-w-2xl mx-auto md:mx-0 animate-slide-up">
          <span className="inline-flex items-center gap-2 text-[11px] md:text-xs font-bold text-white uppercase tracking-[0.2em] px-4 py-2 rounded-pill mb-5 bg-white/10 border border-white/25 backdrop-blur-sm">
            <FaFire className="text-accent-400" /> New Season Arrivals
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-white leading-[1.08] mb-4 tracking-tight drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)]">
            Elevate Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-accent-400">
              Everyday
            </span>{" "}
            Style
          </h1>

          <p className="text-sm md:text-lg text-white/85 max-w-md mb-7 leading-relaxed">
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
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold text-white rounded-pill bg-white/10 border border-white/30 backdrop-blur-sm hover:bg-white/20 hover:border-white/50 transition-all duration-300"
            >
              Explore Collection
            </a>
          </div>

          <div className="flex items-center gap-3 text-white/80">
            <div className="flex text-accent-400 text-sm">
              {Array.from({ length: 5 }).map((_, i) => (
                <FaStar key={i} />
              ))}
            </div>
            <span className="text-xs font-semibold">4.9/5 from 2,000+ happy customers</span>
          </div>
        </div>

        {/* Floating discount card */}
        <div className="hidden md:flex absolute top-6 right-6 lg:right-10 items-center gap-3 px-4 py-3 rounded-2xl shadow-lift animate-float-slow z-20 bg-white/95 backdrop-blur-sm border border-white/40">
          <div className="w-9 h-9 rounded-full bg-accent-400 flex items-center justify-center text-white font-black text-xs shrink-0">
            %
          </div>
          <div className="text-left">
            <p className="text-gray-900 text-sm font-black leading-none whitespace-nowrap">Up to 40% Off</p>
            <p className="text-gray-400 text-[10px] font-semibold mt-1 whitespace-nowrap">On select styles</p>
          </div>
        </div>

        {/* Floating trust/reviews card */}
        <div className="hidden md:flex absolute bottom-8 right-6 lg:right-16 items-center gap-3 px-4 py-3 rounded-2xl shadow-lift animate-float z-20 bg-white/95 backdrop-blur-sm border border-white/40">
          <div className="w-9 h-9 rounded-full bg-brand-50 flex items-center justify-center shrink-0">
            <FaShieldAlt className="text-brand-500 text-sm" />
          </div>
          <div className="text-left">
            <p className="text-gray-900 text-sm font-black leading-none whitespace-nowrap">Secure Checkout</p>
            <p className="text-gray-400 text-[10px] font-semibold mt-1 whitespace-nowrap">100% buyer protection</p>
          </div>
        </div>
      </div>
    </section>
  );
}
