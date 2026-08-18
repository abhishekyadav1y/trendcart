// Same demo catalog as the frontend, now served from the backend so the
// React app can eventually fetch GET /api/products instead of the local
// src/data/products.js file. Replace with real DB-backed data as needed.

const dealEnd = (hours) => Date.now() + hours * 60 * 60 * 1000;

export const products = [
  { id: 'p1', name: 'Oversized Denim Jacket', category: 'fashion', price: 1899, mrp: 3299, image: 'https://picsum.photos/seed/trendcart-jacket/500/500', stock: 6, rating: 4.5, dealEndsAt: dealEnd(5), tag: 'Trending' },
  { id: 'p2', name: 'Wireless ANC Headphones', category: 'electronics', price: 2499, mrp: 4999, image: 'https://picsum.photos/seed/trendcart-headphones/500/500', stock: 3, rating: 4.7, dealEndsAt: dealEnd(2), tag: 'Hurry! Only 3 left' },
  { id: 'p3', name: 'Ceramic Table Lamp', category: 'home', price: 999, mrp: 1599, image: 'https://picsum.photos/seed/trendcart-lamp/500/500', stock: 14, rating: 4.3, dealEndsAt: dealEnd(10), tag: null },
  { id: 'p4', name: 'Matte Lipstick Combo (3pc)', category: 'beauty', price: 649, mrp: 1199, image: 'https://picsum.photos/seed/trendcart-lipstick/500/500', stock: 22, rating: 4.6, dealEndsAt: dealEnd(8), tag: 'Bestseller' },
  { id: 'p5', name: 'Chunky Sneakers', category: 'footwear', price: 2199, mrp: 3599, image: 'https://picsum.photos/seed/trendcart-sneakers/500/500', stock: 0, rating: 4.4, dealEndsAt: dealEnd(6), tag: null },
  { id: 'p6', name: 'Smart Fitness Band', category: 'electronics', price: 1299, mrp: 2299, image: 'https://picsum.photos/seed/trendcart-band/500/500', stock: 9, rating: 4.2, dealEndsAt: dealEnd(3), tag: 'Trending' },
  { id: 'p7', name: 'Boho Printed Kurti', category: 'fashion', price: 799, mrp: 1499, image: 'https://picsum.photos/seed/trendcart-kurti/500/500', stock: 17, rating: 4.1, dealEndsAt: dealEnd(12), tag: null },
  { id: 'p8', name: 'Cotton Bedsheet Set', category: 'home', price: 1149, mrp: 1999, image: 'https://picsum.photos/seed/trendcart-bedsheet/500/500', stock: 5, rating: 4.5, dealEndsAt: dealEnd(4), tag: 'Hurry! Only 5 left' },
  { id: 'p9', name: 'Leather Strap Watch', category: 'fashion', price: 1599, mrp: 2799, image: 'https://picsum.photos/seed/trendcart-watch/500/500', stock: 8, rating: 4.6, dealEndsAt: dealEnd(7), tag: null },
  { id: 'p10', name: 'Herbal Face Serum', category: 'beauty', price: 549, mrp: 899, image: 'https://picsum.photos/seed/trendcart-serum/500/500', stock: 30, rating: 4.4, dealEndsAt: dealEnd(9), tag: null },
  { id: 'p11', name: 'Running Sports Shoes', category: 'footwear', price: 1799, mrp: 2999, image: 'https://picsum.photos/seed/trendcart-running/500/500', stock: 11, rating: 4.3, dealEndsAt: dealEnd(6), tag: 'Trending' },
  { id: 'p12', name: 'Bluetooth Party Speaker', category: 'electronics', price: 1999, mrp: 3499, image: 'https://picsum.photos/seed/trendcart-speaker/500/500', stock: 2, rating: 4.5, dealEndsAt: dealEnd(1.5), tag: 'Hurry! Only 2 left' },
];
