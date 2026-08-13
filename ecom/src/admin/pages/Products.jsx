import React, { useEffect, useMemo, useState } from "react";
import { FaPlus, FaEdit, FaTrash, FaStar, FaSearch } from "react-icons/fa";
import {
  getAllProducts, addProduct, updateProduct, deleteProduct, toggleProductFeatured,
} from "../../api/productService";
import { getAdminCategories } from "../adminStore";
import { formatCurrency } from "../../utils/formatCurrency";
import { useToast } from "../../context/ToastContext";
import ProductFormModal from "../components/ProductFormModal";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 6;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    getAdminCategories().then(setCategories);
    getAllProducts().then((data) => {
      setProducts(data);
      setIsLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (categoryFilter !== "all") {
      list = list.filter((p) => p.category === categoryFilter);
    }
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => b.id - a.id);

    return list;
  }, [products, search, categoryFilter, sortBy]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Keep page in range whenever the filtered list shrinks (search, delete, etc.)
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const openAddModal = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    // The form only knows the category *slug* — resolve it to the real
    // backend category_id the products table actually needs.
    const matchedCategory = categories.find((c) => c.slug === formData.category);
    const payload = { ...formData, category_id: matchedCategory?.id };

    try {
      const updated = editingProduct ? await updateProduct(payload) : await addProduct(payload);
      setProducts(updated);
      setModalOpen(false);
      showToast(editingProduct ? "Product updated — now live on the storefront" : "Product added — now live on the storefront", "success");
    } catch (err) {
      showToast(err.message || "Could not save product", "error");
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      setProducts(await deleteProduct(product.id));
      showToast("Product deleted", "info");
    } catch (err) {
      showToast(err.message || "Could not delete product", "error");
    }
  };

  const handleToggleFeatured = async (product) => {
    try {
      setProducts(await toggleProductFeatured(product.id));
    } catch (err) {
      showToast(err.message || "Could not update product", "error");
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Products</h1>
          <p className="text-sm text-gray-500 mt-1">
            {products.length} products in your catalog — changes here sync live to the storefront
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm px-5 py-2.5 rounded-pill shadow-soft transition-all duration-300"
        >
          <FaPlus className="text-xs" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-brand-500"
          />
        </div>
        <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="admin-input sm:w-48">
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} className="admin-input sm:w-48">
          <option value="newest">Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name (A–Z)</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Featured</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 text-sm py-10">Loading products...</td>
                </tr>
              )}
              {!isLoading && pageItems.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/60 transition-colors duration-150">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                        <img
                          src={p.imgUrl}
                          alt={p.name}
                          className="w-full h-full object-contain"
                          onError={(e) => { e.target.src = `https://placehold.co/80x80/ffffff/a30014?text=${encodeURIComponent(p.name[0])}`; }}
                        />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{p.name}</p>
                        <p className="text-[11px] text-gray-400 flex items-center gap-1">
                          <FaStar className="text-accent-400 text-[9px]" /> {(p.rating || 0).toFixed(1)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 capitalize text-gray-600">{p.category}</td>
                  <td className="px-5 py-3 font-bold text-brand-500">{formatCurrency(p.price)}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2.5 py-1 rounded-pill text-[11px] font-bold ${p.stock > 10 ? "bg-green-50 text-green-600" : p.stock > 0 ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-500"}`}>
                      {p.stock} in stock
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => handleToggleFeatured(p)}
                      className={`rounded-pill relative transition-colors duration-200 ${p.featured ? "bg-brand-500" : "bg-gray-200"}`}
                      style={{ width: 40, height: 22 }}
                    >
                      <span
                        className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200"
                        style={{ left: p.featured ? 18 : 2 }}
                      />
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEditModal(p)} className="p-2 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-50 transition-colors duration-200">
                        <FaEdit className="text-xs" />
                      </button>
                      <button onClick={() => handleDelete(p)} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200">
                        <FaTrash className="text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 text-sm py-10">No products match your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5">
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      <ProductFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        categories={categories}
        initialProduct={editingProduct}
      />
    </div>
  );
}
