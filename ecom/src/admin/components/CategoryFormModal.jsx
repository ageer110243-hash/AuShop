import React, { useEffect, useRef, useState } from "react";
import { FaUpload, FaTimes } from "react-icons/fa";
import Modal from "../../components/ui/Modal";
import { getImageUrl } from "../../utils/apiClient";

function slugify(text) {
  return text.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export default function CategoryFormModal({ isOpen, onClose, onSave, initialCategory, allCategories = [], presetParentId = null }) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [parentId, setParentId] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);

  // Only top-level categories can be picked as a parent (one level of
  // subcategories only), and a category can't be set as its own parent.
  const parentOptions = allCategories.filter((c) => !c.parent_id && c.id !== initialCategory?.id);

  useEffect(() => {
    if (initialCategory) {
      setName(initialCategory.name);
      setSlug(initialCategory.slug);
      setSlugTouched(true);
      setParentId(initialCategory.parent_id ? String(initialCategory.parent_id) : "");
    } else {
      setName("");
      setSlug("");
      setSlugTouched(false);
      setParentId(presetParentId ? String(presetParentId) : "");
    }
    setImageFile(null);
    setPreviewUrl("");
  }, [initialCategory, presetParentId, isOpen]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleNameChange = (event) => {
    const value = event.target.value;
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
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
    onSave({ name: name.trim(), slug: slug.trim(), imageFile, parent_id: parentId || null }, initialCategory?.slug);
  };

  const displayImage = previewUrl || getImageUrl(initialCategory?.image_url);

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-sm">
      <form onSubmit={handleSubmit} className="p-7">
        <h2 className="text-lg font-black text-gray-900 mb-5">
          {initialCategory ? "Edit Category" : presetParentId ? "Add Subcategory" : "Add New Category"}
        </h2>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-gray-600">Category Name</span>
            <input type="text" required value={name} onChange={handleNameChange} className="admin-input" />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-gray-600">Slug (used in URLs)</span>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlug(slugify(e.target.value));
                setSlugTouched(true);
              }}
              className="admin-input"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-gray-600">Parent Category (optional)</span>
            <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="admin-input">
              <option value="">— None (top-level category) —</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-gray-400">
              Pick a parent to make this a subcategory. Leave blank for a top-level category.
            </span>
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-gray-600">Category Image</span>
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
              <div className="flex-1 flex items-center gap-2">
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
            </div>
            {imageFile && <p className="text-[11px] text-gray-500 truncate">{imageFile.name}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            type="submit"
            className="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-pill py-3 text-sm shadow-soft transition-all duration-300"
          >
            {initialCategory ? "Save Changes" : presetParentId ? "Add Subcategory" : "Add Category"}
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
