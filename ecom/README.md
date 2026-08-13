# AU.SHOP — React E-Commerce Frontend

A modern, responsive e-commerce storefront built with React, React Router, and Tailwind CSS.
State is managed with plain React Context + Hooks (no Redux), and the code is structured so a
Node.js/Express + MongoDB backend can be plugged in later with minimal changes.

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build      # production build
npm run preview    # preview the production build
```

## Project structure

```
src/
  api/               API layer. Currently resolves local mock data — swap the
                      function bodies in productService.js for real fetch()
                      calls once your Express backend is live. No other file
                      needs to change.
  assets/            Images (hero banner, product photos, category photos).
  components/
    ui/              Small, generic building blocks used everywhere:
                      Button, StarRating, SectionHeading, EmptyState, Toast.
    layout/          Navbar and Footer.
    home/            Sections specific to the homepage:
                      HeroBanner, FeatureHighlights, CategoryShowcase.
    product/         ProductCard and ProductGrid, reused on Home, Shop,
                      and Wishlist pages.
  context/           App-wide state via React Context + Hooks:
                      CartContext, WishlistContext, ToastContext.
  data/              Local mock catalog (products.js, categories.js).
  pages/             One file per route: HomePage, ShopPage,
                      ProductDetailPage, CartPage, CheckoutPage,
                      WishlistPage, AboutPage, ContactPage.
  utils/             Small helpers, e.g. formatCurrency.js.
  App.jsx            Route definitions.
  main.jsx           App entry point — wraps <App /> with the context
                      providers (Toast, Cart, Wishlist).
  index.css          Tailwind import + design tokens (colors, radii,
                      shadows) used across the whole app.
```

## Design system

Colors, corner radii, and shadows are defined once in `src/index.css` using Tailwind v4's
`@theme` block (e.g. `--color-brand-500`, `--radius-card`, `--shadow-soft`). Change a value
there and it updates everywhere the matching class (`bg-brand-500`, `rounded-card`,
`shadow-soft`, …) is used — no need to hunt through every component.

## Connecting the MERN backend later

1. Build your Express API (e.g. `GET /api/products`, `GET /api/products/:id`).
2. In `src/api/productService.js`, replace the mock resolution with real `fetch()` calls
   against your API's base URL.
3. Everything else — pages, components, cart/wishlist logic — keeps working unchanged,
   since they only ever call the functions exported from `productService.js`.

The same pattern works for orders: once you have a `POST /api/orders` endpoint, call it from
`CheckoutPage.jsx`'s `handlePlaceOrder` function instead of only clearing the local cart.
