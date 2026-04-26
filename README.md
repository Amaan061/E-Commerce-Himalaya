# Himalaya Book Store — E-Commerce Platform

A full-stack e-commerce bookstore built with Next.js 16, Express, and PostgreSQL.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|----------------------------------------|
| Frontend  | Next.js 16 · React · TypeScript · Tailwind CSS v4 |
| Backend   | Node.js · Express                       |
| Database  | PostgreSQL 15                           |
| Payment   | Razorpay (demo/test mode)              |
| State     | Zustand (cart + auth)                  |

---

## Project Structure

```
project-dc/
├── backend/                  # Express API
│   ├── src/
│   │   ├── db/               # schema.sql, seed.sql, pg pool
│   │   ├── middleware/       # auth.js, adminAuth.js
│   │   ├── routes/           # auth, books, orders, users, payment, admin
│   │   └── index.js
│   └── package.json
├── frontend/                 # Next.js 16 app
│   ├── src/
│   │   ├── app/              # App Router pages
│   │   ├── components/       # UI, layout, books, cart, admin
│   │   ├── lib/              # API client, utils
│   │   ├── store/            # Zustand stores
│   │   └── types/            # TypeScript interfaces
│   └── package.json
├── docker-compose.yml        # PostgreSQL
└── README.md
```

---

## Quick Start

### 1. Start PostgreSQL

```bash
docker-compose up -d
```

This creates a PostgreSQL database and automatically runs the schema + seed SQL.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your settings (defaults work with Docker)
npm install
npm run dev
```

Backend runs on **http://localhost:5000**

### 3. Frontend

```bash
cd frontend
# .env.local is already configured for local dev
npm install
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
DATABASE_URL=postgresql://himalaya:himalaya_secret@localhost:5432/himalaya_bookstore
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d

# Cloudinary (optional — for image uploads)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Razorpay (demo mode — leave as-is for testing)
RAZORPAY_KEY_ID=rzp_test_dummy
RAZORPAY_KEY_SECRET=dummy_secret

FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_dummy
```

---

## Demo Credentials

| Role     | Email                        | Password   |
|----------|------------------------------|------------|
| Admin    | admin@himalayabooks.com      | password   |
| Customer | (register via /auth/register)| —          |

---

## Demo Coupon Codes

| Code         | Discount                       |
|--------------|--------------------------------|
| HIMALAYA10   | 10% off (min ₹500 order)      |
| WELCOME50    | ₹50 flat off (min ₹300)       |
| BOOKS20      | 20% off (min ₹1000 order)     |

---

## Features

### Customer Features
- **Homepage** — Hero section, featured books, genre browsing, promo banner
- **Book Catalog** — Search, filter (genre, price, availability), sort, grid/list view, pagination
- **Book Detail** — Zoomable image, full details, reviews & ratings, related books
- **Shopping Cart** — Quantity management, coupon codes, real-time totals
- **Checkout** — Shipping address form, Razorpay integration (demo), order placement
- **Order Tracking** — Live status tracker, status history timeline, estimated delivery
- **User Account** — Orders, wishlist, addresses, profile settings

### Admin Features
- **Dashboard** — Sales stats, revenue chart (30-day bar graph), low-stock alerts, top books
- **Book Management** — Add/edit/delete books, full form with all fields
- **Order Management** — View all orders, update status via dropdown, filter by status
- **Inventory** — Stock levels, inline stock editing, low-stock highlighting
- **Customers** — View all customers, order history, total spent

---

## API Endpoints

### Public
```
GET  /api/books              Books list (search, filter, paginate)
GET  /api/books/featured     Featured books
GET  /api/books/genres       All genres
GET  /api/books/:id          Single book with reviews
GET  /api/books/:id/reviews  Book reviews
GET  /api/orders/track/:num  Track order by number
```

### Authenticated
```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
PUT  /api/auth/profile
PUT  /api/auth/change-password

POST /api/orders             Create order
GET  /api/orders             My orders
GET  /api/orders/:id         Order detail

GET  /api/users/addresses    Saved addresses
POST /api/users/addresses    Add address
GET  /api/users/wishlist     Wishlist
POST /api/users/wishlist/:id Add to wishlist

POST /api/payment/create-order   Create Razorpay order
POST /api/payment/verify         Verify payment
POST /api/payment/validate-coupon Validate coupon
```

### Admin Only
```
GET  /api/admin/dashboard
GET  /api/admin/books
POST /api/admin/books
PUT  /api/admin/books/:id
DELETE /api/admin/books/:id

GET  /api/admin/orders
GET  /api/admin/orders/:id
PUT  /api/admin/orders/:id/status

GET  /api/admin/inventory
PUT  /api/admin/inventory/:bookId

GET  /api/admin/customers
GET  /api/admin/customers/:id
```

---

## Payment (Razorpay Demo)

Payment runs in **demo mode** — no real charges. The flow:
1. Order is created in DB
2. A dummy Razorpay order ID is generated
3. Payment is auto-verified (signature check is skipped)
4. Order status updates to `processing`

To enable real payments: add your Razorpay credentials to `.env` and implement proper signature verification in `backend/src/routes/payment.js`.

---

## Database Schema

Key tables: `users`, `books`, `genres`, `orders`, `order_items`, `reviews`, `wishlists`, `coupons`, `addresses`, `stock_history`, `order_status_history`

See [backend/src/db/schema.sql](backend/src/db/schema.sql) for the full schema.

---

## Seed Data

24 popular books across 15 genres, 3 coupon codes, and 1 admin user are seeded automatically when the Docker container starts.
