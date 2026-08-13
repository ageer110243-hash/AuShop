import React from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash, FaMinus, FaPlus, FaShoppingBag } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { formatCurrency } from "../utils/formatCurrency";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";

export default function CartPage() {
  const navigate = useNavigate();
  const { cartItems, totalPrice, addToCart, decrementItem, removeFromCart, clearCart } = useCart();

  if (cartItems.length === 0) {
    return (
      <EmptyState
        icon={<FaShoppingBag />}
        title="Your Cart is Empty!"
        description="Go back to the shop and add some amazing items to your bag."
        actionLabel="Shop Now"
        actionTo="/shop"
      />
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-[4%] py-12">
      <h2 className="text-3xl font-black text-gray-900 mb-8">Shopping Cart ({cartItems.length})</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row items-center justify-between p-5 bg-white border border-gray-100 rounded-card shadow-soft gap-4"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-contain bg-gray-50 rounded-xl p-2"
                  onError={(e) => {
                    e.target.src = "https://placehold.co/150x150/f3f4f6/a30014?text=Product";
                  }}
                />
                <div>
                  <h3 className="font-bold text-gray-900 text-base line-clamp-1">{item.name}</h3>
                  <p className="text-brand-500 font-black mt-1">{formatCurrency(item.price)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border border-gray-200 rounded-pill px-3 py-1 bg-gray-50">
                <button onClick={() => decrementItem(item.id)} className="text-gray-500 hover:text-brand-500 p-1" aria-label="Decrease quantity">
                  <FaMinus className="text-xs" />
                </button>
                <span className="font-bold text-gray-800 text-sm w-6 text-center">{item.quantity}</span>
                <button onClick={() => addToCart(item)} className="text-gray-500 hover:text-green-600 p-1" aria-label="Increase quantity">
                  <FaPlus className="text-xs" />
                </button>
              </div>

              <button
                onClick={() => removeFromCart(item.id)}
                className="text-gray-400 hover:text-brand-500 p-2 rounded-full hover:bg-brand-50 transition-colors"
                aria-label="Remove item"
              >
                <FaTrash />
              </button>
            </div>
          ))}

          <button onClick={clearCart} className="text-sm font-bold text-brand-500 hover:text-black transition-colors pt-2">
            Clear Entire Cart
          </button>
        </div>

        <div className="bg-gray-50 border border-gray-100 p-6 rounded-card h-fit shadow-soft">
          <h3 className="font-black text-lg text-gray-900 mb-4">Order Summary</h3>
          <div className="flex justify-between py-3 border-b border-gray-200 text-sm text-gray-600">
            <span>Subtotal</span>
            <span className="font-bold text-gray-900">{formatCurrency(totalPrice)}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200 text-sm text-gray-600">
            <span>Shipping</span>
            <span className="text-green-600 font-bold">FREE</span>
          </div>
          <div className="flex justify-between py-4 text-base font-black text-gray-900">
            <span>Total Amount</span>
            <span className="text-brand-500">{formatCurrency(totalPrice)}</span>
          </div>
          <Button variant="dark" className="w-full" onClick={() => navigate("/checkout")}>
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
