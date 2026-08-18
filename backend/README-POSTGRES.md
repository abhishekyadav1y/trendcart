# TrendCart — PostgreSQL + Admin Panel setup

## 1. Create a PostgreSQL database

Create a database named `trendcart` locally or on your PostgreSQL provider.

Set `DATABASE_URL` in `backend/.env`:

`postgresql://postgres:YOUR_PASSWORD@localhost:5432/trendcart?schema=public`

## 2. Install backend dependencies

```bash
cd backend
npm install
```

## 3. Create the tables

```bash
npx prisma migrate dev --name init
```

For production, use:

```bash
npx prisma migrate deploy
```

## 4. Configure admin

In `backend/.env` set:

```env
ADMIN_EMAIL=admin@trendcart.local
ADMIN_PASSWORD=use-a-strong-password
```

The admin dashboard is available at:

`http://localhost:5173/admin`

## 5. Start backend and frontend

Terminal 1:

```bash
cd backend
npm run dev
```

Terminal 2:

```bash
npm install
npm run dev
```

## Payment data

The admin panel shows the Razorpay payment ID, Razorpay order ID, payment status, method (when Razorpay returns it), amount, currency, payment contact/email when available, and signature verification state.

TrendCart never stores card number, CVV, UPI PIN, or other sensitive payment credentials. Razorpay handles those.
