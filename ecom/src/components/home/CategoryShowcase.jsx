import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../../api/categoryService";

export default function CategoryShowcase() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((cats) => setCategories(cats.filter((c) => !c.parent_id)))
      .catch(() => setCategories([]));
  }, []);

  if (categories.length === 0) return null;

  return (
    <section id="categories" className="w-full bg-white px-[4%] py-10 md:py-16 box-border">
      <div className="w-full max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Link
            key={category.slug}
            to={category.path}
            className="group relative rounded-card p-[2px] overflow-hidden shadow-soft hover:shadow-lift hover:-translate-y-1.5 hover:scale-[1.015] transition-all duration-300"
          >
            {/* Gradient border glow, visible on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500 via-accent-400 to-brand-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <div className={`relative block h-[240px] rounded-[calc(var(--radius-card)-2px)] overflow-hidden ${category.bgClass}`}>
              <div className="absolute top-0 left-0 h-full w-1/2 p-8 flex flex-col justify-center z-10 select-none">
                <h3 className="text-slate-900 font-extrabold text-2xl md:text-3xl tracking-tight mb-1">
                  {category.name}
                </h3>
                <span className="text-slate-600 text-sm font-semibold tracking-wide group-hover:text-brand-600 transition-colors duration-200 flex items-center gap-1">
                  View All
                  <span className="inline-block transform group-hover:translate-x-1 transition-transform duration-200">
                    →
                  </span>
                </span>
              </div>

              {category.image && (
                <div className="absolute bottom-0 right-0 h-full w-[55%] flex items-end justify-end overflow-hidden">
                  <img
                    src={category.image}
                    alt={`${category.name} collection`}
                    className="h-[92%] w-full object-contain object-bottom drop-shadow-xl group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
