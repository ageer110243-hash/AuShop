// -----------------------------------------------------------------------
// database/seed.js — run with: npm run db:seed
//
// This does what seed.sql can't: create the admin account with a REAL
// bcrypt hash (generated using the exact same bcrypt library and salt
// rounds the running app uses for every other password).
//
// Safe to re-run — it skips anything that already exists.
// -----------------------------------------------------------------------
require("dotenv").config();
const bcrypt = require("bcryptjs");
const { pool } = require("../src/config/database");

const CATEGORIES = [
  { name: "Men", slug: "men", image_url: "/uploads/categories/men.png" },
  { name: "Women", slug: "women", image_url: "/uploads/categories/women.png" },
  { name: "Kids", slug: "kids", image_url: "/uploads/categories/kids.png" },
  // No bundled image for this one — upload one from the admin panel
  // (Categories → edit "Electronics" → choose image) whenever you like.
  { name: "Electronics", slug: "electronics", image_url: null },
];

// One level of subcategories under each top-level category — a sensible
// breakdown for a fashion store. Add more the same way from the admin
// panel (Categories → the "+" button on a category card).
const SUBCATEGORIES = [
  // Men
  { name: "Shirts", slug: "men-shirts", parentSlug: "men" },
  { name: "T-Shirts", slug: "men-tshirts", parentSlug: "men" },
  { name: "Jeans", slug: "men-jeans", parentSlug: "men" },
  { name: "Jackets", slug: "men-jackets", parentSlug: "men" },
  { name: "Footwear", slug: "men-footwear", parentSlug: "men" },
  // Women
  { name: "Dresses", slug: "women-dresses", parentSlug: "women" },
  { name: "Tops", slug: "women-tops", parentSlug: "women" },
  { name: "Jeans", slug: "women-jeans", parentSlug: "women" },
  { name: "Footwear", slug: "women-footwear", parentSlug: "women" },
  { name: "Accessories", slug: "women-accessories", parentSlug: "women" },
  // Kids
  { name: "Boys", slug: "kids-boys", parentSlug: "kids" },
  { name: "Girls", slug: "kids-girls", parentSlug: "kids" },
  { name: "Infants & Toddlers", slug: "kids-infants", parentSlug: "kids" },
  { name: "Footwear", slug: "kids-footwear", parentSlug: "kids" },
  { name: "Accessories", slug: "kids-accessories", parentSlug: "kids" },
  // Electronics
  { name: "Mobiles", slug: "electronics-mobiles", parentSlug: "electronics" },
  { name: "Laptops & Computers", slug: "electronics-laptops", parentSlug: "electronics" },
  { name: "Audio", slug: "electronics-audio", parentSlug: "electronics" },
  { name: "Cameras", slug: "electronics-cameras", parentSlug: "electronics" },
  { name: "Wearables", slug: "electronics-wearables", parentSlug: "electronics" },
];

// Sample products now go straight into a subcategory instead of the
// top-level category, so category → subcategory browsing has real
// products to show right away for every category, not just Kids.
const PRODUCTS_BY_CATEGORY_SLUG = {
  "men-jackets": [
    { name: "Classic Denim Jacket", price: 49.99, old_price: null, stock: 30, rating: 4.5, image_url: "/uploads/products/product-1.png", featured: true },
  ],
  "men-footwear": [
    { name: "Leather Sneakers", price: 89.99, old_price: 119.99, stock: 18, rating: 4.8, image_url: "/uploads/products/product-2.png", featured: true },
  ],
  "women-dresses": [
    { name: "Floral Summer Dress", price: 39.99, old_price: null, stock: 25, rating: 4.3, image_url: "/uploads/products/product-3.png", featured: false },
  ],
  "women-accessories": [
    { name: "Silk Scarf", price: 24.99, old_price: 34.99, stock: 40, rating: 4.6, image_url: "/uploads/products/product-4.png", featured: false },
  ],
  "kids-boys": [
    { name: "Kids Cotton T-Shirt", price: 14.99, old_price: null, stock: 60, rating: 4.7, image_url: "/uploads/products/product-5.png", featured: true },
  ],
  "kids-footwear": [
    { name: "Kids Rain Boots", price: 22.99, old_price: 27.99, stock: 22, rating: 4.4, image_url: "/uploads/products/product-6.png", featured: false },
  ],
  "electronics-wearables": [
    { name: "Smart Watch", price: 79.99, old_price: 99.99, stock: 35, rating: 4.5, image_url: "/uploads/products/watch1.png", featured: true },
  ],
};

const ADMIN = {
  name: "Admin",
  email: "admin@aushop.com",
  password: "Admin@123", // change this after first login in a real deployment
  role: "admin",
};

async function seedCategories() {
  const categoryIds = {};
  for (const cat of CATEGORIES) {
    const [existing] = await pool.query("SELECT id FROM categories WHERE slug = ?", [cat.slug]);
    if (existing.length > 0) {
      categoryIds[cat.slug] = existing[0].id;
      console.log(`↷ Category "${cat.name}" already exists, skipping`);
      continue;
    }
    const [result] = await pool.query(
      "INSERT INTO categories (name, slug, image_url) VALUES (?, ?, ?)",
      [cat.name, cat.slug, cat.image_url]
    );
    categoryIds[cat.slug] = result.insertId;
    console.log(`✅ Created category "${cat.name}"`);
  }

  // Subcategories — inserted after their parents so we already know each
  // parent's id. Extends the same categoryIds map (keyed by slug) so
  // seedProducts can drop products straight into a subcategory too.
  for (const sub of SUBCATEGORIES) {
    const [existing] = await pool.query("SELECT id FROM categories WHERE slug = ?", [sub.slug]);
    if (existing.length > 0) {
      categoryIds[sub.slug] = existing[0].id;
      console.log(`↷ Subcategory "${sub.name}" already exists, skipping`);
      continue;
    }
    const parentId = categoryIds[sub.parentSlug];
    const [result] = await pool.query(
      "INSERT INTO categories (name, slug, image_url, parent_id) VALUES (?, ?, ?, ?)",
      [sub.name, sub.slug, sub.image_url || null, parentId]
    );
    categoryIds[sub.slug] = result.insertId;
    console.log(`   ↳ Created subcategory "${sub.name}" under "${sub.parentSlug}"`);
  }

  return categoryIds;
}

async function seedProducts(categoryIds) {
  for (const [slug, products] of Object.entries(PRODUCTS_BY_CATEGORY_SLUG)) {
    for (const product of products) {
      const [existing] = await pool.query("SELECT id FROM products WHERE name = ?", [product.name]);
      if (existing.length > 0) {
        console.log(`↷ Product "${product.name}" already exists, skipping`);
        continue;
      }
      await pool.query(
        `INSERT INTO products (name, price, old_price, category_id, stock, rating, image_url, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [product.name, product.price, product.old_price, categoryIds[slug], product.stock, product.rating, product.image_url, product.featured]
      );
      console.log(`✅ Created product "${product.name}"`);
    }
  }
}

async function seedAdmin() {
  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [ADMIN.email]);
  if (existing.length > 0) {
    console.log(`↷ Admin account already exists, skipping`);
    return;
  }
  const hashedPassword = await bcrypt.hash(ADMIN.password, 10);
  await pool.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [
    ADMIN.name,
    ADMIN.email,
    hashedPassword,
    ADMIN.role,
  ]);
  console.log(`✅ Created admin account — email: ${ADMIN.email} / password: ${ADMIN.password}`);
  console.log(`   ⚠️  Change this password after your first login.`);
}

async function run() {
  console.log("🌱 Seeding database...\n");
  try {
    const categoryIds = await seedCategories();
    await seedProducts(categoryIds);
    await seedAdmin();
    console.log("\n🎉 Seeding complete!");
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
  } finally {
    await pool.end();
  }
}

run();
