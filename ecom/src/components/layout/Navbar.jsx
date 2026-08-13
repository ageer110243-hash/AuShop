import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FaSearch, FaShoppingCart, FaUser, FaBars, FaTimes, FaHeart, FaBoxOpen, FaSignOutAlt, FaChevronDown } from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import SearchSuggestions from "./SearchSuggestions";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Contact Us", to: "/contact" },
  { label: "About Us", to: "/about" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showMobileSuggestions, setShowMobileSuggestions] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { totalQuantity } = useCart();
  const { wishlistItems } = useWishlist();
  const { user, openLogin, logout: authLogout } = useAuth();

  const logout = () => {
    setIsProfileOpen(false);
    authLogout();
  };
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const navRef = useRef(null);
  const profileRef = useRef(null);
  const desktopSuggestionsRef = useRef(null);
  const mobileSuggestionsRef = useRef(null);

  // Close the profile dropdown on outside click.
  useEffect(() => {
    if (!isProfileOpen) return undefined;

    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen]);

  // Close the dropdown automatically on navigation.
  useEffect(() => {
    setIsProfileOpen(false);
  }, [pathname]);

  // The navbar is `fixed`, so it's taken out of document flow — without
  // this, page content slides underneath it and gets hidden/overlapped.
  // We measure the navbar's real rendered height (which changes between
  // mobile/desktop and when the mobile menu opens) and expose it as a
  // CSS variable so the page layout can reserve exactly that much space.
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const setHeight = () => {
      document.documentElement.style.setProperty("--navbar-h", `${el.offsetHeight}px`);
    };

    setHeight();

    const observer = new ResizeObserver(setHeight);
    observer.observe(el);
    window.addEventListener("resize", setHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", setHeight);
    };
  }, [isMenuOpen]);

  // Keep the search box in sync with the URL when already on /shop?search=...
  const [query, setQuery] = useState(pathname === "/shop" ? searchParams.get("search") || "" : "");

  const runSearch = (event) => {
    event?.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop");
    setIsMenuOpen(false);
    setShowSuggestions(false);
    setShowMobileSuggestions(false);
  };

  const clearQuery = () => setQuery("");

  return (
    <nav ref={navRef} className="bg-white w-full fixed top-0 z-50 shadow-soft border-b border-gray-100">
      <div className="container mx-auto px-4 md:px-12 lg:px-20 py-4 flex justify-between items-center gap-6">
        <Link to="/" className="text-2xl font-black tracking-tighter text-gray-900 shrink-0 hover:opacity-80 transition-opacity">
          AU<span className="text-brand-500">.</span>SHOP
        </Link>

        <div className="relative flex-1 max-w-xl mx-2 sm:mx-4 hidden sm:block">
          <form onSubmit={runSearch} className="relative w-full">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => desktopSuggestionsRef.current?.handleKeyDown(e)}
              placeholder="Search products, brands and categories..."
              className="w-full border border-gray-200 bg-gray-50/50 rounded-pill py-2.5 pl-5 pr-20 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100 transition-all duration-200"
            />
            {query && (
              <button
                type="button"
                onClick={clearQuery}
                className="absolute top-1/2 -translate-y-1/2 right-11 p-1 text-gray-400 hover:text-brand-500 transition-colors duration-200"
                aria-label="Clear search"
              >
                <FaTimes className="text-xs" />
              </button>
            )}
            <button type="submit" className="absolute top-1/2 -translate-y-1/2 right-4 p-1 group" aria-label="Search">
              <FaSearch className="text-gray-400 group-hover:text-brand-500 transition-colors duration-200" />
            </button>
          </form>

          {showSuggestions && (
            <SearchSuggestions ref={desktopSuggestionsRef} query={query} onClose={() => setShowSuggestions(false)} onSubmit={runSearch} />
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <IconLink to="/wishlist" label="Wishlist" count={wishlistItems.length} badgeClass="bg-brand-500 text-white">
            <FaHeart className="text-lg" />
          </IconLink>

          <IconLink to="/cart" label="Cart" count={totalQuantity} badgeClass="bg-accent-400 text-black">
            <FaShoppingCart className="text-lg" />
          </IconLink>

          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen((open) => !open)}
                className="hidden md:flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-gray-700 hover:text-brand-500 border border-gray-200 hover:border-brand-100 pl-2 pr-3 py-2 rounded-pill transition-all duration-200 bg-white"
                aria-haspopup="true"
                aria-expanded={isProfileOpen}
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                  {user.name?.[0]?.toUpperCase() || <FaUser className="text-[9px]" />}
                </span>
                {user.name}
                <FaChevronDown className={`text-[9px] text-gray-400 transition-transform duration-200 ${isProfileOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Mobile trigger — same dropdown, icon only */}
              <button
                className="block md:hidden p-2.5 text-gray-700 hover:text-brand-500 bg-gray-50 rounded-full transition-all duration-200"
                onClick={() => setIsProfileOpen((open) => !open)}
                aria-label="Account"
                aria-haspopup="true"
                aria-expanded={isProfileOpen}
              >
                <FaUser className="text-base" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-full mt-3 w-72 bg-white rounded-2xl shadow-lift border border-gray-100 overflow-hidden z-50 animate-modal-in">
                  {/* Pointer caret, aligned toward the trigger */}
                  <div className="absolute -top-1.5 right-5 w-3 h-3 bg-white border-t border-l border-gray-100 rotate-45" />

                  <div className="relative bg-gradient-to-br from-brand-50 to-surface-50 px-5 pt-5 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-base font-black shrink-0 shadow-soft ring-2 ring-white">
                        {user.name?.[0]?.toUpperCase() || <FaUser className="text-sm" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-black text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    {user.role === "admin" && (
                      <span className="inline-block mt-2.5 text-[10px] font-black text-brand-600 bg-white/80 border border-brand-100 px-2.5 py-1 rounded-pill uppercase tracking-wide">
                        Admin
                      </span>
                    )}
                  </div>

                  <div className="py-2">
                    <Link
                      to="/account/orders"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-brand-50/60 hover:text-brand-600 transition-colors duration-200 group"
                    >
                      <span className="w-8 h-8 rounded-full bg-gray-50 group-hover:bg-white flex items-center justify-center shrink-0 transition-colors duration-200">
                        <FaBoxOpen className="text-xs text-brand-500" />
                      </span>
                      My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-brand-50/60 hover:text-brand-600 transition-colors duration-200 group"
                    >
                      <span className="w-8 h-8 rounded-full bg-gray-50 group-hover:bg-white flex items-center justify-center shrink-0 transition-colors duration-200">
                        <FaHeart className="text-xs text-brand-500" />
                      </span>
                      My Wishlist
                    </Link>
                  </div>

                  <div className="py-2 border-t border-gray-100">
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors duration-200 group"
                    >
                      <span className="w-8 h-8 rounded-full bg-red-50 group-hover:bg-white flex items-center justify-center shrink-0 transition-colors duration-200">
                        <FaSignOutAlt className="text-xs" />
                      </span>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={openLogin}
                className="hidden md:block text-xs uppercase tracking-wider font-semibold text-gray-700 hover:text-brand-500 border border-gray-200 hover:border-brand-100 px-4 py-2 rounded-pill transition-all duration-200 bg-white"
              >
                Login | Register
              </button>

              <button
                className="block md:hidden p-2.5 text-gray-700 hover:text-brand-500 bg-gray-50 rounded-full transition-all duration-200"
                onClick={openLogin}
                aria-label="Account"
              >
                <FaUser className="text-base" />
              </button>
            </>
          )}

          <button
            className="block md:hidden p-2.5 text-gray-700 hover:text-brand-500 bg-gray-50 rounded-full transition-all duration-200"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      <div className="relative px-4 pb-4 block sm:hidden">
        <form onSubmit={runSearch} className="relative w-full">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowMobileSuggestions(true);
            }}
            onFocus={() => setShowMobileSuggestions(true)}
            onKeyDown={(e) => mobileSuggestionsRef.current?.handleKeyDown(e)}
            placeholder="Search products..."
            className="w-full border border-gray-200 bg-gray-50 rounded-lg py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-brand-500 focus:bg-white"
          />
          <button type="submit" className="absolute top-1/2 -translate-y-1/2 right-3" aria-label="Search">
            <FaSearch className="text-gray-400" />
          </button>
        </form>

        {showMobileSuggestions && (
          <SearchSuggestions ref={mobileSuggestionsRef} query={query} onClose={() => setShowMobileSuggestions(false)} onSubmit={runSearch} />
        )}
      </div>

      <div
        className={`${
          isMenuOpen ? "max-h-64 opacity-100 border-t" : "max-h-0 md:max-h-12 opacity-0 md:opacity-100"
        } md:flex overflow-hidden md:overflow-visible bg-gray-50 border-gray-100 transition-all duration-300 ease-in-out`}
      >
        <div className="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-8 py-3 md:py-0 text-sm font-semibold w-full max-w-[1200px] mx-auto px-4">
          {NAV_LINKS.map((link) => {
            const isActive = link.to === "/" ? pathname === "/" : pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative w-full md:w-auto text-center py-2 md:py-3 transition-colors duration-200 ${
                  isActive ? "text-brand-500" : "text-gray-600 hover:text-brand-500"
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
                <span
                  className={`hidden md:block absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-[2px] bg-brand-500 rounded-full transition-all duration-300 ${
                    isActive ? "w-full opacity-100" : "w-0 opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

function IconLink({ to, label, count, badgeClass, children }) {
  return (
    <Link
      to={to}
      className="relative p-2.5 text-gray-700 hover:text-brand-500 bg-gray-50 hover:bg-brand-50 rounded-full transition-all duration-200"
      aria-label={label}
    >
      {children}
      {count > 0 && (
        <span className={`absolute -top-1 -right-1 ${badgeClass} text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center shadow-sm`}>
          {count}
        </span>
      )}
    </Link>
  );
}
