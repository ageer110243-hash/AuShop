import React, { useEffect, useState } from "react";
import HeroBanner from "../components/home/HeroBanner";
import FeatureHighlights from "../components/home/FeatureHighlights";
import CategoryShowcase from "../components/home/CategoryShowcase";
import OffersBanner from "../components/home/OffersBanner";
import Testimonials from "../components/home/Testimonials";
import ProductGrid from "../components/product/ProductGrid";
import SectionHeading from "../components/ui/SectionHeading";
import { getAllProducts } from "../api/productService";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllProducts().then((data) => {
      setProducts(data);
      setIsLoading(false);
    });
  }, []);

  return (
    <>
      <HeroBanner />
      <FeatureHighlights />
      <CategoryShowcase />

      <div id="shop" className="w-full py-16 px-[4%]">
        <div className="max-w-[1400px] mx-auto">
          <SectionHeading title="Top Products" />
          <ProductGrid products={products.slice(0, 5)} isLoading={isLoading} />
        </div>
      </div>

      <OffersBanner />

      <div className="w-full py-16 px-[4%] bg-surface-50">
        <div className="max-w-[1400px] mx-auto">
          <SectionHeading title="New Arrivals" />
          <ProductGrid products={products.slice(5, 10)} isLoading={isLoading} />
        </div>
      </div>

      <Testimonials />
    </>
  );
}
