import React, { useEffect, useMemo, useState } from "react";
import { FaStar, FaTrash, FaReply, FaSearch } from "react-icons/fa";
import { getAdminReviews, replyToReview, deleteAdminReview } from "../adminStore";
import { useToast } from "../../context/ToastContext";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 6;

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [replyDrafts, setReplyDrafts] = useState({}); // { [reviewId]: text being typed }
  const [savingId, setSavingId] = useState(null);
  const { showToast } = useToast();

  const load = () =>
    getAdminReviews()
      .then(setReviews)
      .catch((err) => showToast(err.message || "Could not load reviews", "error"))
      .finally(() => setIsLoading(false));

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    let list = reviews;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.user_name.toLowerCase().includes(q) ||
          r.product_name.toLowerCase().includes(q) ||
          (r.comment || "").toLowerCase().includes(q)
      );
    }
    if (ratingFilter !== "all") {
      list = list.filter((r) => r.rating === Number(ratingFilter));
    }
    return list;
  }, [reviews, search, ratingFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleReplyChange = (id, value) => setReplyDrafts((prev) => ({ ...prev, [id]: value }));

  const handleSendReply = async (review) => {
    const text = (replyDrafts[review.id] ?? "").trim();
    if (!text) return;
    setSavingId(review.id);
    try {
      const updated = await replyToReview(review.id, text);
      setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, ...updated } : r)));
      setReplyDrafts((prev) => ({ ...prev, [review.id]: "" }));
      showToast("Reply posted", "success");
    } catch (err) {
      showToast(err.message || "Could not post reply", "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (review) => {
    if (!window.confirm(`Delete this review by ${review.user_name}?`)) return;
    try {
      await deleteAdminReview(review.id);
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
      showToast("Review deleted", "info");
    } catch (err) {
      showToast(err.message || "Could not delete review", "error");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Reviews</h1>
        <p className="text-sm text-gray-500 mt-1">{reviews.length} total reviews</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by customer, product, or comment..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="admin-input pl-10 w-full"
          />
        </div>
        <select
          value={ratingFilter}
          onChange={(e) => { setRatingFilter(e.target.value); setPage(1); }}
          className="admin-input sm:w-40"
        >
          <option value="all">All Ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} Star{n > 1 ? "s" : ""}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-400 font-semibold">Loading...</p>
      ) : pageItems.length === 0 ? (
        <p className="text-sm text-gray-400 font-semibold">No reviews found.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {pageItems.map((r) => (
            <div key={r.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-gray-900 text-sm">{r.user_name}</p>
                    <span className="text-xs text-gray-400">on</span>
                    <p className="text-xs font-semibold text-brand-500 truncate">{r.product_name}</p>
                  </div>
                  <div className="flex text-accent-400 text-xs mt-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <FaStar key={i} className={i < r.rating ? "" : "text-gray-200"} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span>
                  <button
                    onClick={() => handleDelete(r)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200"
                  >
                    <FaTrash className="text-xs" />
                  </button>
                </div>
              </div>

              {r.comment && <p className="text-sm text-gray-600 mt-3 leading-relaxed">{r.comment}</p>}

              {r.admin_reply ? (
                <div className="mt-4 pl-4 border-l-2 border-brand-100 bg-brand-50/50 rounded-r-xl p-3">
                  <p className="text-[11px] font-bold text-brand-500 uppercase tracking-wide mb-1">Your Reply</p>
                  <p className="text-sm text-gray-700">{r.admin_reply}</p>
                </div>
              ) : (
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    placeholder="Write a reply..."
                    value={replyDrafts[r.id] ?? ""}
                    onChange={(e) => handleReplyChange(r.id, e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendReply(r)}
                    className="admin-input flex-1 text-sm"
                  />
                  <button
                    onClick={() => handleSendReply(r)}
                    disabled={savingId === r.id || !(replyDrafts[r.id] ?? "").trim()}
                    className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white font-bold text-xs px-4 rounded-xl shadow-soft transition-all duration-300"
                  >
                    <FaReply className="text-[10px]" /> Reply
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-2xl shadow-soft px-5 mt-4">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
