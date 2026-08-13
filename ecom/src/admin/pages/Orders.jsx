import React, { useEffect, useMemo, useState } from "react";
import { FaEye } from "react-icons/fa";
import { apiRequest } from "../../utils/apiClient";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { formatCurrency } from "../../utils/formatCurrency";
import Modal from "../../components/ui/Modal";
import Pagination from "../components/Pagination";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-600",
  processing: "bg-blue-50 text-blue-600",
  shipped: "bg-purple-50 text-purple-600",
  delivered: "bg-green-50 text-green-600",
  cancelled: "bg-red-50 text-red-500",
};

const PAGE_SIZE = 6;

export default function Orders() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }
    apiRequest("/orders", { auth: true })
      .then((res) => setOrders(res.data))
      .catch((err) => showToast(err.message || "Could not load orders", "error"))
      .finally(() => setIsLoading(false));
  }, [isAdmin]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openDetails = async (order) => {
    try {
      const res = await apiRequest(`/orders/${order.id}`, { auth: true });
      setSelectedOrder(res.data);
    } catch (err) {
      showToast(err.message || "Could not load order details", "error");
    }
  };

  const handleStatusChange = async (order, newStatus) => {
    try {
      const res = await apiRequest(`/orders/${order.id}/status`, {
        method: "PATCH",
        auth: true,
        body: { status: newStatus },
      });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: res.data.status } : o)));
      if (selectedOrder?.id === order.id) setSelectedOrder(res.data);
      showToast("Order status updated", "success");
    } catch (err) {
      showToast(err.message || "Could not update status", "error");
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-white border border-gray-100 rounded-2xl shadow-soft p-10 text-center text-gray-500 text-sm">
        You need an admin account to view orders.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500 mt-1">{orders.length} total orders</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="admin-input sm:w-48"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 text-sm py-10">Loading orders...</td>
                </tr>
              )}
              {!isLoading && pageItems.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50/60 transition-colors duration-150">
                  <td className="px-5 py-3 font-bold text-gray-900">#{o.id}</td>
                  <td className="px-5 py-3 text-gray-600">
                    {o.customer_name}
                    <div className="text-[11px] text-gray-400">{o.customer_email}</div>
                  </td>
                  <td className="px-5 py-3 font-bold text-brand-500">{formatCurrency(o.total_amount)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-gray-500 uppercase">
                        {o.payment_method === "card" ? "Card" : "COD"}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-pill text-[10px] font-bold ${
                          o.payment_status === "paid"
                            ? "bg-green-50 text-green-600"
                            : o.payment_status === "failed"
                            ? "bg-red-50 text-red-500"
                            : o.payment_status === "refunded"
                            ? "bg-gray-100 text-gray-500"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        {o.payment_status}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o, e.target.value)}
                      className={`px-2.5 py-1 rounded-pill text-[11px] font-bold border-0 ${STATUS_STYLES[o.status]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => openDetails(o)}
                      className="p-2 rounded-lg text-gray-400 hover:text-brand-500 hover:bg-brand-50 transition-colors duration-200"
                    >
                      <FaEye className="text-xs" />
                    </button>
                  </td>
                </tr>
              ))}
              {!isLoading && pageItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 text-sm py-10">No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5">
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      <Modal isOpen={Boolean(selectedOrder)} onClose={() => setSelectedOrder(null)} maxWidthClass="max-w-md">
        {selectedOrder && (
          <div className="p-7">
            <h2 className="text-lg font-black text-gray-900 mb-1">Order #{selectedOrder.id}</h2>
            <p className={`inline-block px-2.5 py-1 rounded-pill text-[11px] font-bold mb-5 ${STATUS_STYLES[selectedOrder.status]}`}>
              {selectedOrder.status}
            </p>

            <div className="space-y-3 text-sm mb-5">
              <Row label="Customer" value={selectedOrder.customer_name} />
              <Row label="Shipping Address" value={selectedOrder.shipping_address} />
              <Row
                label="Payment"
                value={`${selectedOrder.payment_method === "card" ? "Card" : "Cash on Delivery"} · ${selectedOrder.payment_status}`}
              />
              <Row label="Total" value={formatCurrency(selectedOrder.total_amount)} />
              <Row label="Order Date" value={new Date(selectedOrder.created_at).toLocaleDateString()} />
            </div>

            <h3 className="font-bold text-gray-800 text-xs uppercase tracking-wide mb-2">Items</h3>
            <div className="space-y-2">
              {(selectedOrder.items || []).map((item) => (
                <div key={item.id} className="flex justify-between text-sm border-b border-gray-50 pb-2">
                  <span className="text-gray-700">{item.product_name} × {item.quantity}</span>
                  <span className="font-bold text-gray-900">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-gray-50 pb-2.5 gap-4">
      <span className="text-gray-400 font-semibold text-xs uppercase tracking-wide shrink-0">{label}</span>
      <span className="font-bold text-gray-800 text-right">{value}</span>
    </div>
  );
}
