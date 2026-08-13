import React, { useEffect, useRef, useState } from "react";
import { FaUpload, FaTimes } from "react-icons/fa";
import Modal from "../../components/ui/Modal";

const EMPTY_FORM = {
  name: "",
  price: "",
  oldPrice: "",
  category: "",
  stock: "",
  imgUrl: "",
  featured: false,
};

export default function ProductFormModal({ isOpen, onClose, onSave, categories, initialProduct }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null); // the actual File the admin picked, if any
  const [previewUrl, setPreviewUrl] = useState(""); // local object URL for the picked file
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (initialProduct) {
      setForm({
        name: initialProduct.name || "",
        price: initialProduct.price ?? "",
        oldPrice: initialProduct.oldPrice ?? "",
        category: initialProduct.category || categories[0]?.slug || "",
        stock: initialProduct.stock ?? "",
        imgUrl: initialProduct.imgUrl || "",
        featured: Boolean(initialProduct.featured),
      });
    } else {
      setForm({ ...EMPTY_FORM, category: categories[0]?.slug || "" });
    }
    setImageFile(null);
    setPreviewUrl("");
  }, [initialProduct, isOpen, categories]);

  // Release the local preview URL once it's no longer needed, so the
  // browser doesn't keep it (and the underlying file) in memory forever.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (field) => (event) => {
    const value = field === "featured" ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearPickedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({
      ...(initialProduct ? { id: initialProduct.id } : {}),
      name: form.name.trim(),
      price: Number(form.price) || 0,
      oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined,
      category: form.category,
      stock: Number(form.stock) || 0,
      imgUrl: form.imgUrl.trim(),
      featured: form.featured,
      imageFile, // when set, productService uploads this file instead of using imgUrl
    });
  };

  // What to show in the preview box: a freshly picked file first, then
  // the existing/typed URL, otherwise nothing.
  const displayImage = previewUrl || form.imgUrl;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-lg">
      <form onSubmit={handleSubmit} className="p-7">
        <h2 className="text-lg font-black text-gray-900 mb-5">
          {initialProduct ? "Edit Product" : "Add New Product"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Product Name" className="sm:col-span-2">
            <input
              type="text"
              required
              value={form.name}
              onChange={handleChange("name")}
              className="admin-input"
            />
          </Field>

          <Field label="Price ($)">
            <input type="number" step="0.01" required value={form.price} onChange={handleChange("price")} className="admin-input" />
          </Field>

          <Field label="Old Price (optional)">
            <input type="number" step="0.01" value={form.oldPrice} onChange={handleChange("oldPrice")} className="admin-input" />
          </Field>

          <Field label="Category">
            <select value={form.category} onChange={handleChange("category")} className="admin-input">
              {categories
                .filter((c) => !c.parent_id)
                .map((parent) => {
                  const subcats = categories.filter((c) => c.parent_id === parent.id);
                  return (
                    <optgroup key={parent.slug} label={parent.name}>
                      <option value={parent.slug}>{parent.name}</option>
                      {subcats.map((sub) => (
                        <option key={sub.slug} value={sub.slug}>
                          &nbsp;&nbsp;↳ {sub.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
            </select>
          </Field>

          <Field label="Stock">
            <input type="number" required value={form.stock} onChange={handleChange("stock")} className="admin-input" />
          </Field>

          <Field label="Product Image" className="sm:col-span-2">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-surface-50 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt="Preview"
                    className="w-full h-full object-contain"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                ) : (
                  <FaUpload className="text-gray-300 text-lg" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:border-brand-500 hover:text-brand-500 transition-colors duration-200"
                  >
                    <FaUpload className="text-[10px]" /> Choose File
                  </button>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={clearPickedFile}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 transition-colors duration-200"
                    >
                      <FaTimes className="text-[10px]" /> Remove
                    </button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {imageFile ? (
                  <p className="text-[11px] text-gray-500 mt-1.5 truncate">{imageFile.name}</p>
                ) : (
                  <input
                    type="text"
                    placeholder="...or paste an image URL"
                    value={form.imgUrl}
                    onChange={handleChange("imgUrl")}
                    className="admin-input mt-1.5 text-xs"
                  />
                )}
              </div>
            </div>
          </Field>

          <label className="sm:col-span-2 flex items-center gap-2 mt-1 cursor-pointer select-none">
            <input type="checkbox" checked={form.featured} onChange={handleChange("featured")} className="accent-brand-500 w-4 h-4" />
            <span className="text-xs font-bold text-gray-600">Mark as Featured Product</span>
          </label>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            type="submit"
            className="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-pill py-3 text-sm shadow-soft transition-all duration-300"
          >
            {initialProduct ? "Save Changes" : "Add Product"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 rounded-pill text-sm font-bold text-gray-500 border border-gray-200 hover:border-gray-300 transition-all duration-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-bold text-gray-600">{label}</span>
      {children}
    </label>
  );
}
