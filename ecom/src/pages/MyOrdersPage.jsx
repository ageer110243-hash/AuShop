import React, { useEffect, useState } from "react";
import { FaBoxOpen, FaChevronRight } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { apiRequest, isLoggedIn } from "../utils/apiClient";
import { formatCurrency } from "../utils/formatCurrency";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";
import OrderTrackingModal from "../components/order/OrderTrackingModal";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-600",
  processing: "bg-blue-50 text-blue-600",
  shipped: "bg-brand-50 text-brand-500",
  delivered: "bg-green-50 text-green-600",
  cancelled: "bg-red-50 text-red-500",
};

export default function MyOrdersPage() {
  const { openLogin } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [trackingOrderId, setTrackingOrderId] = useState(null);

  useEffect(() => {
    if (!isLoggedIn()) {
      setIsLoading(false);
      return;
    }

    apiRequest("/orders/my-orders", { auth: true })
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(err.message || "Could not load your orders"))
      .finally(() => setIsLoading(false));
  }, []);

  if (!isLoggedIn()) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-4 text-center animate-fade-in">
        <div className="p-6 bg-brand-50 rounded-full text-brand-500 mb-6 text-5xl">
          <FaBoxOpen />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Login to see your orders</h2>
        <p className="text-gray-500 text-sm max-w-sm mb-8 leading-relaxed">
          Sign in to view your order history and track deliveries.
        </p>
        <Button onClick={openLogin} variant="primary">
          Login
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <p className="text-center py-24 text-sm text-gray-400 font-semibold">Loading your orders...</p>;
  }

  if (error) {
    return <p className="text-center py-24 text-sm text-red-500 font-semibold">{error}</p>;
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<FaBoxOpen />}
        title="No orders yet"
        description="Once you place an order, it'll show up here so you can track it anytime."
        actionLabel="Start Shopping"
        actionTo="/shop"
      />
    );
  }

  return (
    <div className="w-full min-h-[75vh] py-16 px-[4%] bg-surface-50">
      <div className="max-w-[1000px] mx-auto">
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">My Orders</h2>
            <p className="text-gray-500 text-sm mt-1">
              Your order history ({orders.length} {orders.length === 1 ? "order" : "orders"}).
            </p>
          </div>
          <Button to="/shop" variant="outline">
            ← Continue Shopping
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <button
              key={order.id}
              onClick={() => setTrackingOrderId(order.id)}
              className="w-full text-left bg-white rounded-2xl border border-gray-100 shadow-soft hover:shadow-lift transition-all duration-200 p-5 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center shrink-0">
                  <FaBoxOpen />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-gray-900 text-sm truncate">Order #{order.id}</p>
                  <p className="text-xs text-gray-400 font-semibold mt-0.5">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <span
                  className={`hidden sm:inline-block text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-pill ${
                    STATUS_STYLES[order.status] || "bg-gray-100 text-gray-500"
                  }`}
                >
                  {order.status}
                </span>
                <span className="font-black text-gray-900 text-sm">{formatCurrency(order.total_amount)}</span>
                <FaChevronRight className="text-gray-300 text-xs" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <OrderTrackingModal
        orderId={trackingOrderId}
        isOpen={Boolean(trackingOrderId)}
        onClose={() => setTrackingOrderId(null)}
      />
    </div>
  );
}
