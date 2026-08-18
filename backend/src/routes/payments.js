import { Router } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../lib/prisma.js';
const router = Router();
function getRazorpayClient() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}
router.post('/razorpay/order', requireAuth, async (req, res) => {
  const { orderId } = req.body || {};
  const order = await prisma.order.findFirst({ where: { id: orderId, user: { identifier: req.user.identifier } }, include: { user: true } });
  if (!order) return res.status(404).json({ ok: false, error: 'Order not found.' });
  const client = getRazorpayClient();
  if (!client) return res.json({ ok: true, demo: true, razorpayOrderId: `demo_order_${Date.now()}`, amount: order.total * 100, currency: 'INR', keyId: null });
  const rzpOrder = await client.orders.create({ amount: order.total * 100, currency: 'INR', receipt: order.id });
  await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzpOrder.id } });
  await prisma.payment.upsert({ where: { orderId: order.id }, update: { razorpayOrderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency, status: 'created', email: order.user.identifier.includes('@') ? order.user.identifier : null, contact: /^\d{10}$/.test(order.user.identifier) ? order.user.identifier : null }, create: { orderId: order.id, razorpayOrderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency, email: order.user.identifier.includes('@') ? order.user.identifier : null, contact: /^\d{10}$/.test(order.user.identifier) ? order.user.identifier : null } });
  res.json({ ok: true, demo: false, razorpayOrderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency, keyId: process.env.RAZORPAY_KEY_ID });
});
router.post('/razorpay/verify', requireAuth, async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!process.env.RAZORPAY_KEY_SECRET) return res.status(400).json({ ok: false, error: 'Razorpay keys not configured on the server.' });
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  if (expected !== razorpay_signature) return res.status(400).json({ ok: false, error: 'Signature verification failed.' });
  const order = await prisma.order.findFirst({ where: { id: orderId, user: { identifier: req.user.identifier } } });
  if (!order) return res.status(404).json({ ok: false, error: 'Order not found.' });
  let method = null, email = null, contact = null;
  try {
    const payment = await getRazorpayClient().payments.fetch(razorpay_payment_id);
    method = payment.method || null; email = payment.email || null; contact = payment.contact || null;
  } catch (err) { console.warn('Could not fetch Razorpay payment details:', err.message); }
  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: { status: 'paid' } }),
    prisma.payment.upsert({ where: { orderId: order.id }, update: { razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, signatureVerified: true, status: 'paid', method, email, contact, amount: order.total * 100, currency: 'INR' }, create: { orderId: order.id, razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, signatureVerified: true, status: 'paid', method, email, contact, amount: order.total * 100, currency: 'INR' } }),
  ]);
  res.json({ ok: true });
});
export default router;
