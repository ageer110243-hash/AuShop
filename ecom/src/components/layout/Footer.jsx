import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaPinterestP,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaLock,
  FaShippingFast,
  FaUndoAlt,
} from "react-icons/fa";

// Every link below points at a real route in this app — a professional
// footer should never link to a page that doesn't exist.
const QUICK_LINKS = [
  { label: "Shop All Collections", to: "/shop" },
  { label: "About Us", to: "/about" },
  { label: "Contact Us", to: "/contact" },
  { label: "My Wishlist", to: "/wishlist" },
];

const SUPPORT_LINKS = [
  { label: "Track Your Order", to: "/account/orders" },
  { label: "Shopping Cart", to: "/cart" },
  { label: "Contact Support", to: "/contact" },
];

const SOCIAL_LINKS = [
  { icon: FaFacebookF, label: "Facebook", hoverClass: "hover:bg-brand-500" },
  { icon: FaInstagram, label: "Instagram", hoverClass: "hover:bg-gradient-to-tr hover:from-amber-500 hover:to-pink-600" },
  { icon: FaTwitter, label: "Twitter", hoverClass: "hover:bg-sky-500" },
  { icon: FaPinterestP, label: "Pinterest", hoverClass: "hover:bg-red-600" },
];

// Matches what checkout actually supports (Stripe card payments + COD) —
// showing methods that aren't wired up is exactly the kind of thing that
// makes a storefront feel unfinished.
const PAYMENT_METHODS = ["Visa", "Mastercard", "Stripe", "Cash on Delivery"];

const TRUST_BADGES = [
  { icon: FaLock, label: "Secure Checkout" },
  { icon: FaShippingFast, label: "Fast Delivery" },
  { icon: FaUndoAlt, label: "Easy Returns" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (email.trim() === "") return;

    setIsSubscribed(true);
    setEmail("");
    setTimeout(() => setIsSubscribed(false), 4000);
  };

  return (
    <footer className="bg-gray-950 text-gray-400 border-t border-gray-900">
      {/* Newsletter */}
      <div className="border-b border-gray-900 py-8 px-[6%]">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-md text-center lg:text-left">
            <h3 className="text-xl font-black text-white uppercase tracking-wider mb-2">
              Subscribe to our newsletter
            </h3>
            <p className="text-sm text-gray-400">
              Get the latest updates on new collections, exclusive sales, and fast-track deals.
            </p>
          </div>

          <div className="w-full max-w-md">
            <form onSubmit={handleSubscribe} className="relative flex items-center">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                className="w-full bg-gray-900 border border-gray-800 text-white text-sm rounded-pill pl-6 pr-14 py-3.5 placeholder-gray-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 transition-all duration-300"
                required
              />
              <button
                type="submit"
                className="absolute right-2 p-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-full transition-all duration-300 shadow-md hover:scale-105"
                title="Subscribe"
              >
                <FaPaperPlane className="text-xs" />
              </button>
            </form>
            {isSubscribed && (
              <p className="text-xs text-emerald-500 font-bold mt-2 text-center lg:text-left">
                Thank you! You've subscribed to our newsletter. 🎉
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="border-b border-gray-900 py-4 px-[6%]">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {TRUST_BADGES.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2.5 text-xs font-bold text-gray-400">
              <Icon className="text-brand-500 text-sm" />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Main columns */}
      <div className="py-10 px-[6%]">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex flex-col gap-4">
            <div className="text-2xl font-black tracking-tighter text-white">
              AU<span className="text-brand-500">.</span>SHOP
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Experience premium e-shopping with a curated collection handpicked from the best brands.
            </p>
            <div className="flex items-center gap-3 mt-2">
              {SOCIAL_LINKS.map(({ icon: Icon, label, hoverClass }) => (
                <a
                  key={label}
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center text-gray-400 hover:text-white ${hoverClass} transition-all duration-300 border border-gray-800`}
                  aria-label={label}
                >
                  <Icon className="text-xs" />
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Quick Links">
            <ul className="flex flex-col gap-2.5 text-xs">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-brand-500 transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn title="Customer Support">
            <ul className="flex flex-col gap-2.5 text-xs">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="hover:text-brand-500 transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn title="Get in Touch">
            <ul className="flex flex-col gap-3 text-xs">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-brand-500 text-sm mt-0.5 shrink-0" />
                <span className="leading-relaxed">Main Boulevard, Commercial Area, Hala, Sindh, Pakistan</span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhoneAlt className="text-brand-500 text-sm shrink-0" />
                <a href="tel:+923001234567" className="hover:text-brand-500 transition-colors duration-200">
                  +92 300 1234567
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="text-brand-500 text-sm shrink-0" />
                <a href="mailto:ageer110243@gmail.com" className="hover:text-brand-500 transition-colors duration-200">
                  ageer110243@gmail.com
                </a>
              </li>
            </ul>
          </FooterColumn>
        </div>
      </div>

      {/* Payment methods */}
      <div className="border-t border-gray-900 py-4 px-[6%]">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">We Accept</span>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="whitespace-nowrap px-3 sm:px-3.5 py-2 bg-gray-900 border border-gray-800 rounded-lg text-[10px] font-bold text-gray-400"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-black py-5 px-[6%] text-center sm:text-left border-t border-gray-900">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <div>
            © {new Date().getFullYear()} <span className="font-bold text-gray-400">AU.SHOP</span>. All rights reserved.
          </div>
          <div className="flex items-center gap-2 text-[11px] text-gray-500">
            <FaLock className="text-[10px]" /> Payments secured by Stripe
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }) {
  return (
    <div>
      <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">{title}</h4>
      {children}
    </div>
  );
}
