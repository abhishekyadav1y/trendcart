# TrendCart Backend

A small **Node.js + Express** API that gives the TrendCart frontend real:
- OTP login (email out of the box, SMS via Twilio optional)
- Product catalog
- Order creation
- Razorpay payment order + signature verification

Storage is a single JSON file (via `lowdb`) — no database server to install.
Swap `src/utils/db.js` for MongoDB/Postgres later without touching the routes.

---

## 1. Setup

```bash
cd trendcart-backend
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `JWT_SECRET` — any long random string
- `SMTP_*` — for real OTP emails (see below)
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — from your Razorpay dashboard (optional to start)

Run it:

```bash
npm run dev      # auto-restarts on file changes
# or
npm start
```

Server runs at `http://localhost:5000`. Check it's alive:

```bash
curl http://localhost:5000/api/health
```

---

## 2. Sending real OTP emails

The easiest option is Gmail SMTP with an **App Password** (not your normal password):

1. Google Account → Security → 2-Step Verification → App passwords
2. Generate one, put it in `.env` as `SMTP_PASS`, your Gmail address as `SMTP_USER` and `SMTP_FROM`

Any other SMTP provider (SendGrid, Mailgun, your host's SMTP) works too —
just change `SMTP_HOST`/`SMTP_PORT`.

If `.env` has no SMTP config, the server doesn't crash — it just logs the
OTP to the console so you can still test locally.

### SMS OTP (optional)
`src/utils/sms.js` supports Twilio. Run `npm install twilio`, fill in the
`TWILIO_*` vars in `.env`, and mobile-number logins will get real SMS. Without
it, mobile OTPs are also just logged to the console.

---

## 3. API reference

| Method | Route | Auth | Body | Notes |
|---|---|---|---|---|
| GET | `/api/health` | – | – | Liveness check |
| POST | `/api/otp/send` | – | `{ identifier, name }` | `identifier` = 10-digit mobile or email |
| POST | `/api/otp/verify` | – | `{ identifier, otp }` | Returns `{ token, user }` on success |
| GET | `/api/products` | – | – | Optional `?category=` `?q=` query params |
| GET | `/api/products/:id` | – | – | |
| POST | `/api/orders` | ✅ Bearer token | `{ items:[{productId,qty}], address }` | Creates an order, returns it |
| GET | `/api/orders` | ✅ Bearer token | – | Current user's orders |
| POST | `/api/payments/razorpay/order` | ✅ Bearer token | `{ orderId }` | Creates a Razorpay order (or a demo stand-in if keys aren't set) |
| POST | `/api/payments/razorpay/verify` | ✅ Bearer token | `{ orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature }` | Verifies payment signature, marks order paid |

Send the JWT from `/api/otp/verify` as `Authorization: Bearer <token>` on
protected routes.

---

## 4. Wiring this into the React frontend

The frontend currently simulates everything in the browser
(`src/utils/otp.js`, the demo Razorpay/Stripe stubs in `CheckoutModal.jsx`).
To connect it to this backend:

1. Add to the frontend's `.env`:
   ```
   VITE_API_URL=http://localhost:5000
   ```
2. Replace `src/utils/otp.js`'s two functions with fetch calls:
   ```js
   export async function sendOtp(identifier, name) {
     const res = await fetch(`${import.meta.env.VITE_API_URL}/api/otp/send`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ identifier, name }),
     });
     return res.json();
   }

   export async function verifyOtp(identifier, otp) {
     const res = await fetch(`${import.meta.env.VITE_API_URL}/api/otp/verify`, {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ identifier, otp }),
     });
     return res.json(); // { ok, token, user }
   }
   ```
3. In `AuthContext.jsx`, store the returned `token` alongside the user, and
   send it as `Authorization: Bearer <token>` on `/api/orders` and
   `/api/payments/*` calls from `CheckoutModal.jsx`.
4. In `CheckoutModal.jsx`, replace `payWithRazorpay()`'s body with:
   ```js
   // 1. create the order in your backend
   const orderRes = await fetch(`${API_URL}/api/orders`, {
     method: 'POST',
     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
     body: JSON.stringify({ items, address }),
   }).then(r => r.json());

   // 2. create a Razorpay order for it
   const rzp = await fetch(`${API_URL}/api/payments/razorpay/order`, {
     method: 'POST',
     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
     body: JSON.stringify({ orderId: orderRes.order.id }),
   }).then(r => r.json());

   // 3. open Razorpay Checkout with rzp.razorpayOrderId, rzp.amount, rzp.keyId
   // 4. on success, POST the returned razorpay_* fields to /api/payments/razorpay/verify
   ```

---

## 5. Deployment

Any Node host works: Render, Railway, Fly.io, a VPS, or a serverless
adapter for Vercel/Netlify functions. Steps are the same everywhere:

1. Set the same environment variables from `.env` in your host's dashboard.
2. `npm install && npm start`.
3. Point the frontend's `VITE_API_URL` at your deployed backend URL, and
   set `CLIENT_URL` in the backend's env to your deployed frontend URL (for
   CORS).

**Note on the JSON-file database:** it works for a demo or low-traffic
store, but isn't safe for concurrent writes at scale, and most serverless
hosts wipe the filesystem between deploys/restarts. For production, swap
`src/utils/db.js` for a real database (MongoDB Atlas or Postgres are both
easy to get running with a small `db.js` rewrite — the rest of the routes
don't need to change much since they only touch `db.data.<collection>`).

---

## License

Demo project — customize freely.
