import React, { useEffect } from "react";
import { FaTimes } from "react-icons/fa";

export default function Modal({ isOpen, onClose, children, maxWidthClass = "max-w-md" }) {
  // Close on Escape + lock background scroll while a modal is open.
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 backdrop-blur-sm p-4 animate-backdrop-in"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${maxWidthClass} bg-white rounded-card shadow-2xl animate-modal-in max-h-[90vh] overflow-y-auto`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-brand-500 bg-gray-50 hover:bg-brand-50 rounded-full transition-all duration-200 z-10"
          aria-label="Close"
        >
          <FaTimes />
        </button>
        {children}
      </div>
    </div>
  );
}
