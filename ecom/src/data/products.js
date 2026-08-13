// Local product catalog.
// This file plays the role your MongoDB "products" collection will play later.
// When the Node/Express backend is ready, replace the contents of
// `src/api/productService.js` to fetch from the API instead of this array —
// no other file in the app needs to change.

import image1 from "../assets/images/img1.png";
import image2 from "../assets/images/img2.png";
import image3 from "../assets/images/img3.png";
import image4 from "../assets/images/img4.png";
import image5 from "../assets/images/img5.png";
import image6 from "../assets/images/img6.png";
import image7 from "../assets/images/img7.png";
import image8 from "../assets/images/img8.png";
import image9 from "../assets/images/img9.png";
import image10 from "../assets/images/img10.png";

// `category` matches the values used by the category cards and the
// Shop page filter pills: "men" | "women" | "kids".
// `oldPrice` is optional — when present, the product card shows a
// discount badge and a struck-through original price.
export const products = [
  { id: 1, name: "Product 1", price: 29.99, rating: 4, imgUrl: image1, category: "men" },
  { id: 2, name: "Product 2", price: 39.99, oldPrice: 54.99, rating: 4, imgUrl: image2, category: "men" },
  { id: 3, name: "Product 3", price: 19.99, rating: 4, imgUrl: image3, category: "women" },
  { id: 4, name: "Product 4", price: 49.99, rating: 4, imgUrl: image4, category: "men" },
  { id: 5, name: "Product 5", price: 49.99, oldPrice: 64.99, rating: 4, imgUrl: image5, category: "women" },
  { id: 6, name: "Product 6", price: 59.99, rating: 5, imgUrl: image6, category: "kids" },
  { id: 7, name: "Product 7", price: 69.99, rating: 4, imgUrl: image7, category: "women" },
  { id: 8, name: "Product 8", price: 79.99, oldPrice: 99.99, rating: 3, imgUrl: image8, category: "kids" },
  { id: 9, name: "Product 9", price: 89.99, rating: 5, imgUrl: image9, category: "men" },
  { id: 10, name: "Product 10", price: 99.99, oldPrice: 129.99, rating: 4, imgUrl: image10, category: "kids" },
];
