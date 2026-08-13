import React, { useEffect, useState } from "react";
import { FaBoxOpen, FaCheckCircle, FaShippingFast, FaClipboardCheck, FaTimesCircle } from "react-icons/fa";
import { apiRequest } from "../../utils/apiClient";
import { formatCurrency } from "../../utils/formatCurrency";
import Modal from "../ui/Modal";

const STEPS = [
  { key: "pending", label: "Order Placed", icon: FaClipboardCheck },
  { key: "processing", label: "Processing", icon: FaBoxOpen },
  { key: "shipped", label: "Shipped", icon: FaShippingFast },
  { key: "delivered", label: "Delivered", icon: FaCheckCircle },
];

export default function OrderTrackingModal({ orderId, isOpen, onClose }) {
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !orderId) return;

    setIsLoading(true);
    setError("");
    apiRequest(`/orders/${orderId}`, { auth: true })
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.message || "Could not load order details"))
      .finally(() => setIsLoading(false));
  }, [isOpen, orderId]);

  const currentStepIndex = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
  const isCancelled = order?.status === "cancelled";

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="p-7">
        <h2 className="text-lg font-black text-gray-900 mb-1">Track Your Order</h2>

        {isLoading && <p className="text-sm text-gray-400 text-center py-10">Loading order status...</p>}

        {!isLoading && error && (
          <p className="text-sm text-red-500 text-center py-10">{error}</p>
        )}

        {!isLoading && order && (
          <>
            <p className="text-xs text-gray-400 font-semibold mb-6">Order #{order.id}</p>

            {isCancelled ? (
              <div className="flex flex-col items-center py-8 text-center">
                <FaTimesCircle className="text-red-400 text-4xl mb-3" />
                <p className="font-bold text-gray-800">This order was cancelled</p>
              </div>
            ) : (
              <div className="flex items-center justify-between mb-8 px-1">
                {STEPS.map((step, i) => {
                  const isDone = i <= currentStepIndex;
                  const Icon = step.icon;
                  return (
                    <React.Fragment key={step.key}>
                      <div className="flex flex-col items-center flex-1">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors duration-300 ${
                            isDone ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-300"
                          }`}
                        >
                          <Icon className="text-sm" />
                        </div>
                        <span className={`text-[10px] font-bold text-center ${isDone ? "text-gray-800" : "text-gray-300"}`}>
                          {step.label}
                        </span>
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className={`h-0.5 flex-1 -mt-6 ${i < currentStepIndex ? "bg-brand-500" : "bg-gray-100"}`} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}

            <div className="bg-surface-50 rounded-2xl p-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Shipping to</span>
                <span className="text-gray-800 font-bold text-right max-w-[60%]">{order.shipping_address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Order Date</span>
                <span className="text-gray-800 font-bold">{new Date(order.created_at).toLocaleDateString()}</span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between">
                <span className="text-gray-700 font-bold">Total</span>
                <span className="text-brand-500 font-black">{formatCurrency(order.total_amount)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
