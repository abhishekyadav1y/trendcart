import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { products } from '../data/products.js';

const router = Router();

// Create order
router.post('/', requireAuth, async (req, res) => {
  const {
    items,
    address,
    landmark,
    city,
    state,
    pincode,
    alternateNumber,
  } = req.body || {};

  if (
    !Array.isArray(items) ||
    !items.length ||
    !address ||
    !landmark ||
    !city ||
    !state ||
    !pincode
  ) {
    return res.status(400).json({
      ok: false,
      error: 'Complete delivery details are required.',
    });
  }

  let total = 0;
  const lines = [];

  for (const { productId, qty } of items) {
    const product = products.find((p) => p.id === productId);

    if (!product) {
      return res.status(400).json({
        ok: false,
        error: `Unknown product ${productId}.`,
      });
    }

    if (qty < 1 || qty > product.stock) {
      return res.status(400).json({
        ok: false,
        error: `Invalid quantity for ${product.name}.`,
      });
    }

    total += product.price * qty;

    lines.push({
      productId,
      name: product.name,
      price: product.price,
      qty,
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      identifier: req.user.identifier,
    },
  });

  if (!user) {
    return res.status(401).json({
      ok: false,
      error: 'Customer account not found.',
    });
  }

  const orderId = `ORD-${Date.now()}`;

  const order = await prisma.order.create({
    data: {
      id: orderId,
      userId: user.id,
      total,

      address,
      landmark,
      city,
      state,
      pincode,
      alternateNumber: alternateNumber || null,

      status: 'pending_payment',

      items: {
        create: lines,
      },

      tracking: {
        create: {
          status: 'pending_payment',
          message: 'Order placed and waiting for payment.',
        },
      },
    },

    include: {
      items: true,
      user: true,
      tracking: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
  });

  res.status(201).json({
    ok: true,
    order,
  });
});

// Customer orders
router.get('/', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: {
      identifier: req.user.identifier,
    },
  });

  if (!user) {
    return res.json({
      ok: true,
      orders: [],
    });
  }

  const orders = await prisma.order.findMany({
    where: {
      userId: user.id,
    },

    include: {
      items: true,
      payment: true,

      tracking: {
        orderBy: {
          createdAt: 'asc',
        },
      },
    },

    orderBy: {
      createdAt: 'desc',
    },
  });

  res.json({
    ok: true,
    orders,
  });
});

export default router;