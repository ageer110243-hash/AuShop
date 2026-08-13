# AU.SHOP — Backend API

A production-style REST API for the AU.SHOP e-commerce frontend, built with **Node.js, Express.js, and MySQL**.

---

## 🚀 Quick Start

```bash
cd server
npm install

# 1. Copy the environment template and fill in your MySQL credentials
cp .env.example .env

# 2. Create all database tables
npm run db:migrate

# 3. Load sample categories, products, and an admin account
npm run db:seed

# 4. Start the dev server (auto-restarts on file changes)
npm run dev
```

The API will be running at `http://localhost:5000`. Test it:

```bash
curl http://localhost:5000/api/health
```

**Seeded admin login:** `admin@aushop.com` / `Admin@123` (change this after first login).

---

## 📁 Folder Structure & What Each Part Does

```
server/
├── src/
│   ├── config/database.js       # MySQL connection pool — every model uses this
│   ├── controllers/             # Handle req/res. Call services. No SQL here.
│   ├── routes/                  # Map URLs + HTTP verbs → controller functions
│   ├── services/                # Business logic (auth, product, category, order)
│   ├── models/                  # All raw SQL queries live here — one file per table
│   ├── middleware/
│   │      auth.middleware.js    # JWT verification + admin-only route guard
│   │      error.middleware.js   # Central error handler (last middleware in app.js)
│   │      upload.middleware.js  # multer config for product/category images
│   ├── validations/             # Request body validation, per resource
│   ├── utils/                   # asyncHandler, apiResponse, AppError, JWT helpers
│   ├── uploads/                 # Uploaded images land here, served at /uploads/*
│   ├── app.js                   # Express app: middleware + routes (no server start)
│   └── server.js                # Entry point — starts the HTTP server
├── database/
│   ├── schema.sql                # Full table definitions (PK/FK/indexes/constraints)
│   ├── seed.sql                  # Sample categories/products (plain SQL)
│   ├── seed.js                   # Same seed data + admin user with a REAL bcrypt hash
│   └── migrate.js                # Runs schema.sql via Node (npm run db:migrate)
├── .env.example                  # Copy to .env and fill in real values
└── package.json
```

### Why this layered structure?

**Routes → Controllers → Services → Models** — each layer has exactly one job:

- **Routes** only wire up URLs to functions. No logic.
- **Controllers** read the request, call a service, send the response. No SQL, no business rules.
- **Services** hold the actual business logic (e.g. "check stock before creating an order," "hash the password before saving"). This is where you'd add things like sending a confirmation email later.
- **Models** are the only files that talk to MySQL directly.

This means: if you swap MySQL for another database later, you only touch `models/`. If a business rule changes, you only touch `services/`. Nothing else needs to know.

---

## 🗄️ Database Schema

6 tables: `users`, `categories`, `products`, `orders`, `order_items`, `reviews`.

Cart and Wishlist are **frontend-only** (kept in the browser via localStorage, see `ecom/src/context/CartContext.jsx` and `WishlistContext.jsx`) — they're temporary, per-device shopping state, not the kind of thing that needs a database table or a backend round-trip on every click.

Key design decisions:
- **`order_items.price`** stores the price *at the time of purchase* — so a later price change never rewrites order history.
- **Creating an order runs inside a MySQL transaction** (see `models/order.model.js`): the order, its line items, and stock deductions all succeed together or all roll back together.
- **Foreign keys use `ON DELETE CASCADE`** for reviews (removing a user or product cleans those up automatically), but **`ON DELETE RESTRICT`** for products→categories and order_items→products (you can't delete a category that still has products, or a product that's part of order history).

---

## 🔑 Authentication

JWT-based, sent as a Bearer token:

```
Authorization: Bearer <token>
```

- `POST /api/auth/register` and `POST /api/auth/login` return a token.
- Every protected route checks this token via the `protect` middleware.
- Admin-only routes additionally use `restrictTo("admin")`.
- There is **no public "register as admin" endpoint** — admin accounts are created via `database/seed.js` or directly by another admin, by design (a real storefront should never let anyone self-promote to admin).

---

## 📡 API Reference

All responses follow this shape:
```json
{ "success": true, "message": "...", "data": { } }
```

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a customer account |
| POST | `/api/auth/login` | Public | Log in, receive a JWT |
| GET | `/api/auth/me` | Logged in | Get the current user |

### Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List products (`?category=`, `?search=`, `?featured=true`, `?minPrice=`, `?maxPrice=`) |
| GET | `/api/products/search/:term` | Public | Search by name |
| GET | `/api/products/:id/related` | Public | Related products (`?limit=4`) |
| GET | `/api/products/:id` | Public | Single product |
| POST | `/api/products` | Admin | Create (multipart form, field `image`) |
| PUT | `/api/products/:id` | Admin | Update |
| DELETE | `/api/products/:id` | Admin | Delete |

### Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/categories` | Public | List all |
| GET | `/api/categories/:id` | Public | Single category |
| POST | `/api/categories` | Admin | Create |
| PUT | `/api/categories/:id` | Admin | Update |
| DELETE | `/api/categories/:id` | Admin | Delete |

> **Cart & Wishlist have no backend endpoints on purpose** — they live entirely in the browser (localStorage). See `ecom/src/context/CartContext.jsx` / `WishlistContext.jsx`.

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Logged in | Place an order `{ items: [{product_id, quantity}], shipping_address }` |
| GET | `/api/orders/my-orders` | Logged in | Your own order history |
| GET | `/api/orders/:id` | Owner or Admin | Single order |
| GET | `/api/orders` | Admin | All orders |
| PATCH | `/api/orders/:id/status` | Admin | Update status `{ status }` |

### Reviews
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/reviews/product/:productId` | Public | All reviews for a product |
| POST | `/api/reviews` | Logged in | Add a review `{ product_id, rating, comment }` (one per user per product) |
| PUT | `/api/reviews/:id` | Owner | Edit your review |
| DELETE | `/api/reviews/:id` | Owner/Admin | Delete a review |

---

## 🔌 Connecting Your React Frontend

Your frontend's `src/api/productService.js` currently reads from `localStorage`. To connect it to this real API, replace the function bodies with `fetch` calls to `http://localhost:5000/api/products` — the comment block at the top of that file already shows the exact pattern to follow. No other frontend file needs to change.

---

## 🛠️ Troubleshooting

- **"Failed to connect to MySQL"** — check `.env` credentials and that MySQL is running (`mysql -u root -p` should work from your terminal).
- **`bcrypt` fails to install** — it needs native build tools. If you hit issues, replace `bcrypt` with `bcryptjs` (pure JavaScript, same API, no native compilation) — just change the `require("bcrypt")` lines in `services/auth.service.js` and `database/seed.js`.
- **CORS errors from the frontend** — make sure `CLIENT_URL` in `.env` matches your frontend's exact URL (including port).
