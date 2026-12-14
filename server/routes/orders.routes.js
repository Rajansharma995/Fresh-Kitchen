import { Router } from 'express';
import { query, withTransaction } from '../db.js';
import { requireAuth } from '../auth.js';
import { cleanAddress, isPositiveInt, validateAddress } from '../validate.js';
import { DELIVERY_FEE, PROMO_CODES, getDiscount } from '../../src/utils/promo.js';

const router = Router();
router.use(requireAuth);

const PAYMENT_METHODS = ['Cash on delivery', 'Card on delivery'];
const round2 = (n) => Math.round(n * 100) / 100;

// Shared SQL: an order plus its items as a JSON array, in the shape the frontend uses.
export const ORDER_SELECT = `
  SELECT o.id, o.user_id AS "userId", o.subtotal, o.discount, o.delivery_fee AS "deliveryFee",
         o.amount, o.promo_code AS "promoCode", o.payment_method AS "paymentMethod",
         o.address, o.status, o.created_at AS "createdAt",
         COALESCE(json_agg(json_build_object(
           'foodId', oi.food_id, 'name', oi.name, 'price', oi.price, 'quantity', oi.quantity
         ) ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id`;

// POST /api/orders  { items: [{ foodId, quantity }], address, paymentMethod, promoCode }
router.post('/', async (req, res) => {
  const { items, address, paymentMethod, promoCode } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Your cart is empty.' });
  if (items.length > 50) return res.status(400).json({ error: 'Too many items in one order.' });
  for (const item of items) {
    if (!isPositiveInt(item?.foodId) || !isPositiveInt(item?.quantity) || item.quantity > 50) {
      return res.status(400).json({ error: 'Invalid item in cart.' });
    }
  }
  const addressError = validateAddress(address);
  if (addressError) return res.status(400).json({ error: addressError });
  if (!PAYMENT_METHODS.includes(paymentMethod)) return res.status(400).json({ error: 'Choose a payment method.' });
  const code = typeof promoCode === 'string' && promoCode.trim() ? promoCode.trim().toUpperCase() : null;
  if (code && !PROMO_CODES[code]) return res.status(400).json({ error: 'That promo code is not valid.' });

  // Look up the real prices in the database. Never trust prices sent by the browser.
  const ids = [...new Set(items.map((item) => item.foodId))];
  const foods = await query('SELECT id, name, price FROM foods WHERE id = ANY($1) AND available = TRUE', [ids]);
  const byId = new Map(foods.map((food) => [food.id, food]));
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length) {
    return res.status(409).json({ error: 'Some dishes in your cart are no longer available. Please review your cart.', missing });
  }

  // Merge duplicate lines, then total everything up on the server.
  const quantities = new Map();
  for (const item of items) quantities.set(item.foodId, (quantities.get(item.foodId) || 0) + item.quantity);
  const lines = [...quantities].map(([foodId, quantity]) => ({ ...byId.get(foodId), quantity }));
  const subtotal = round2(lines.reduce((sum, line) => sum + line.price * line.quantity, 0));
  const discount = round2(getDiscount(code, subtotal));
  const amount = round2(subtotal - discount + DELIVERY_FEE);

  // Save the order and all its items together: if anything fails, nothing is saved.
  const orderId = await withTransaction(async (client) => {
    const { rows: [order] } = await client.query(
      `INSERT INTO orders (user_id, subtotal, discount, delivery_fee, amount, promo_code, payment_method, address)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [req.user.id, subtotal, discount, DELIVERY_FEE, amount, code, paymentMethod, cleanAddress(address)]
    );
    for (const line of lines) {
      await client.query(
        'INSERT INTO order_items (order_id, food_id, name, price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [order.id, line.id, line.name, line.price, line.quantity]
      );
    }
    return order.id;
  });

  const [order] = await query(`${ORDER_SELECT} WHERE o.id = $1 GROUP BY o.id`, [orderId]);
  res.status(201).json({ order });
});

// GET /api/orders/mine  → the signed-in user's orders, newest first
router.get('/mine', async (req, res) => {
  const orders = await query(
    `${ORDER_SELECT} WHERE o.user_id = $1 GROUP BY o.id ORDER BY o.created_at DESC`,
    [req.user.id]
  );
  res.json({ orders });
});

export default router;
