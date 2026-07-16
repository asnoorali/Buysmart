# Buysmart — Fashion E-Commerce Platform

A full-stack fashion e-commerce application: Next.js/TypeScript storefront + admin dashboard,
Express/MongoDB backend, JWT auth, Stripe payments, and a lightweight behavior-based recommendation
engine (search/view/wishlist history → personalized homepage).

**What's built and working:** authentication (register/login/verify/reset), product catalog with
search & filters, cart, coupons, Stripe checkout, order management, reviews & ratings, wishlist,
admin dashboard (products/orders/users/coupons/analytics), and a rules-based recommendation engine.

**What's intentionally not built yet:** the AI Virtual Try-On and photo-based body measurement
features from the original brief. Photorealistic garment-on-photo rendering needs a dedicated
image-generation pipeline (e.g. a diffusion model via a paid API) and is a separate integration —
see [Adding Virtual Try-On](#adding-virtual-try-on-later) below for how it plugs into this codebase.

---

## Project Structure

```
ecommerce-app/
├── backend/                 # Express API
│   ├── src/
│   │   ├── config/db.js         # MongoDB connection
│   │   ├── models/               # Mongoose schemas
│   │   ├── controllers/          # Route handlers / business logic
│   │   ├── routes/                # Express routers
│   │   ├── middleware/           # auth, error handling, validation
│   │   └── utils/                  # JWT, email, uploads, seed script
│   ├── .env.example
│   └── package.json
└── frontend/                # Next.js 14 (App Router) + TypeScript
    ├── src/
    │   ├── app/                    # Pages (App Router)
    │   ├── components/           # Navbar, ProductCard, etc.
    │   ├── redux/                  # Redux Toolkit store & slices
    │   ├── lib/api.ts               # Axios client
    │   └── types/                   # Shared TypeScript types
    ├── .env.local.example
    └── package.json
```

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Redux Toolkit, Framer Motion, Stripe.js
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT auth, Stripe, Nodemailer, Cloudinary
- **Security:** bcrypt password hashing, helmet, rate limiting, Mongo sanitization, XSS cleaning, role-based authorization

---

## Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A [Stripe](https://dashboard.stripe.com/register) account (test mode is fine)
- A [Cloudinary](https://cloudinary.com) account (for product image uploads — optional if you seed with hosted image URLs)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env: set MONGO_URI, JWT_SECRET, STRIPE_SECRET_KEY, CLOUDINARY_* etc.
npm run seed     # populates sample categories/products + an admin user
npm run dev       # starts on http://localhost:5000
```

Seeded admin login: `admin@fashionstore.com` / `Admin@12345`

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local: set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
npm run dev        # starts on http://localhost:3000
```

### 3. Stripe Webhook (for local dev)

```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
# copy the printed whsec_... into backend/.env as STRIPE_WEBHOOK_SECRET
```

---

## Database Schema (high level)

- **User** — auth fields, addresses[], wishlist[], recentlyViewed[], searchHistory[] (behavior data
  used by the recommendation engine), role (`customer`/`admin`)
- **Product** — images, price/discount, variants[] (size × color × stock × sku), reviews[], tags,
  rating aggregates
- **Category** — name, slug, gender
- **Cart** — one per user, items[] with product/variant/quantity, coupon code
- **Order** — snapshot of purchased items, shipping address, payment/order status history
- **Coupon** — percentage/fixed discount, usage limits, validity window

Full field definitions are in `backend/src/models/*.js`.

---

## API Overview

All routes are prefixed `/api`. Full list in `backend/src/routes/*.js`. Key groups:

| Group | Routes |
|---|---|
| Auth | `POST /auth/register`, `/login`, `/logout`, `/verify-email`, `/forgot-password`, `/reset-password` |
| Products | `GET /products` (search/filter/sort/paginate), `GET /products/:slug`, `GET /products/recommendations`, `POST /products/:id/reviews` |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `POST /cart/coupon` |
| Orders | `POST /orders`, `GET /orders/my-orders`, `PATCH /orders/:id/cancel` |
| Payments | `POST /payments/create-intent`, `POST /payments/webhook` (Stripe) |
| Admin | `GET /admin/dashboard`, `/admin/products`, `/admin/users`, `/coupons` |

---

## Recommendation Engine (current implementation)

`GET /api/products/recommendations` builds a personalized feed from a weighted signal blend of:
recently viewed products, wishlist items, and search history terms (brand/category frequency
counts), then backfills with trending/best-selling products. This is a solid, explainable v1 —
swapping in a proper collaborative-filtering or embedding-based model later is a drop-in
replacement inside `productController.getRecommendations`.

---

## Adding Virtual Try-On (later)

The brief's try-on feature needs to be built as its own module. Suggested approach:

1. **Frontend:** a "Try On" upload flow (already stubbed as a disabled button on the product page)
   that captures a photo via `<input type="file" capture>` or webcam.
2. **Body landmarks / size estimate:** run a pose-estimation model (e.g. MediaPipe Pose, TensorFlow.js)
   client-side or via a backend endpoint to estimate shoulder/chest/waist proportions, then map to
   size S–XXL using the brand's size chart (store size charts per-category in `Product`/`Category`).
3. **Photorealistic overlay:** send the user photo + selected garment image to an image-generation
   API (e.g. a virtual try-on–tuned diffusion model) and return the composited image. This is the
   piece that needs a paid third-party service — there isn't an open way to do this convincingly
   without one.
4. **New backend route:** `POST /api/tryon` — accepts the photo + product/variant, calls the
   image-gen provider, returns a signed URL to the result. Store results in Cloudinary alongside
   product images.

---

## Deployment

**Frontend (Vercel):**
1. Push this repo to GitHub.
2. Import the `frontend/` directory as a new Vercel project.
3. Set env vars: `NEXT_PUBLIC_API_URL` (your deployed backend URL), `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
4. Deploy.

**Backend (Render or Railway):**
1. Create a new Web Service from the `backend/` directory.
2. Build command: `npm install`. Start command: `npm start`.
3. Set all variables from `.env.example` (use your production Mongo URI, JWT secret, Stripe live keys, etc).
4. Add a Stripe webhook endpoint pointing to `https://your-backend-url/api/payments/webhook` in the
   Stripe dashboard, and set `STRIPE_WEBHOOK_SECRET` accordingly.
5. Update the frontend's `NEXT_PUBLIC_API_URL` to this backend's URL and redeploy the frontend.

**Database:** MongoDB Atlas free tier is sufficient to start. Whitelist your backend host's IP (or `0.0.0.0/0` for simplicity during setup).

**Images:** Cloudinary free tier handles product/avatar uploads out of the box once credentials are set.

---

## Security Notes

- Passwords hashed with bcrypt (12 rounds); JWTs signed with a server-only secret and also set as an httpOnly cookie.
- Rate limiting on all `/api` routes, with a stricter limiter on auth endpoints.
- Input sanitization against NoSQL injection (`express-mongo-sanitize`) and XSS (`xss-clean`).
- File uploads restricted by MIME type and size, streamed to Cloudinary (no writes to local disk).
- Role-based authorization middleware (`restrictTo('admin')`) protects all admin routes.
- Before going to production: rotate all secrets in `.env.example`, enable HTTPS end-to-end, and
  review Stripe webhook signature verification is wired to your live webhook secret.

## Known Limitations / Next Steps

- Virtual Try-On and AI body measurement are not implemented (see above).
- Image recognition search ("upload a photo of clothing you like") is not implemented — would need
  a CLIP-style embedding search over the product catalog.
- Recommendation engine is rules-based, not a trained ML model — a good v1, but not adaptive in the
  deep-learning sense described in the brief.
- No automated test suite yet (all backend routes were manually smoke-tested; add Jest/Supertest
  for CI).
- Email sending (verification, password reset, order confirmation) requires a real SMTP provider
  configured in `.env` — without it, those emails silently fail to send but the app still functions.
