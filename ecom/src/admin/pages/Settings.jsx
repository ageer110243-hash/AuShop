import React, { useEffect, useState } from "react";
import { FaStore, FaUser, FaBell, FaPalette } from "react-icons/fa";
import { getAdminSettings, saveAdminSettings } from "../adminStore";
import { useToast } from "../../context/ToastContext";

const TABS = [
  { key: "store", label: "Store", icon: FaStore },
  { key: "profile", label: "Profile", icon: FaUser },
  { key: "notifications", label: "Notifications", icon: FaBell },
  { key: "theme", label: "Theme", icon: FaPalette },
];

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("store");
  const { showToast } = useToast();

  useEffect(() => {
    getAdminSettings()
      .then(setSettings)
      .catch((err) => showToast(err.message || "Could not load settings", "error"))
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (section, values) => {
    try {
      const updated = await saveAdminSettings(section, values);
      setSettings(updated);
      showToast("Settings saved", "success");
    } catch (err) {
      showToast(err.message || "Could not save settings", "error");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your store preferences</p>
      </div>

      {isLoading || !settings ? (
        <p className="text-sm text-gray-400 py-10 text-center">Loading settings...</p>
      ) : (
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex md:flex-col gap-1 overflow-x-auto md:w-56 shrink-0">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab.key ? "bg-brand-500 text-white shadow-soft" : "text-gray-600 hover:bg-white"
                }`}
              >
                <tab.icon className="text-sm" /> {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 bg-white border border-gray-100 rounded-2xl p-6 shadow-soft">
            {activeTab === "store" && <StoreForm values={settings.store} onSave={(v) => handleSave("store", v)} />}
            {activeTab === "profile" && <ProfileForm values={settings.profile} onSave={(v) => handleSave("profile", v)} />}
            {activeTab === "notifications" && <NotificationsForm values={settings.notifications} onSave={(v) => handleSave("notifications", v)} />}
            {activeTab === "theme" && <ThemeForm values={settings.theme} onSave={(v) => handleSave("theme", v)} />}
          </div>
        </div>
      )}
    </div>
  );
}

function SaveButton() {
  return (
    <button
      type="submit"
      className="bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-pill px-6 py-2.5 text-sm shadow-soft transition-all duration-300 mt-2"
    >
      Save Changes
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-gray-600">{label}</span>
      {children}
    </label>
  );
}

function StoreForm({ values, onSave }) {
  const [form, setForm] = useState(values);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="flex flex-col gap-4 max-w-md">
      <h2 className="font-black text-gray-900 mb-1">Store Settings</h2>
      <Field label="Store Name">
        <input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </Field>
      <Field label="Support Email">
        <input type="email" className="admin-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Currency">
        <select className="admin-input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
          <option value="USD">USD ($)</option>
          <option value="PKR">PKR (₨)</option>
          <option value="EUR">EUR (€)</option>
        </select>
      </Field>
      <Field label="Store Description">
        <textarea rows={3} className="admin-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </Field>
      <SaveButton />
    </form>
  );
}

function ProfileForm({ values, onSave }) {
  const [form, setForm] = useState(values);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="flex flex-col gap-4 max-w-md">
      <h2 className="font-black text-gray-900 mb-1">Profile Settings</h2>
      <Field label="Full Name">
        <input className="admin-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
      </Field>
      <Field label="Email">
        <input type="email" className="admin-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Role">
        <input className="admin-input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
      </Field>
      <SaveButton />
    </form>
  );
}

function NotificationsForm({ values, onSave }) {
  const [form, setForm] = useState(values);
  const options = [
    { key: "orderAlerts", label: "New order alerts" },
    { key: "lowStockAlerts", label: "Low stock alerts" },
    { key: "weeklyReports", label: "Weekly performance reports" },
  ];
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="flex flex-col gap-4 max-w-md">
      <h2 className="font-black text-gray-900 mb-1">Notification Settings</h2>
      {options.map((opt) => (
        <label key={opt.key} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 cursor-pointer">
          <span className="text-sm font-semibold text-gray-700">{opt.label}</span>
          <input
            type="checkbox"
            className="accent-brand-500 w-4 h-4"
            checked={form[opt.key]}
            onChange={(e) => setForm({ ...form, [opt.key]: e.target.checked })}
          />
        </label>
      ))}
      <SaveButton />
    </form>
  );
}

function ThemeForm({ values, onSave }) {
  const [form, setForm] = useState(values);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="flex flex-col gap-4 max-w-md">
      <h2 className="font-black text-gray-900 mb-1">Theme Settings</h2>
      <Field label="Mode">
        <select className="admin-input" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
          <option value="light">Light</option>
          <option value="dark">Dark (coming soon)</option>
        </select>
      </Field>
      <Field label="Accent Color">
        <select className="admin-input" value={form.accent} onChange={(e) => setForm({ ...form, accent: e.target.value })}>
          <option value="crimson">Crimson (default)</option>
          <option value="amber">Amber</option>
        </select>
      </Field>
      <p className="text-xs text-gray-400">Theme customization is a UI preview for now — full theming hooks up once the backend is connected.</p>
      <SaveButton />
    </form>
  );
}
