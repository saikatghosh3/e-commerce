<div align="center">

# 🛒 Elite Store

**A full-stack e-commerce platform built with the Next.js App Router — featuring a complete storefront, secure checkout, and a powerful admin panel.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-e-commerce--rosy--seven--24.vercel.app-22c55e?style=for-the-badge&logo=vercel&logoColor=white)](https://e-commerce-rosy-seven-24.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GitHub-saikatghosh3%2Fe--commerce-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/saikatghosh3/e-commerce)
![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

</div>

---

## 📸 Preview

<div align="center">

<img src="public/images/storefront-homepage.png" alt="Elite Store homepage showing the storefront hero and featured content" width="100%">

*Homepage — storefront hero, promotions, and shopping benefits*

<img src="public/images/storefront-catalog.png" alt="Elite Store product catalog showing product categories and shopping controls" width="100%">

*Product catalog — categories, filters, and product listings*

</div>

---

## 🌐 Live Links

| Resource | Link |
| --- | --- |
| 🌍 **Live Site** | [e-commerce-rosy-seven-24.vercel.app](https://e-commerce-rosy-seven-24.vercel.app) |
| 📦 **Source Code** | [github.com/saikatghosh3/e-commerce](https://github.com/saikatghosh3/e-commerce) |
| 🛍️ **Storefront** | [Live Demo → /products](https://e-commerce-rosy-seven-24.vercel.app/products) |
| 🔐 **Admin Panel** | [Live Demo → /admin/login](https://e-commerce-rosy-seven-24.vercel.app/admin/login) |

---

## 🧭 Overview

Elite Store is a production-ready e-commerce web application tailored for the Bangladeshi market (BDT pricing, local payment methods, Bangla/English UI). It ships with:

- A **customer-facing storefront** — browsing, search, cart, wishlist, promo codes, reviews, checkout, and order tracking.
- A **full admin panel** — dashboard analytics, product & category management, order fulfillment, refund handling, promo codes, advertisements, users, reviews, and site settings.
- An **API layer** built on Next.js Route Handlers with validation, rate limiting, and JWT-based authorization.

The entire stack is unified in a single Next.js codebase and deployed on **Vercel** with **MongoDB Atlas** as the database.

---

## ✨ Features

### 🛍️ Storefront
- **Product Catalog** — category listing, keyword search, sorting, discounts, stock awareness, and bulk product loading for the cart.
- **Product Details** — image gallery, discount badges, ratings & reviews, and related products.
- **Smart Cart** — persistent client-side cart with quantity controls, stale-item pruning, promo-code validation, and free shipping over ৳5,000.
- **Wishlist** — save products for later, synced to the account.
- **Checkout** — address book, order summary, **Cash on Delivery** and **SSLCommerz** online payment, with server-side total recalculation.
- **Order Lifecycle** — order success page, **track order** by order number, my-orders history, cancel & refund requests.
- **Promo Codes** — validate discount codes at cart & checkout with min-order, expiry, and usage-limit rules.
- **Reviews & Ratings** — per-product reviews with verified purchases.
- **Content Sections** — hero slider, trust badges, featured/best-selling sections, advertisement slots, FAQ, WhatsApp contact button.

### 🔐 Authentication & Security
- Customer registration/login **separate from** admin login (role-guarded).
- Passwords hashed with **bcrypt**, stateless **JWT** sessions.
- **Rate limiting** on login, payment initiation, and sensitive endpoints.
- **Zod** schema validation on all critical API inputs.
- Secrets kept in environment variables — never exposed to the client bundle.

### 🛠️ Admin Panel
- **Dashboard** — sales analytics & charts (Recharts).
- **Products** — create, edit, delete, image upload (Sharp).
- **Categories, Advertisements, Promo Codes** — full CRUD.
- **Orders** — status management, **refunds** workflow.
- **Users, Reviews, Site Settings** — moderation and configuration.
- **Admin-only API protection** via `requireAdmin` middleware.

### 📱 UI / UX
- Fully **responsive** — desktop header, mobile bottom navigation, and a slide-in side cart.
- Modern design system with **Tailwind CSS 4**, Radix UI primitives, and Lucide icons.
- Toast notifications, global loading states, and graceful 404/error pages.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework** | Next.js 16 (App Router, Server & Client Components, Route Handlers) |
| **UI** | React 19, Tailwind CSS 4, Radix UI, Lucide React, Embla Carousel |
| **State** | Redux Toolkit (auth), React state + localStorage (cart/wishlist) |
| **Database** | MongoDB with Mongoose ODM |
| **Auth** | JWT (httpOnly flow), bcryptjs, role-based access (user/admin) |
| **Forms & Validation** | React Hook Form, Zod |
| **Payments** | SSLCommerz (sandbox gateway) + Cash on Delivery |
| **Media** | Sharp for server-side image processing |
| **Deployment** | Vercel, Vercel Analytics |

---

## 📦 Dependencies

**Core:** `next` · `react` · `react-dom` · `mongoose` · `mongodb`

**Auth & Security:** `jsonwebtoken` · `bcryptjs` · `zod` · custom rate-limiting

**State & Data:** `@reduxjs/toolkit` · `react-redux` · `axios`

**Forms:** `react-hook-form` · `@hookform/resolvers`

**UI:** `tailwindcss` · `@radix-ui/*` · `lucide-react` · `embla-carousel-react` · `clsx` · `tailwind-merge` · `class-variance-authority` · `sonner` · `react-hot-toast` · `next-themes`

**Charts & Utilities:** `recharts` · `date-fns` · `sharp` · `react-to-print` · `@vercel/analytics`

<details>
<summary><b>Full dependency list</b> (from <code>package.json</code>)</summary>

```json
"@hookform/resolvers", "@radix-ui/react-*", "@reduxjs/toolkit",
"@vercel/analytics", "axios", "bcryptjs", "clsx", "date-fns",
"dotenv", "embla-carousel-react", "jsonwebtoken", "lucide-react",
"mongodb", "mongoose", "next", "next-themes", "react", "react-dom",
"react-hook-form", "react-hot-toast", "react-redux", "react-to-print",
"recharts", "sharp", "sonner", "tailwind-merge", "zod"
```

</details>

---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- **Node.js** 18.18+ (20+ recommended)
- A **MongoDB** database (local or MongoDB Atlas)
- _(Optional)_ SSLCommerz sandbox credentials for online payments

### 1. Clone the repository

```bash
git clone https://github.com/saikatghosh3/e-commerce.git
cd e-commerce
```

### 2. Install dependencies

```bash
npm install
# or
pnpm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```bash
# Database
MONGODB_URI=your_mongodb_connection_string

# Auth
JWT_SECRET=your_random_secret_string

# App URL (used for payment callbacks)
NEXT_PUBLIC_API_URL=http://localhost:3000

# SSLCommerz (optional — sandbox credentials)
SSL_COMMERZ_STORE_ID=your_store_id
SSL_COMMERZ_STORE_PASSWORD=your_store_password
```

> ⚠️ Never commit `.env.local` or share these values publicly. They are already git-ignored.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — the storefront is live locally.

### 5. Production build

```bash
npm run build
npm start
```

---

## 🧩 Project Structure

```
├── app/
│   ├── (storefront)/          # Home, products, cart, checkout, wishlist…
│   ├── admin/                 # Admin panel pages (dashboard, orders, users…)
│   ├── auth/                  # Login / register
│   ├── api/                   # Route Handlers (auth, orders, payment, admin…)
│   └── track-order/ profile/ order-success/ …
├── components/                # Header, Footer, ProductCard, home sections, ui/
├── lib/                       # db, auth, cart, rate-limit, validate, redux
├── models/                    # Mongoose schemas (User, Product, Order…)
├── public/                    # Static assets & product images
└── styles/                    # Global Tailwind styles
```

---

## 🧠 Why These Technologies?

| Choice | Reason |
| --- | --- |
| **Next.js App Router** | One codebase for UI + API routes, server-side data fetching for SEO-friendly product pages, and zero-config Vercel deployment. |
| **MongoDB + Mongoose** | Flexible schema for evolving catalog/promo/order models; Atlas gives a free, scalable cloud database. |
| **Tailwind CSS 4** | Utility-first styling keeps the design system consistent and the bundle lean without heavy component CSS. |
| **Radix UI** | Accessible, unstyled primitives (dialogs, menus, tooltips) that pair perfectly with Tailwind. |
| **Redux Toolkit** | Predictable global auth state hydrated across refreshes, with minimal boilerplate. |
| **Zod + React Hook Form** | Type-safe validation shared between client forms and API route handlers. |
| **JWT + bcrypt** | Stateless, scalable authentication with hardened password storage and admin/user role separation. |
| **SSLCommerz** | The most widely used payment gateway in Bangladesh — supports cards, mobile banking, and internet banking. |
| **Vercel** | Instant git-based previews, edge delivery, and first-class Next.js support. |

---

## 🧗 Challenges Faced & Solved

### 1. **Cart showing phantom items & wrong totals**
**Problem:** The cart read raw `localStorage` entries, but some product IDs no longer existed in the database. Rows silently disappeared while the summary still charged a delivery fee on a ৳0 subtotal.
**Solution:** After bulk-fetching products, invalid entries are now **pruned from both state and storage** (same as checkout), and the shipping fee is only applied when the subtotal is greater than zero.

### 2. **Keeping server-side totals trustworthy**
**Problem:** Totals computed on the client could be tampered with before placing an order.
**Solution:** The payment/order API **recalculates subtotal, shipping, promo discount, and grand total on the server** from the product database — the client amount is never trusted.

### 3. **Separating admin and customer auth**
**Problem:** A single login endpoint let admin accounts slip into the customer storefront.
**Solution:** Distinct `/auth/login` and `/auth/admin-login` flows, plus a `requireAdmin` guard on every admin API route; admin sessions are rejected at checkout by design.

### 4. **Brute-force & abuse protection**
**Problem:** Login and payment endpoints were open to scripted attacks.
**Solution:** Built an in-memory **rate limiter** keyed by IP and user (e.g., 5 login attempts / 15 min, 10 payment initiations / min) with proper 429 responses.

### 5. **Stale cache vs. fresh catalog data**
**Problem:** Product lists and cart pricing needed to stay fast *and* accurate.
**Solution:** A lightweight cache helper for hot catalog reads, a dedicated `/api/products/bulk` endpoint for N-in-one cart resolution, and client-side pruning whenever the catalog changes.

### 6. **Responsive UX across breakpoints**
**Problem:** Dense product/cart layouts broke on mobile.
**Solution:** Mobile bottom nav, slide-in side cart, responsive grid/flex layouts, and image optimization via `sharp` + Next.js image pipeline.

### 7. **Bangla/English mixed UI consistency**
**Problem:** Bilingual labels and BDT currency formatting had to stay consistent everywhere.
**Solution:** Shared currency helpers (`৳` formatting) and centralized copy components (toasts, empty states) used across cart, checkout, and order tracking.

---

## 🔗 Relevant Links

- 🌍 **Live Application:** https://e-commerce-rosy-seven-24.vercel.app
- 📂 **GitHub Repository:** https://github.com/saikatghosh3/e-commerce
- ▲ **Deployment Platform:** [Vercel](https://vercel.com)
- 🗄️ **Database:** [MongoDB Atlas](https://www.mongodb.com/atlas)
- 💳 **Payment Gateway:** [SSLCommerz](https://sslcommerz.com) (Sandbox)

---

## 📄 License

This project is private/personal software. All rights reserved by the author.

---

<div align="center">

**Built with ❤️ using Next.js, MongoDB & Tailwind CSS**

⭐ Star the repo if you find it helpful!

</div>
