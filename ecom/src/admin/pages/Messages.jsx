import React, { useEffect, useMemo, useState } from "react";
import { FaEnvelope, FaEnvelopeOpen, FaTrash, FaSearch } from "react-icons/fa";
import { getAdminMessages, markMessageAsRead, deleteAdminMessage } from "../adminStore";
import { useToast } from "../../context/ToastContext";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 6;

// Shows every submission from the storefront's Contact Us page
// (GET /api/contact) — completes that form's loop so messages actually
// go somewhere useful instead of disappearing after a toast.
export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | unread
  const [page, setPage] = useState(1);
  const { showToast } = useToast();

  const load = () =>
    getAdminMessages()
      .then(setMessages)
      .catch((err) => showToast(err.message || "Could not load messages", "error"))
      .finally(() => setIsLoading(false));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    let list = messages;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          (m.subject || "").toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
      );
    }
    if (filter === "unread") list = list.filter((m) => !m.is_read);
    return list;
  }, [messages, search, filter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const unreadCount = messages.filter((m) => !m.is_read).length;

  const handleMarkRead = async (message) => {
    if (message.is_read) return;
    try {
      await markMessageAsRead(message.id);
      setMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, is_read: true } : m)));
    } catch (err) {
      showToast(err.message || "Could not update message", "error");
    }
  };

  const handleDelete = async (message) => {
    if (!window.confirm(`Delete the message from ${message.name}?`)) return;
    try {
      await deleteAdminMessage(message.id);
      setMessages((prev) => prev.filter((m) => m.id !== message.id));
      showToast("Message deleted", "info");
    } catch (err) {
      showToast(err.message || "Could not delete message", "error");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Messages</h1>
        <p className="text-sm text-gray-500 mt-1">
          {messages.length} total {unreadCount > 0 && <span className="text-brand-500 font-bold">· {unreadCount} unread</span>}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Search by name, email, or message..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="admin-input pl-10 w-full"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          className="admin-input sm:w-40"
        >
          <option value="all">All Messages</option>
          <option value="unread">Unread Only</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-400 font-semibold">Loading...</p>
      ) : pageItems.length === 0 ? (
        <p className="text-sm text-gray-400 font-semibold">No messages found.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {pageItems.map((m) => (
            <button
              key={m.id}
              onClick={() => handleMarkRead(m)}
              className="w-full text-left bg-white border border-gray-100 rounded-2xl p-5 shadow-soft hover:shadow-lift transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex items-start gap-3">
                  <span className={`mt-0.5 shrink-0 ${m.is_read ? "text-gray-300" : "text-brand-500"}`}>
                    {m.is_read ? <FaEnvelopeOpen /> : <FaEnvelope />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-gray-900 text-sm">{m.name}</p>
                      <span className="text-xs text-gray-400">{m.email}</span>
                    </div>
                    {m.subject && <p className="text-xs font-semibold text-brand-500 mt-1">{m.subject}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-gray-400">{new Date(m.created_at).toLocaleDateString()}</span>
                  <span
                    onClick={(e) => { e.stopPropagation(); handleDelete(m); }}
                    role="button"
                    className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors duration-200"
                  >
                    <FaTrash className="text-xs" />
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">{m.message}</p>
            </button>
          ))}
        </div>
      )}

      <div className="bg-white border border-gray-100 rounded-2xl shadow-soft px-5 mt-4">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
