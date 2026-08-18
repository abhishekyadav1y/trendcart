# TrendCart Full Stack

This ZIP contains the React/Vite frontend and the Node/Express backend already connected.

## Folder structure

- `src/` — frontend
- `backend/` — Express API
- `.env.example` — frontend API URL
- `backend/.env.example` — backend configuration

## Run it

### Terminal 1 — backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

On macOS/Linux use `cp .env.example .env` instead of `copy`.

Backend: http://localhost:5000

Check:
http://localhost:5000/api/health

### Terminal 2 — frontend

From the project root:

```bash
npm install
copy .env.example .env
npm run dev
```

On macOS/Linux:

```bash
cp .env.example .env
npm run dev
```

Frontend: Vite will show its local URL, normally http://localhost:5173.

## What is connected

- Products are loaded from `GET /api/products`.
- OTP login uses `POST /api/otp/send` and `POST /api/otp/verify`.
- JWT is stored by the frontend and sent as `Authorization: Bearer ...`.
- Checkout creates an internal order with `POST /api/orders`.
- Razorpay order creation uses `POST /api/payments/razorpay/order`.
- Live Razorpay payments are verified by `POST /api/payments/razorpay/verify`.
- Without Razorpay keys, local demo mode completes without charging.

## OTP local testing

If SMTP/Twilio is not configured, the backend prints the generated OTP in the backend terminal. Use that OTP in the frontend.

## Razorpay

For real payments, add test keys to `backend/.env`:

```env
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
```

Never put `RAZORPAY_KEY_SECRET` in the frontend `.env`.

## Customer login persistence
After OTP verification, the customer account is created in `backend/src/data/db.json` and the JWT session is persisted in browser localStorage. Refreshing the page should keep the customer logged in. If you intentionally log out, both the account session token and cached user session are removed from the browser; the customer record remains in the backend database.
