import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaAngleDown, FaAngleUp, FaLock } from "react-icons/fa";
import { Elements, CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { apiRequest, isLoggedIn } from "../utils/apiClient";
import { formatCurrency } from "../utils/formatCurrency";
import { createPaymentIntent } from "../services/paymentService";
import { stripePromise, isStripeConfigured } from "../utils/stripe";

// Stripe's card Elements (number/expiry/CVC) need to live inside an
// <Elements> provider for their hooks (useStripe/useElements) to work,
// so the actual checkout form is a separate inner component wrapped by
// the default export below.
export default function CheckoutPage() {
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
}

// Shared visual style for the split Card Number / Expiry / CVC fields —
// keeps all three looking identical without repeating the style object.
const stripeElementOptions = {
  style: {
    base: {
      fontSize: "14px",
      color: "#1f2937",
      "::placeholder": { color: "#9ca3af" },
    },
    invalid: { color: "#ef4444" },
  },
};

function CheckoutForm() {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { cartItems, totalPrice, clearCart } = useCart();
  const { showToast } = useToast();
  const { openLogin } = useAuth();

  const [openSection, setOpenSection] = useState("billing");
  const [billingInfo, setBillingInfo] = useState({ name: "", email: "", phone: "" });
  const [shippingInfo, setShippingInfo] = useState({ address: "", city: "", zip: "" });
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [isPlacing, setIsPlacing] = useState(false);
  const [cardError, setCardError] = useState("");

  const toggleSection = (section) => setOpenSection((current) => (current === section ? null : section));

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (!isLoggedIn()) {
      showToast("Please login to place an order", "error");
      openLogin();
      return;
    }

    if (cartItems.length === 0) {
      showToast("Your cart is empty!", "error");
      return;
    }

    if (!billingInfo.name || !billingInfo.email || !billingInfo.phone) {
      setOpenSection("billing");
      showToast("Please fill in required billing information", "error");
      return;
    }

    if (paymentMethod === "card" && !isStripeConfigured) {
      showToast("Card payments aren't set up yet — please choose Cash on Delivery", "error");
      return;
    }

    const shippingAddress = `${shippingInfo.address || "Main Street"}, ${shippingInfo.city || "California"}, ${shippingInfo.zip || "4545"}`;
    const orderItems = cartItems.map((item) => ({ product_id: item.id, quantity: item.quantity }));

    setIsPlacing(true);
    setCardError("");

    try {
      let paymentIntentId = null;

      if (paymentMethod === "card") {
        if (!stripe || !elements) {
          showToast("Payment form is still loading — please wait a moment and try again", "error");
          setIsPlacing(false);
          return;
        }

        // The backend recomputes this amount from real product prices —
        // the client never gets to decide how much gets charged.
        const { clientSecret } = await createPaymentIntent(orderItems);

        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardNumberElement),
            billing_details: {
              name: billingInfo.name,
              email: billingInfo.email,
              phone: billingInfo.phone,
            },
          },
        });

        if (error) {
          setCardError(error.message || "Card payment failed. Please check your details and try again.");
          setIsPlacing(false);
          return;
        }
        if (paymentIntent.status !== "succeeded") {
          setCardError("Payment was not completed. Please try again.");
          setIsPlacing(false);
          return;
        }

        paymentIntentId = paymentIntent.id;
      }

      const res = await apiRequest("/orders", {
        method: "POST",
        auth: true,
        body: {
          items: orderItems,
          shipping_address: shippingAddress,
          payment_method: paymentMethod,
          ...(paymentIntentId ? { payment_intent_id: paymentIntentId } : {}),
        },
      });

      // Cart is local (localStorage) — clear it now that the order is placed.
      clearCart();

      navigate(`/order-confirmation/${res.data.id}`);
    } catch (err) {
      showToast(err.message || "Could not place order", "error");
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 relative">
      <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-6 uppercase tracking-tight">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-4">
          <AccordionSection
            title="Billing Information"
            isOpen={openSection === "billing"}
            onToggle={() => toggleSection("billing")}
          >
            <FormField label="Name" value={billingInfo.name} onChange={(value) => setBillingInfo({ ...billingInfo, name: value })} />
            <FormField label="Email" type="email" value={billingInfo.email} onChange={(value) => setBillingInfo({ ...billingInfo, email: value })} />
            <FormField label="Phone" value={billingInfo.phone} onChange={(value) => setBillingInfo({ ...billingInfo, phone: value })} />
          </AccordionSection>

          <AccordionSection
            title="Shipping Information"
            isOpen={openSection === "shipping"}
            onToggle={() => toggleSection("shipping")}
          >
            <FormField label="Address" value={shippingInfo.address} onChange={(value) => setShippingInfo({ ...shippingInfo, address: value })} />
            <div className="grid grid-cols-2 gap-4">
              <FormField label="City" value={shippingInfo.city} onChange={(value) => setShippingInfo({ ...shippingInfo, city: value })} />
              <FormField label="Zip Code" value={shippingInfo.zip} onChange={(value) => setShippingInfo({ ...shippingInfo, zip: value })} />
            </div>
          </AccordionSection>

          <AccordionSection
            title="Payment Method"
            isOpen={openSection === "payment"}
            onToggle={() => toggleSection("payment")}
          >
            <PaymentOption
              label="Cash on Delivery (COD)"
              checked={paymentMethod === "cod"}
              onSelect={() => setPaymentMethod("cod")}
            />
            <PaymentOption
              label="Debit / Credit Card"
              checked={paymentMethod === "card"}
              onSelect={() => setPaymentMethod("card")}
            />

            {paymentMethod === "card" && (
              <div className="pl-1 pt-1">
                {isStripeConfigured ? (
                  <>
                    <div className="space-y-3">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-gray-600">Card Number</span>
                        <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/50 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100 transition-all duration-200">
                          <CardNumberElement options={stripeElementOptions} />
                        </div>
                      </label>

                      <div className="grid grid-cols-2 gap-4">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs font-bold text-gray-600">Expiry Date</span>
                          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/50 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100 transition-all duration-200">
                            <CardExpiryElement options={stripeElementOptions} />
                          </div>
                        </label>
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs font-bold text-gray-600">CVC</span>
                          <div className="border border-gray-200 rounded-xl p-3.5 bg-gray-50/50 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100 transition-all duration-200">
                            <CardCvcElement options={stripeElementOptions} />
                          </div>
                        </label>
                      </div>
                    </div>
                    {cardError && <p className="text-xs font-bold text-red-500 mt-2">{cardError}</p>}
                    <p className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-2">
                      <FaLock className="text-[10px]" /> Payments are securely processed by Stripe. Card details never touch our server.
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl p-3">
                    Card payments aren't set up on this store yet — please choose Cash on Delivery for now.
                  </p>
                )}
              </div>
            )}
          </AccordionSection>
        </div>

        <div className="bg-white border border-gray-100 rounded-card p-6 shadow-soft">
          <h2 className="text-lg font-black text-gray-900 mb-4 border-b border-gray-100 pb-2">Order Summary</h2>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1 mb-4">
            {cartItems.length > 0 ? (
              cartItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-contain rounded-xl border border-gray-100 bg-gray-50 p-1" />
                    <div>
                      <h4 className="font-bold text-gray-800 truncate max-w-[120px]">{item.name}</h4>
                      <p className="text-xs text-gray-500">
                        {formatCurrency(item.price)} x {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-gray-900">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">No items in cart</p>
            )}
          </div>

          <div className="border-t border-gray-100 pt-4 mb-6 flex justify-between items-center">
            <span className="text-sm text-gray-600 font-bold">Total Price:</span>
            <span className="text-xl font-black text-brand-500">{formatCurrency(totalPrice)}</span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={isPlacing}
            className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-bold py-3.5 rounded-pill transition duration-300 shadow-soft text-sm active:scale-95"
          >
            {isPlacing ? (paymentMethod === "card" ? "Processing Payment..." : "Placing Order...") : "Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AccordionSection({ title, isOpen, onToggle, children }) {
  return (
    <div className="border border-gray-200 rounded-card bg-white overflow-hidden shadow-soft">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 flex justify-between items-center text-left font-bold text-gray-800 bg-gray-50/50 hover:bg-gray-100 transition duration-200"
      >
        <span>{title}</span>
        {isOpen ? <FaAngleUp /> : <FaAngleDown />}
      </button>
      {isOpen && <div className="p-5 space-y-4 border-t border-gray-100">{children}</div>}
    </div>
  );
}

function FormField({ label, value, onChange, type = "text" }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-bold text-gray-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 bg-gray-50/50 rounded-xl py-2.5 px-4 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-100 transition-all duration-200"
      />
    </label>
  );
}

function PaymentOption({ label, checked, onSelect }) {
  return (
    <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:border-brand-500 transition-colors duration-200">
      <input type="radio" checked={checked} onChange={onSelect} className="accent-brand-500 w-4 h-4" />
      <span className="text-sm font-semibold text-gray-700">{label}</span>
    </label>
  );
}
