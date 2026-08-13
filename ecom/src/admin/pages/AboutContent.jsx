import React, { useEffect, useState } from "react";
import { FaPlus, FaTrash, FaInfoCircle } from "react-icons/fa";
import { getAboutContent, updateAboutContent } from "../../api/aboutService";
import { useToast } from "../../context/ToastContext";

const ICON_OPTIONS = ["gem", "truck", "leaf", "heart", "star", "shield", "gift", "users"];

export default function AboutContent() {
  const [form, setForm] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    getAboutContent()
      .then((data) => setForm(data))
      .catch((err) => setError(err.message || "Could not load About page content."))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      const updated = await updateAboutContent(form);
      setForm(updated);
      showToast("About page updated — live on the storefront now", "success");
    } catch (err) {
      setError(err.message || "Could not save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const updateStat = (index, field, value) => {
    const next = [...form.stats];
    next[index] = { ...next[index], [field]: value };
    updateField("stats", next);
  };
  const addStat = () => updateField("stats", [...form.stats, { n: "", l: "" }]);
  const removeStat = (index) => updateField("stats", form.stats.filter((_, i) => i !== index));

  const updateValue = (index, field, value) => {
    const next = [...form.core_values];
    next[index] = { ...next[index], [field]: value };
    updateField("core_values", next);
  };
  const addValue = () => updateField("core_values", [...form.core_values, { icon: "gem", title: "", desc: "" }]);
  const removeValue = (index) => updateField("core_values", form.core_values.filter((_, i) => i !== index));

  if (isLoading) {
    return <p className="text-sm text-gray-400 font-semibold">Loading...</p>;
  }

  if (!form) {
    return <p className="text-sm text-red-500 font-semibold">{error || "Could not load content."}</p>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">About Page</h1>
        <p className="text-sm text-gray-500 mt-1">
          Edit the content shown on the storefront's <code className="text-xs">/about</code> page — changes go
          live immediately.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
        {/* Hero */}
        <section className="bg-white border border-gray-100 rounded-2xl p-6 shadow-soft flex flex-col gap-4">
          <h2 className="font-black text-gray-900">Hero Section</h2>
          <Field label="Badge text">
            <input className="admin-input" value={form.hero_badge} onChange={(e) => updateField("hero_badge", e.target.value)} />
          </Field>
          <Field label="Title">
            <input className="admin-input" value={form.hero_title} onChange={(e) => updateField("hero_title", e.target.value)} />
          </Field>
          <Field label="Description">
            <textarea rows={3} className="admin-input" value={form.hero_description} onChange={(e) => updateField("hero_description", e.target.value)} />
          </Field>
        </section>

        {/* Stats */}
        <section className="bg-white border border-gray-100 rounded-2xl p-6 shadow-soft flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-gray-900">Stats Row</h2>
            <button type="button" onClick={addStat} className="text-xs font-bold text-brand-500 flex items-center gap-1 hover:underline">
              <FaPlus className="text-[10px]" /> Add Stat
            </button>
          </div>
          {form.stats.map((s, i) => (
            <div key={i} className="flex items-center gap-3">
              <input
                className="admin-input flex-1"
                placeholder="50K+"
                value={s.n}
                onChange={(e) => updateStat(i, "n", e.target.value)}
              />
              <input
                className="admin-input flex-[2]"
                placeholder="Happy Customers"
                value={s.l}
                onChange={(e) => updateStat(i, "l", e.target.value)}
              />
              <button type="button" onClick={() => removeStat(i)} className="text-gray-400 hover:text-red-500 p-2">
                <FaTrash className="text-xs" />
              </button>
            </div>
          ))}
        </section>

        {/* Core Values */}
        <section className="bg-white border border-gray-100 rounded-2xl p-6 shadow-soft flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-gray-900">Core Values</h2>
            <button type="button" onClick={addValue} className="text-xs font-bold text-brand-500 flex items-center gap-1 hover:underline">
              <FaPlus className="text-[10px]" /> Add Value
            </button>
          </div>
          {form.core_values.map((v, i) => (
            <div key={i} className="border border-gray-100 rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <select
                  className="admin-input w-32 shrink-0"
                  value={v.icon}
                  onChange={(e) => updateValue(i, "icon", e.target.value)}
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <input
                  className="admin-input flex-1"
                  placeholder="Title"
                  value={v.title}
                  onChange={(e) => updateValue(i, "title", e.target.value)}
                />
                <button type="button" onClick={() => removeValue(i)} className="text-gray-400 hover:text-red-500 p-2 shrink-0">
                  <FaTrash className="text-xs" />
                </button>
              </div>
              <textarea
                rows={2}
                className="admin-input"
                placeholder="Description"
                value={v.desc}
                onChange={(e) => updateValue(i, "desc", e.target.value)}
              />
            </div>
          ))}
        </section>

        {/* CTA */}
        <section className="bg-white border border-gray-100 rounded-2xl p-6 shadow-soft flex flex-col gap-4">
          <h2 className="font-black text-gray-900">Bottom CTA</h2>
          <Field label="Title">
            <input className="admin-input" value={form.cta_title} onChange={(e) => updateField("cta_title", e.target.value)} />
          </Field>
          <Field label="Description">
            <textarea rows={2} className="admin-input" value={form.cta_description} onChange={(e) => updateField("cta_description", e.target.value)} />
          </Field>
        </section>

        {error && (
          <p className="text-xs font-bold text-red-500 flex items-center gap-2">
            <FaInfoCircle /> {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="self-start bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-bold rounded-pill px-8 py-3 text-sm shadow-soft transition-all duration-300"
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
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
