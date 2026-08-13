import React, { useState } from "react";
import { FaStar } from "react-icons/fa";

/**
 * Shows 5 stars filled up to `value`.
 * Pass `onRate` to make the stars clickable (used on product cards).
 */
export default function StarRating({ value = 0, onRate, size = "text-sm" }) {
  const [hoverValue, setHoverValue] = useState(0);
  const isInteractive = typeof onRate === "function";
  const activeValue = hoverValue || value;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const isFilled = starIndex <= activeValue;
        const StarWrapper = isInteractive ? "button" : "span";

        return (
          <StarWrapper
            key={starIndex}
            type={isInteractive ? "button" : undefined}
            onClick={
              isInteractive
                ? (e) => {
                    e.stopPropagation();
                    onRate(starIndex);
                  }
                : undefined
            }
            onMouseEnter={isInteractive ? () => setHoverValue(starIndex) : undefined}
            onMouseLeave={isInteractive ? () => setHoverValue(0) : undefined}
            className={isInteractive ? "cursor-pointer transition-transform hover:scale-125" : undefined}
            aria-label={isInteractive ? `Rate ${starIndex} stars` : undefined}
          >
            <FaStar className={`${size} ${isFilled ? "text-amber-400" : "text-gray-200"}`} />
          </StarWrapper>
        );
      })}
    </div>
  );
}
