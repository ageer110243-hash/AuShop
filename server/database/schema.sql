-- =========================================================================
-- AU.SHOP — Database Schema (MySQL)
--
-- Run this once to create the database and all tables:
--   mysql -u root -p < database/schema.sql
--
-- Engine: InnoDB everywhere (required for foreign key support).
-- Charset: utf8mb4 (full Unicode support, including emoji).
-- =========================================================================

CREATE DATABASE IF NOT EXISTS au_shop_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE au_shop_db;

-- -------------------------------------------------------------------------
-- USERS
-- Stores both customers and admins — distinguished by `role`.
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL,
  password      VARCHAR(255)  NULL,            -- bcrypt hash; NULL for Google-only accounts
  google_id     VARCHAR(255)  NULL,            -- Google account's "sub" id, set for Sign in with Google
  role          ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
  phone         VARCHAR(20)   NULL,
  reset_token         VARCHAR(255) NULL,      -- forgot-password: random token, hashed before storing
  reset_token_expires  DATETIME     NULL,      -- forgot-password: token is only valid for a short window
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT uq_users_google_id UNIQUE (google_id)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- CATEGORIES
-- e.g. Men, Women, Kids — matches the frontend's category filter pills.
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  slug          VARCHAR(100) NOT NULL,          -- used in URLs, e.g. /shop?category=men
  image_url     VARCHAR(500) NULL,
  parent_id     INT          NULL,              -- NULL = top-level category; otherwise the id of its parent (one level of subcategories)
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uq_categories_slug UNIQUE (slug),
  INDEX idx_categories_parent (parent_id)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- PRODUCTS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(200)   NOT NULL,
  description   TEXT           NULL,
  price         DECIMAL(10, 2) NOT NULL,
  old_price     DECIMAL(10, 2) NULL,             -- optional, powers the discount badge
  category_id   INT            NOT NULL,
  stock         INT            NOT NULL DEFAULT 0,
  rating        DECIMAL(2, 1)  NOT NULL DEFAULT 0.0,
  image_url     VARCHAR(500)   NULL,
  featured      BOOLEAN        NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,        -- can't delete a category that still has products

  CONSTRAINT chk_products_price CHECK (price >= 0),
  CONSTRAINT chk_products_stock CHECK (stock >= 0),
  CONSTRAINT chk_products_rating CHECK (rating >= 0 AND rating <= 5),

  INDEX idx_products_category (category_id),     -- speeds up "filter by category"
  INDEX idx_products_name (name),                 -- speeds up search-by-name
  INDEX idx_products_featured (featured)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- ORDERS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id                 INT AUTO_INCREMENT PRIMARY KEY,
  user_id            INT NOT NULL,
  total_amount       DECIMAL(10, 2) NOT NULL,
  status             ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled')
                       NOT NULL DEFAULT 'pending',
  shipping_address   TEXT NOT NULL,
  payment_method     ENUM('cod', 'card') NOT NULL DEFAULT 'cod',
  payment_status     ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  stripe_payment_intent_id VARCHAR(255) NULL,   -- set only for card payments, links back to Stripe
  created_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,          -- deleting a user removes their orders

  CONSTRAINT chk_orders_total CHECK (total_amount >= 0),

  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- ORDER_ITEMS
-- Line items for each order. `price` is captured at order time so a later
-- price change on the product never rewrites order history.
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  order_id      INT NOT NULL,
  product_id    INT NOT NULL,
  quantity      INT NOT NULL,
  price         DECIMAL(10, 2) NOT NULL,          -- product price AT THE TIME of purchase

  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE ON UPDATE CASCADE,          -- deleting an order removes its line items

  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,         -- keep order history even if product changes

  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),

  INDEX idx_order_items_order (order_id),
  INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- REVIEWS
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  product_id    INT NOT NULL,
  rating        INT NOT NULL,
  comment       TEXT NULL,
  admin_reply   TEXT NULL,          -- admin's reply to this review, if any
  replied_at    TIMESTAMP NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_reviews_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,

  CONSTRAINT fk_reviews_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE ON UPDATE CASCADE,

  CONSTRAINT chk_reviews_rating CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT uq_reviews_user_product UNIQUE (user_id, product_id), -- one review per user per product

  INDEX idx_reviews_product (product_id)
) ENGINE=InnoDB;

-- -------------------------------------------------------------------------
-- ADMIN_SETTINGS
-- Single-row table (id is always 1) — store/profile/notification/theme
-- preferences the admin panel's Settings page edits. Everything the admin
-- panel shows must come from the real backend (not localStorage), same as
-- every other admin-editable screen.
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_settings (
  id                 INT PRIMARY KEY DEFAULT 1,
  store_name         VARCHAR(150) NOT NULL DEFAULT 'AU.SHOP',
  support_email      VARCHAR(150) NOT NULL DEFAULT 'ageer110243@gmail.com',
  currency           VARCHAR(10)  NOT NULL DEFAULT 'USD',
  store_description  TEXT NULL,
  profile_full_name  VARCHAR(100) NOT NULL DEFAULT 'Admin',
  profile_email      VARCHAR(150) NOT NULL DEFAULT 'admin@aushop.com',
  profile_role       VARCHAR(100) NOT NULL DEFAULT 'Store Owner',
  order_alerts       BOOLEAN NOT NULL DEFAULT TRUE,
  low_stock_alerts   BOOLEAN NOT NULL DEFAULT TRUE,
  weekly_reports     BOOLEAN NOT NULL DEFAULT FALSE,
  theme_mode         VARCHAR(20) NOT NULL DEFAULT 'light',
  theme_accent       VARCHAR(20) NOT NULL DEFAULT 'crimson',
  updated_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT chk_admin_settings_single_row CHECK (id = 1)
) ENGINE=InnoDB;

INSERT IGNORE INTO admin_settings (id) VALUES (1);

-- -------------------------------------------------------------------------
-- CONTACT_MESSAGES
-- Submissions from the storefront's "Contact Us" form. Public can create
-- one (no login required); admin can view/delete them.
-- -------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  subject       VARCHAR(200) NULL,
  message       TEXT NOT NULL,
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_contact_messages_created (created_at)
) ENGINE=InnoDB;
