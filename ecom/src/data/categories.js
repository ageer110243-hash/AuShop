import menImg from "../assets/images/categories/3.png";
import womenImg from "../assets/images/categories/1.png";
import kidsImg from "../assets/images/categories/2.png";

export const categories = [
  {
    name: "Men",
    slug: "men",
    path: "/shop?category=men",
    bgClass: "bg-[#71b6e9]",
    image: menImg,
  },
  {
    name: "Women",
    slug: "women",
    path: "/shop?category=women",
    bgClass: "bg-[#f5e59f]",
    image: womenImg,
  },
  {
    name: "Kids",
    slug: "kids",
    path: "/shop?category=kids",
    bgClass: "bg-[#db8c95]",
    image: kidsImg,
  },
];
