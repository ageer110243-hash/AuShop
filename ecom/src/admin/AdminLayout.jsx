import React, { useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  FaTachometerAlt, FaBoxOpen, FaThLarge, FaClipboardList, FaUsers,
  FaChartLine, FaCog, FaBars, FaTimes, FaExternalLinkAlt, FaLock, FaStar,
  FaEnvelope, FaUserShield,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: FaTachometerAlt, end: true },
  { to: "/admin/users", label: "Users & Admins", icon: FaUserShield },
  { to: "/admin/products", label: "Products", icon: FaBoxOpen },
  { to: "/admin/categories", label: "Categories", icon: FaThLarge },
  { to: "/admin/orders", label: "Orders", icon: FaClipboardList },
  { to: "/admin/customers", label: "Customers", icon: FaUsers },
  { to: "/admin/reviews", label: "Reviews", icon: FaStar },
  { to: "/admin/messages", label: "Messages", icon: FaEnvelope },
  { to: "/admin/analytics", label: "Analytics", icon: FaChartLine },
  { to: "/admin/settings", label: "Settings", icon: FaCog },
];

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isLoggedIn, isLoading, openLogin, user } = useAuth();

  // Still checking localStorage for a saved session (happens once, briefly,
  // on page refresh) — wait rather than flashing the login screen.
  if (isLoading) {
    return (
      <div className="min-h-screen bg-ink-900 flex items-center justify-center">
        <p className="text-gray-400 text-sm font-semibold">Loading...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-ink-900 flex items-center justify-center px-4 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-16 w-96 h-96 bg-brand-500/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-28 -right-10 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl" />
        </div>

        <div className="relative glass-dark rounded-3xl p-10 max-w-sm w-full text-center">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-brand-500 flex items-center justify-center">
            <FaLock className="text-white text-xl" />
          </div>
          <h1 className="text-xl font-black text-white mb-2">Admin Access Required</h1>
          <p className="text-sm text-gray-300 mb-7 leading-relaxed">
            Please log in with an admin account to open the AU.SHOP admin panel.
          </p>
          <button
            onClick={openLogin}
            className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-pill py-3 text-sm shadow-lift transition-all duration-300 mb-3"
          >
            Login to Continue
          </button>
          <Link to="/" className="block text-xs font-bold text-gray-400 hover:text-white transition-colors duration-200">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  // Logged in, but not an admin — a regular customer account can't see this.
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-ink-900 flex items-center justify-center px-4 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-16 w-96 h-96 bg-red-500/20 rounded-full blur-3xl" />
        </div>
        <div className="relative glass-dark rounded-3xl p-10 max-w-sm w-full text-center">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-red-500/90 flex items-center justify-center">
            <FaLock className="text-white text-xl" />
          </div>
          <h1 className="text-xl font-black text-white mb-2">Access Denied</h1>
          <p className="text-sm text-gray-300 mb-7 leading-relaxed">
            Your account ({user?.email}) doesn't have admin access. This area is for store admins only.
          </p>
          <Link
            to="/"
            className="block w-full bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-pill py-3 text-sm shadow-lift transition-all duration-300"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50 flex">
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar — always fixed to the viewport (not sticky), so it stays
          pinned in place no matter how tall the page content is. The main
          content column below gets a matching md:ml-64 to make room for it. */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-ink-900 flex flex-col z-50 transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <Link to="/admin" className="text-xl font-black text-white tracking-tight">
            AU<span className="text-brand-500">.</span>SHOP
            <span className="block text-[10px] font-bold text-amber-200 tracking-[0.2em] mt-0.5">ADMIN PANEL</span>
          </Link>
          <button className="md:hidden text-white" onClick={() => setIsSidebarOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setIsSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive ? "bg-brand-500 text-white shadow-lift" : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <item.icon className="text-sm shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-1">
          <div className="flex items-center gap-3 px-4 py-2 mb-1">
            <span className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-xs font-black shrink-0">
              {user?.name?.[0]?.toUpperCase() || "A"}
            </span>
            <span className="text-xs font-bold text-white truncate">{user?.name || "Admin"}</span>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200"
          >
            <FaExternalLinkAlt className="text-[10px]" /> Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main content — md:ml-64 makes room for the now-fixed sidebar */}
      <div className="flex-1 min-w-0 md:ml-64">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-5 md:px-8 py-4 flex items-center justify-between">
          <button className="md:hidden text-gray-700" onClick={() => setIsSidebarOpen(true)}>
            <FaBars />
          </button>
          <div className="hidden md:block" />
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-xs font-black">
            {user?.name?.[0]?.toUpperCase() || "A"}
          </div>
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
