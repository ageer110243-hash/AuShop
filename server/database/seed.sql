-- =========================================================================
-- Seed data for local development.
-- Run after schema.sql:
--   mysql -u root -p au_shop_db < database/seed.sql
--
-- Parent/category ids are resolved by slug via subqueries below instead of
-- hardcoded numbers — safe to re-run or reorder without breaking anything.
-- =========================================================================

USE au_shop_db;

-- Top-level categories (matches the frontend's category slugs exactly)
INSERT INTO categories (name, slug, image_url) VALUES
  ('Men', 'men', '/uploads/categories/men.png'),
  ('Women', 'women', '/uploads/categories/women.png'),
  ('Kids', 'kids', '/uploads/categories/kids.png'),
  ('Electronics', 'electronics', NULL); -- no bundled image; upload one from the admin panel

-- One level of subcategories under each top-level category.
INSERT INTO categories (name, slug, parent_id)
SELECT * FROM (
  SELECT 'Shirts' AS name, 'men-shirts' AS slug, (SELECT id FROM categories WHERE slug = 'men') AS parent_id UNION ALL
  SELECT 'T-Shirts', 'men-tshirts', (SELECT id FROM categories WHERE slug = 'men') UNION ALL
  SELECT 'Jeans', 'men-jeans', (SELECT id FROM categories WHERE slug = 'men') UNION ALL
  SELECT 'Jackets', 'men-jackets', (SELECT id FROM categories WHERE slug = 'men') UNION ALL
  SELECT 'Footwear', 'men-footwear', (SELECT id FROM categories WHERE slug = 'men') UNION ALL

  SELECT 'Dresses', 'women-dresses', (SELECT id FROM categories WHERE slug = 'women') UNION ALL
  SELECT 'Tops', 'women-tops', (SELECT id FROM categories WHERE slug = 'women') UNION ALL
  SELECT 'Jeans', 'women-jeans', (SELECT id FROM categories WHERE slug = 'women') UNION ALL
  SELECT 'Footwear', 'women-footwear', (SELECT id FROM categories WHERE slug = 'women') UNION ALL
  SELECT 'Accessories', 'women-accessories', (SELECT id FROM categories WHERE slug = 'women') UNION ALL

  SELECT 'Boys', 'kids-boys', (SELECT id FROM categories WHERE slug = 'kids') UNION ALL
  SELECT 'Girls', 'kids-girls', (SELECT id FROM categories WHERE slug = 'kids') UNION ALL
  SELECT 'Infants & Toddlers', 'kids-infants', (SELECT id FROM categories WHERE slug = 'kids') UNION ALL
  SELECT 'Footwear', 'kids-footwear', (SELECT id FROM categories WHERE slug = 'kids') UNION ALL
  SELECT 'Accessories', 'kids-accessories', (SELECT id FROM categories WHERE slug = 'kids') UNION ALL

  SELECT 'Mobiles', 'electronics-mobiles', (SELECT id FROM categories WHERE slug = 'electronics') UNION ALL
  SELECT 'Laptops & Computers', 'electronics-laptops', (SELECT id FROM categories WHERE slug = 'electronics') UNION ALL
  SELECT 'Audio', 'electronics-audio', (SELECT id FROM categories WHERE slug = 'electronics') UNION ALL
  SELECT 'Cameras', 'electronics-cameras', (SELECT id FROM categories WHERE slug = 'electronics') UNION ALL
  SELECT 'Wearables', 'electronics-wearables', (SELECT id FROM categories WHERE slug = 'electronics')
) AS subcats;

-- Sample products — each one goes straight into a subcategory (not the
-- top-level category) so category → subcategory browsing has real
-- products to show right away.
INSERT INTO products (name, description, price, old_price, category_id, stock, rating, image_url, featured) VALUES
  ('Classic Denim Jacket', 'Premium denim jacket with a modern tailored fit.', 49.99, NULL,
    (SELECT id FROM categories WHERE slug = 'men-jackets'), 30, 4.5, '/uploads/products/product-1.png', TRUE),
  ('Leather Sneakers', 'Handcrafted leather sneakers for everyday comfort.', 89.99, 119.99,
    (SELECT id FROM categories WHERE slug = 'men-footwear'), 18, 4.8, '/uploads/products/product-2.png', TRUE),
  ('Floral Summer Dress', 'Lightweight floral dress, perfect for warm days.', 39.99, NULL,
    (SELECT id FROM categories WHERE slug = 'women-dresses'), 25, 4.3, '/uploads/products/product-3.png', FALSE),
  ('Silk Scarf', 'Elegant silk scarf with a hand-finished edge.', 24.99, 34.99,
    (SELECT id FROM categories WHERE slug = 'women-accessories'), 40, 4.6, '/uploads/products/product-4.png', FALSE),
  ('Kids Cotton T-Shirt', 'Soft, breathable cotton t-shirt for all-day play.', 14.99, NULL,
    (SELECT id FROM categories WHERE slug = 'kids-boys'), 60, 4.7, '/uploads/products/product-5.png', TRUE),
  ('Kids Rain Boots', 'Waterproof rain boots with non-slip soles.', 22.99, 27.99,
    (SELECT id FROM categories WHERE slug = 'kids-footwear'), 22, 4.4, '/uploads/products/product-6.png', FALSE),
  ('Smart Watch', 'Fitness-tracking smart watch with a week-long battery life.', 79.99, 99.99,
    (SELECT id FROM categories WHERE slug = 'electronics-wearables'), 35, 4.5, '/uploads/products/watch1.png', TRUE);

-- Note: the admin user is NOT created here — plain SQL can't produce a
-- real bcrypt hash. Run `npm run db:seed` (database/seed.js) instead,
-- which hashes the password properly using the same bcrypt library the
-- rest of the app uses, then inserts everything (categories, products,
-- and the admin account) in one go.
