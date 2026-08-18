import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/admin.js';

const router = Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ ok: false, error: 'Email and password are required.' });
  if (email.toLowerCase() !== String(process.env.ADMIN_EMAIL || '').toLowerCase() || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'Invalid admin credentials.' });
  }
  const token = jwt.sign({ role: 'admin', email }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ ok: true, token, admin: { email, role: 'admin' } });
});

router.get('/stats', requireAdmin, async (req, res) => {
  const [orders, customers, paid, revenue] = await Promise.all([
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.count({ where: { status: 'paid' } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: 'paid' } }),
  ]);
  res.json({ ok: true, stats: { orders, customers, paidOrders: paid, revenue: revenue._sum.total || 0 } });
});

router.get('/orders', requireAdmin, async (req, res) => {
  const q = String(req.query.q || '').trim();
  const status = String(req.query.status || '').trim();
  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [
        { id: { contains: q, mode: 'insensitive' } },
        { user: { identifier: { contains: q, mode: 'insensitive' } } },
        { user: { name: { contains: q, mode: 'insensitive' } } },
      ] } : {}),
    },
    include: { user: true, items: true, payment: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  res.json({ ok: true, orders });
});

router.patch('/orders/:id/status', requireAdmin, async (req, res) => {
  const allowed = ['pending_payment', 'paid', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  const { status } = req.body || {};
  if (!allowed.includes(status)) return res.status(400).json({ ok: false, error: 'Invalid order status.' });
  const order = await prisma.order.update({ where: { id: req.params.id }, data: { status }, include: { user: true, items: true, payment: true } });
  res.json({ ok: true, order });
});

router.get('/customers', requireAdmin, async (req, res) => {
  const customers = await prisma.user.findMany({
    include: { _count: { select: { orders: true } }, orders: { where: { status: 'paid' }, select: { total: true } } },
    orderBy: { createdAt: 'desc' },
  });
  const result = customers.map((c) => ({
    id: c.id, name: c.name, identifier: c.identifier, createdAt: c.createdAt,
    orders: c._count.orders, spent: c.orders.reduce((sum, o) => sum + o.total, 0),
  }));
  res.json({ ok: true, customers: result });
});

export default router;
