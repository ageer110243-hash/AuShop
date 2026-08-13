import React, { useEffect, useMemo, useState } from "react";
import { FaPlus, FaEdit, FaTrash, FaThLarge, FaLevelUpAlt } from "react-icons/fa";
import { getAdminCategories, saveAdminCategory, deleteAdminCategory } from "../adminStore";
import { getAllProducts } from "../../api/productService";
import { getImageUrl } from "../../utils/apiClient";
import { useToast } from "../../context/ToastContext";
import CategoryFormModal from "../components/CategoryFormModal";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 5; // top-level categories per page (each brings its subcategories along)

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const { showToast } = useToast();

  useEffect(() => {
    getAdminCategories().then(setCategories);
    getAllProducts().then(setProducts);
  }, []);

  // Group into { ...parent, children: [...] } so each top-level category
  // renders together with its subcategories underneath it.
  const tree = useMemo(() => {
    const topLevel = categories.filter((c) => !c.parent_id);
    return topLevel.map((parent) => ({
      ...parent,
      children: categories.filter((c) => c.parent_id === parent.id),
    }));
  }, [categories]);

  const totalPages = Math.ceil(tree.length / PAGE_SIZE) || 1;
  const pageItems = useMemo(() => tree.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [tree, page]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [presetParentId, setPresetParentId] = useState(null);

  const productCount = (slug) => products.filter((p) => p.category === slug).length;

  const openAddModal = () => {
    setEditingCategory(null);
    setPresetParentId(null);
    setModalOpen(true);
  };

  const openAddSubcategoryModal = (parent) => {
    setEditingCategory(null);
    setPresetParentId(parent.id);
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setPresetParentId(null);
    setModalOpen(true);
  };

  const handleSave = async (category, originalSlug) => {
    try {
      setCategories(await saveAdminCategory(category, originalSlug));
      setModalOpen(false);
      showToast(originalSlug ? "Category updated" : "Category added", "success");
    } catch (err) {
      showToast(err.message || "Could not save category", "error");
    }
  };

  const handleDelete = async (category) => {
    const count = productCount(category.slug);
    const message = count > 0
      ? `"${category.name}" has ${count} product(s). Delete anyway?`
      : `Delete "${category.name}"?`;
    if (!window.confirm(message)) return;
    try {
      setCategories(await deleteAdminCategory(category.slug));
      showToast("Category deleted", "info");
    } catch (err) {
      showToast(err.message || "Could not delete category", "error");
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            {tree.length} categories · {categories.length - tree.length} subcategories
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm px-5 py-2.5 rounded-pill shadow-soft transition-all duration-300"
        >
          <FaPlus className="text-xs" /> Add Category
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {pageItems.map((c) => (
          <div key={c.slug} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center shrink-0 overflow-hidden">
                  {c.image_url ? (
                    <img
                      src={getImageUrl(c.image_url)}
                      alt={c.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <FaThLarge />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 truncate">{c.name}</p>
                  <p className="text-xs text-gray-400">{productCount(c.slug)} products · /{c.slug}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => openAddSubcategoryModal(c)}
                  title="Add subcategory"
                  className="p-2 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-50 transition-colors duration-200"
                >
                  <FaPlus className="text-xs" />
                </button>
                <button onClick={() => openEditModal(c)} className="p-2 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-50 transition-colors duration-200">
                  <FaEdit className="text-xs" />
                </button>
                <button onClick={() => handleDelete(c)} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200">
                  <FaTrash className="text-xs" />
                </button>
              </div>
            </div>

            {c.children.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100 flex flex-col gap-2">
                {c.children.map((sub) => (
                  <div key={sub.slug} className="flex items-center justify-between pl-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <FaLevelUpAlt className="text-gray-300 text-xs rotate-90 shrink-0" />
                      <p className="text-sm font-semibold text-gray-700 truncate">{sub.name}</p>
                      <span className="text-xs text-gray-400 shrink-0">
                        {productCount(sub.slug)} products · /{sub.slug}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => openEditModal(sub)} className="p-2 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-50 transition-colors duration-200">
                        <FaEdit className="text-xs" />
                      </button>
                      <button onClick={() => handleDelete(sub)} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200">
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-soft px-5 mt-4">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <CategoryFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialCategory={editingCategory}
        allCategories={categories}
        presetParentId={presetParentId}
      />
    </div>
  );
}
