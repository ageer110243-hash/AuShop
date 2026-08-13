import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaStar, FaSearch } from "react-icons/fa";
import { useSearchSuggestions } from "../../hooks/useSearchSuggestions";
import { highlightMatch } from "../../utils/highlightMatch";
import { formatCurrency } from "../../utils/formatCurrency";

// forwardRef + useImperativeHandle: the actual <input> the user types into
// lives in Navbar.jsx, NOT inside this component's DOM tree (they're
// siblings, not parent/child) — so a plain onKeyDown here would never
// fire from keystrokes in that input. Exposing handleKeyDown lets Navbar
// forward the input's key events into this component instead.
const SearchSuggestions = forwardRef(function SearchSuggestions({ query, onClose, onSubmit }, ref) {
  const { results, hasQuery, isLoading } = useSearchSuggestions(query);
  const [activeIndex, setActiveIndex] = useState(-1);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  // Reset the highlighted row whenever the result set changes
  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const goToProduct = (product) => {
    navigate(`/product/${product.id}`);
    onClose();
  };

  const handleKeyDown = (event) => {
    if (!hasQuery || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (i - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      goToProduct(results[activeIndex]);
    } else if (event.key === "Escape") {
      onClose();
    }
  };

  useImperativeHandle(ref, () => ({ handleKeyDown }));

  if (!hasQuery) return null;

  return (
    <div
      ref={containerRef}
      className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-lift border border-gray-100 overflow-hidden z-50 animate-scale-in origin-top"
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
          <div className="w-5 h-5 border-2 border-brand-200 border-t-brand-500 rounded-full animate-spin mb-3" />
          <p className="text-xs text-gray-400 font-semibold">Searching...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
          <FaSearch className="text-gray-300 text-2xl mb-3" />
          <p className="text-sm font-bold text-gray-700">No products found</p>
          <p className="text-xs text-gray-400 mt-1">Try a different keyword like "bag" or "jacket"</p>
        </div>
      ) : (
        <ul className="max-h-[420px] overflow-y-auto py-2">
          {results.map((product, index) => (
            <li key={product.id}>
              <button
                onClick={() => goToProduct(product)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 ${
                  activeIndex === index ? "bg-brand-50" : "hover:bg-gray-50"
                }`}
              >
                <div className="w-12 h-12 shrink-0 rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden">
                  <img
                    src={product.imgUrl}
                    alt={product.name}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.src = `https://placehold.co/100x100/ffffff/a30014?text=${encodeURIComponent(product.name[0])}`;
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {highlightMatch(product.name, query).map((chunk, i) =>
                      chunk.match ? (
                        <mark key={i} className="bg-accent-100 text-brand-600 rounded-sm px-0.5">
                          {chunk.text}
                        </mark>
                      ) : (
                        <span key={i}>{chunk.text}</span>
                      )
                    )}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                      {product.category}
                    </span>
                    <span className="flex items-center gap-0.5 text-[10px] font-bold text-gray-400">
                      <FaStar className="text-accent-400 text-[9px]" /> {(product.rating || 0).toFixed(1)}
                    </span>
                  </div>
                </div>

                <span className="text-sm font-black text-brand-500 shrink-0">
                  {formatCurrency(product.price)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!isLoading && results.length > 0 && (
        <button
          onClick={onSubmit}
          className="w-full text-center text-xs font-bold text-brand-500 hover:bg-brand-50 py-3 border-t border-gray-100 transition-colors duration-150"
        >
          See all results for "{query}"
        </button>
      )}
    </div>
  );
});

export default SearchSuggestions;
