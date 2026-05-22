import iphone17e from "../assets/images/iphone17e.jpg";
import galaxyS25 from "../assets/images/galaxyS25.jpg";
import galaxyS25Ultra from "../assets/images/galaxyS25Ultra.jpg";
import pixel9pro from "../assets/images/pixel9pro.jpg";
import xiaomi14ultra from "../assets/images/xiaomi14ultra.jpg";

import macbookAirM5 from "../assets/images/macbookAirM5.jpg";
import macbookProM5 from "../assets/images/macbookProM5.jpg";
import macbookProM5Max from "../assets/images/macbookprom5Max.jpg";
import dellXPS14 from "../assets/images/dellXPS14.jpg";
import lenovoThinkpad from "../assets/images/thinkpadX1.jpg";
import asusROGg16 from "../assets/images/asusROGg16.jpg";
import alienware18 from "../assets/images/alienware18.jpg";

import alienwareDesktop from "../assets/images/alienwareDesktop.webp";
import legionTower7i from "../assets/images/legionTower7i.jpg";
import hpOmen45L from "../assets/images/hp0men45L.jpg";
import rtx5090pc from "../assets/images/rtx5090pc.jpg";

import ipadAirM4 from "../assets/images/ipadAirM4.jpg";
import tabS10Ultra from "../assets/images/tabS10Ultra.jpg";
import lenovoTabExtreme from "../assets/images/lenovoTabExtreme.jpg";

const products = [
  // PHONES
  {
    id: 1,
    name: "iPhone 17e",
    category: "Phones",
    brand: "Apple",
    price: 799,
    discount: 10,
    image: iphone17e,
    description:
      "The latest affordable iPhone with modern Apple performance and a clean premium design.",
    storage: "128GB",
    ram: "8GB",
    stock: 19,
  },
  {
    id: 2,
    name: "Samsung Galaxy S25",
    category: "Phones",
    brand: "Samsung",
    price: 899,
    discount: 12,
    image: galaxyS25,
    description:
      "Current-generation Galaxy flagship with premium design, AI features, and strong performance.",
    storage: "256GB",
    ram: "12GB",
    stock: 34,
  },
  {
    id: 3,
    name: "Samsung Galaxy S25+",
    category: "Phones",
    brand: "Samsung",
    price: 999,
    image: galaxyS25,
    description:
      "A larger Galaxy flagship designed for users who want more screen space and battery life.",
    storage: "256GB",
    ram: "12GB",
    stock: 17,
  },
  {
    id: 4,
    name: "Samsung Galaxy S25 Ultra",
    category: "Phones",
    brand: "Samsung",
    price: 1299,
    discount: 15,
    image: galaxyS25Ultra,
    description:
      "Top-tier Samsung flagship with premium build, S Pen, advanced camera system, and AI features.",
    storage: "512GB",
    ram: "12GB",
    stock: 10,
  },
  {
    id: 5,
    name: "Google Pixel 9 Pro",
    category: "Phones",
    brand: "Google",
    price: 999,
    image: pixel9pro,
    description:
      "Google flagship phone focused on smart AI features and premium photography.",
    storage: "256GB",
    ram: "12GB",
    stock: 18,
  },
  {
    id: 6,
    name: "Xiaomi 14 Ultra",
    category: "Phones",
    brand: "Xiaomi",
    price: 899,
    discount: 8,
    image: xiaomi14ultra,
    description:
      "Powerful Xiaomi flagship with premium hardware and strong camera capabilities.",
    storage: "256GB",
    ram: "12GB",
    stock: 19,
  },

  // LAPTOPS
  {
    id: 7,
    name: "MacBook Air M5",
    category: "Laptops",
    brand: "Apple",
    price: 1299,
    discount: 10,
    image: macbookAirM5,
    description:
      "New MacBook Air powered by M5 for fast, efficient, and lightweight everyday computing.",
    storage: "512GB SSD",
    ram: "16GB",
    stock: 15,
  },
  {
    id: 8,
    name: "MacBook Pro M5 Pro",
    category: "Laptops",
    brand: "Apple",
    price: 2199,
    image: macbookProM5,
    description:
      "Professional MacBook Pro built for coding, creative workflows, and high-end productivity.",
    storage: "1TB SSD",
    ram: "18GB",
    stock: 16,
  },
  {
    id: 9,
    name: "MacBook Pro M5 Max",
    category: "Laptops",
    brand: "Apple",
    price: 2999,
    image: macbookProM5Max,
    description:
      "Top-performance Apple laptop designed for editing, design, engineering, and production tasks.",
    storage: "1TB SSD",
    ram: "36GB",
    stock: 14,
  },
  {
    id: 10,
    name: "Dell XPS 14",
    category: "Laptops",
    brand: "Dell",
    price: 1599,
    discount: 7,
    image: dellXPS14,
    description:
      "Premium Windows laptop with a modern display and excellent build quality.",
    storage: "1TB SSD",
    ram: "16GB",
    stock: 17,
  },
  {
    id: 11,
    name: "Lenovo ThinkPad X1 Carbon Gen 13",
    category: "Laptops",
    brand: "Lenovo",
    price: 1899,
    image: lenovoThinkpad,
    description:
      "Premium business laptop with lightweight design, strong keyboard, and advanced productivity.",
    storage: "1TB SSD",
    ram: "16GB",
    stock: 8,
  },
  {
    id: 12,
    name: "ASUS ROG Zephyrus G16",
    category: "Laptops",
    brand: "ASUS",
    price: 1999,
    discount: 14,
    image: asusROGg16,
    description:
      "High-end gaming laptop with a strong GPU and modern premium design.",
    storage: "1TB SSD",
    ram: "16GB",
    stock: 15,
  },
  {
    id: 13,
    name: "Alienware 18 Area-51 Gaming Laptop",
    category: "Laptops",
    brand: "Alienware",
    price: 2349,
    image: alienware18,
    description:
      "Desktop-class gaming laptop built for premium graphics and extreme performance.",
    storage: "4TB SSD",
    ram: "64GB",
    stock: 13,
  },

  // PCS
  {
    id: 14,
    name: "Alienware Area-51 Gaming Desktop",
    category: "PCs",
    brand: "Alienware",
    price: 4199,
    discount: 10,
    image: alienwareDesktop,
    description:
      "Premium gaming desktop with powerful performance, advanced cooling, and futuristic design.",
    storage: "2TB SSD",
    ram: "64GB",
    stock: 23,
  },
  {
    id: 15,
    name: "Lenovo Legion Tower 7i",
    category: "PCs",
    brand: "Lenovo",
    price: 2499,
    image: legionTower7i,
    description:
      "Modern gaming desktop designed for strong graphics and smooth gameplay.",
    storage: "1TB SSD",
    ram: "32GB",
    stock: 6,
  },
  {
    id: 16,
    name: "HP Omen 45L Gaming Desktop",
    category: "PCs",
    brand: "HP",
    price: 2799,
    discount: 9,
    image: hpOmen45L,
    description:
      "Powerful gaming desktop with excellent airflow and premium components.",
    storage: "2TB SSD",
    ram: "32GB",
    stock: 14,
  },
  {
    id: 17,
    name: "Custom RTX 5090 Gaming PC",
    category: "PCs",
    brand: "Custom Build",
    price: 3499,
    image: rtx5090pc,
    description:
      "High-end custom gaming PC built for top-level gaming and content creation.",
    storage: "2TB SSD",
    ram: "32GB",
    stock: 12,
  },

  // TABLETS
  {
    id: 18,
    name: "iPad Air M4",
    category: "Tablets",
    brand: "Apple",
    price: 799,
    discount: 11,
    image: ipadAirM4,
    description:
      "Current iPad Air model powered by M4 for work, study, and creative productivity.",
    storage: "128GB",
    ram: "8GB",
    stock: 21,
  },
  {
    id: 19,
    name: "iPad Pro M4",
    category: "Tablets",
    brand: "Apple",
    price: 1099,
    image: ipadAirM4,
    description:
      "High-performance iPad Pro designed for advanced creative and professional work.",
    storage: "256GB",
    ram: "8GB",
    stock: 7,
  },
  {
    id: 20,
    name: "Samsung Galaxy Tab S10 Ultra",
    category: "Tablets",
    brand: "Samsung",
    price: 1199,
    discount: 13,
    image: tabS10Ultra,
    description:
      "Premium Samsung tablet with a large display and flagship-level productivity features.",
    storage: "256GB",
    ram: "12GB",
    stock: 16,
  },
  {
    id: 21,
    name: "Lenovo Tab Extreme",
    category: "Tablets",
    brand: "Lenovo",
    price: 799,
    image: lenovoTabExtreme,
    description:
      "Large-screen tablet for media, multitasking, and everyday productivity.",
    storage: "256GB",
    ram: "8GB",
    stock: 19,
  },
];

export default products;