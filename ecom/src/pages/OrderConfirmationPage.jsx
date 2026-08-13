import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa";
import { apiRequest, getImageUrl } from "../utils/apiClient";
import { formatCurrency } from "../utils/formatCurrency";
import Button from "../components/ui/Button";
import OrderTrackingModal from "../components/order/OrderTrackingModal";

export default function OrderConfirmationPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(undefined); // undefined = loading, null = not found/error
  const [trackingOpen, setTrackingOpen] = useState(false);

  useEffect(() => {
    apiRequest(`/orders/${orderId}`, { auth: true })
      .then((res) => setOrder(res.data))
      .catch(() => setOrder(null));
  }, [orderId]);

  if (order === undefined) {
    return <div className="min-h-[60vh] flex items-center justify-center text-gray-400">Loading your order...</div>;
  }

  if (order === null) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-black text-gray-800 mb-2">Order Not Found</h2>
        <p className="text-gray-500 mb-6">We couldn't find this order.</p>
        <Button to="/shop">Go Back to Shop</Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
          <FaCheckCircle className="text-green-500 text-3xl" />
        </div>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">Thank you for your order!</h1>
        <p className="text-sm text-gray-500">
          Your order has been placed successfully. You'll receive an email confirmation shortly.
        </p>
      </div>

      <div className="bg-white border border-gray-100 rounded-card shadow-soft p-6 md:p-8">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-4">
          <div>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-wide">Order Number</p>
            <p className="text-lg font-black text-gray-900">#{order.id}</p>
          </div>
          <span className="px-3 py-1.5 rounded-pill text-xs font-bold bg-amber-50 text-amber-600 capitalize">
            {order.status}
          </span>
        </div>

        <div className="mb-4">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-1">Shipping Information</p>
          <p className="text-sm text-gray-700">{order.shipping_address}</p>
        </div>

        <div className="mb-4">
          <p className="text-xs text-gray-400 font-bold uppercase tracking-wide mb-2">Items Ordered</p>
          <div className="space-y-2">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={getImageUrl(item.image_url)}
                    alt={item.product_name}
                    className="w-10 h-10 object-contain rounded-lg border border-gray-100 bg-gray-50 p-1"
                  />
                  <span className="text-gray-700">
                    {item.product_name} <span className="text-gray-400">x{item.quantity}</span>
                  </span>
                </div>
                <span className="font-bold text-gray-900">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
          <span className="font-bold text-gray-700">Total</span>
          <span className="text-xl font-black text-brand-500">{formatCurrency(order.total_amount)}</span>
        </div>

        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-gray-400 font-semibold">
            {order.payment_method === "card" ? "Paid by Card" : "Cash on Delivery"}
          </span>
          {order.payment_method === "card" && (
            <span
              className={`px-2.5 py-1 rounded-pill text-[11px] font-bold ${
                order.payment_status === "paid" ? "bg-green-50 text-green-600" : "bg-amber-50 text-amber-600"
              }`}
            >
              {order.payment_status}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 mt-8">
        <button
          onClick={() => setTrackingOpen(true)}
          className="w-full sm:w-auto flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-pill transition duration-300 text-sm shadow-soft active:scale-95"
        >
          Track Order
        </button>
        <Link
          to="/shop"
          className="w-full sm:w-auto flex-1 text-center bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 px-6 rounded-pill transition duration-300 text-sm shadow-soft active:scale-95"
        >
          Continue Shopping
        </Link>
      </div>

      <OrderTrackingModal orderId={order.id} isOpen={trackingOpen} onClose={() => setTrackingOpen(false)} />
    </div>
  );
}
