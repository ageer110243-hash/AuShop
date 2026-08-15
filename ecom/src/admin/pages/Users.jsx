import React, { useEffect, useState } from "react";
import { FaUserShield, FaUser, FaTrash, FaPlus, FaEnvelope, FaLock, FaPhone, FaUserTag } from "react-icons/fa";
import { getAdminAccounts, createAdminAccount, deleteAdminAccount } from "../adminStore";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const EMPTY_FORM = { name: "", email: "", password: "", phone: "", role: "customer" };

export default function Users() {
  const [accounts, setAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | admin | customer
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const loadAccounts = () => {
    setIsLoading(true);
    getAdminAccounts()
      .then(setAccounts)
      .catch((err) => showToast(err.message || "Could not load accounts", "error"))
      .finally(() => setIsLoading(false));
  };

  useEffect(loadAccounts, []);

  const adminCount = accounts.filter((a) => a.role === "admin").length;
  const userCount = accounts.filter((a) => a.role === "customer").length;
  const filtered = accounts.filter((a) => filter === "all" || a.role === filter);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      showToast("Name, email and password are required", "error");
      return;
    }
    if (form.password.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return;
    }
    setIsSaving(true);
    try {
      await createAdminAccount(form);
      showToast(
        form.role === "admin" ? "Admin account created" : "User account created",
        "success"
      );
      setForm(EMPTY_FORM);
      loadAccounts();
    } catch (err) {
      showToast(err.message || "Could not create account", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (account) => {
    if (account.id === currentUser?.id) {
      showToast("You can't delete your own account from here", "error");
      return;
    }
    if (!window.confirm(`Delete ${account.role === "admin" ? "admin" : "user"} "${account.name}"?`)) return;
    try {
      await deleteAdminAccount(account.id);
      showToast("Account deleted", "info");
      loadAccounts();
    } catch (err) {
      showToast(err.message || "Could not delete account", "error");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Users & Admins</h1>
        <p className="text-sm text-gray-500 mt-1">
          {adminCount} admin{adminCount === 1 ? "" : "s"} · {userCount} user{userCount === 1 ? "" : "s"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
        {/* Create account form */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-soft p-5 h-fit">
          <h2 className="text-sm font-black text-gray-900 mb-4 flex items-center gap-2">
            <FaPlus className="text-brand-500 text-xs" /> Create Account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Ayesha Khan"
                className="admin-input"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Email
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="admin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Password
              </label>
              <div className="relative">
                <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  className="admin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Phone (optional)
              </label>
              <div className="relative">
                <FaPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="03xx-xxxxxxx"
                  className="admin-input pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "customer" })}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all duration-200 ${
                    form.role === "customer"
                      ? "bg-brand-50 border-brand-500 text-brand-500"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  <FaUser className="text-xs" /> User
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: "admin" })}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold border transition-all duration-200 ${
                    form.role === "admin"
                      ? "bg-brand-50 border-brand-500 text-brand-500"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  <FaUserShield className="text-xs" /> Admin
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-bold text-sm py-3 rounded-pill shadow-soft transition-all duration-300 mt-2"
            >
              {isSaving ? "Creating..." : form.role === "admin" ? "Create Admin" : "Create User"}
            </button>
          </form>
        </div>

        {/* Accounts list */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-soft overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
            {[
              { key: "all", label: "All" },
              { key: "admin", label: "Admins" },
              { key: "customer", label: "Users" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-1.5 rounded-pill text-xs font-bold transition-all duration-200 ${
                  filter === tab.key ? "bg-brand-500 text-white" : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                  <th className="px-5 py-3">Account</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading && (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-400 text-sm py-10">Loading accounts...</td>
                  </tr>
                )}
                {!isLoading && filtered.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50/60 transition-colors duration-150">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                          a.role === "admin"
                            ? "bg-gradient-to-br from-brand-500 to-brand-700 text-white"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {a.name?.[0]?.toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{a.name}</p>
                          <p className="text-[11px] text-gray-400">{a.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill text-[11px] font-bold ${
                        a.role === "admin" ? "bg-brand-50 text-brand-500" : "bg-gray-100 text-gray-500"
                      }`}>
                        {a.role === "admin" ? <FaUserShield className="text-[10px]" /> : <FaUserTag className="text-[10px]" />}
                        {a.role === "admin" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{a.phone || "—"}</td>
                    <td className="px-5 py-3 text-gray-500">{new Date(a.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleDelete(a)}
                        title="Delete account"
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </td>
                  </tr>
                ))}
                {!isLoading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-400 text-sm py-10">No accounts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
