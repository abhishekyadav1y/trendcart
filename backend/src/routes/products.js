import { Router } from 'express';
import { products } from '../data/products.js';

const router = Router();

// GET /api/products
router.get('/', (req, res) => {
  const { category, q } = req.query;
  let list = products;

  if (category && category !== 'all') {
    list = list.filter((p) => p.category === category);
  }
  if (q) {
    list = list.filter((p) => p.name.toLowerCase().includes(String(q).toLowerCase()));
  }

  res.json({ ok: true, products: list });
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ ok: false, error: 'Product not found.' });
  res.json({ ok: true, product });
});

export default router;
