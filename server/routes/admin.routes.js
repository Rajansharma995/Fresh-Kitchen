import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';
import { ORDER_STATUSES, isPositiveInt, validateFood } from '../validate.js';
import { FOOD_COLUMNS } from './foods.routes.js';
import { ORDER_SELECT } from './orders.routes.js';

const router = Router();
router.use(requireAuth, requireAdmin);

const foodValues = (body) => [
  body.name.trim(), (body.description || '').trim(), body.price, body.category.trim(), body.image.trim(),
  body.available !== false,
];

// GET /api/admin/stats  → numbers for the dashboard cards
router.get('/stats', async (_req, res) => {
  const [stats] = await query(`
    SELECT
      (SELECT COUNT(*)::int FROM orders) AS "totalOrders",
      (SELECT COALESCE(SUM(amount), 0) FROM orders WHERE status <> 'Cancelled') AS revenue,
      (SELECT COUNT(*)::int FROM orders WHERE status IN ('Food Processing', 'Out for Delivery')) AS "openOrders",
      (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS customers,
      (SELECT COUNT(*)::int FROM foods) AS dishes`);
  stats.revenue = Number(stats.revenue);
  res.json({ stats });
});

// GET /api/admin/foods  → every dish, including hidden ones
router.get('/foods', async (_req, res) => {
  const foods = await query(`SELECT ${FOOD_COLUMNS} FROM foods ORDER BY id`);
  res.json({ foods });
});

// POST /api/admin/foods  → add a dish
router.post('/foods', async (req, res) => {
  const error = validateFood(req.body);
  if (error) return res.status(400).json({ error });
  const [food] = await query(
    `INSERT INTO foods (name, description, price, category, image, available)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${FOOD_COLUMNS}`,
    foodValues(req.body)
  );
  res.status(201).json({ food });
});

// PUT /api/admin/foods/:id  → edit a dish
router.put('/foods/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!isPositiveInt(id)) return res.status(400).json({ error: 'Invalid dish id.' });
  const error = validateFood(req.body);
  if (error) return res.status(400).json({ error });
  const [food] = await query(
    `UPDATE foods SET name = $1, description = $2, price = $3, category = $4, image = $5, available = $6
     WHERE id = $7 RETURNING ${FOOD_COLUMNS}`,
    [...foodValues(req.body), id]
  );
  if (!food) return res.status(404).json({ error: 'Dish not found.' });
  res.json({ food });
});

// DELETE /api/admin/foods/:id  → delete a dish (past orders keep their copy of the name and price)
router.delete('/foods/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!isPositiveInt(id)) return res.status(400).json({ error: 'Invalid dish id.' });
  const rows = await query('DELETE FROM foods WHERE id = $1 RETURNING id', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Dish not found.' });
  res.status(204).end();
});

// GET /api/admin/orders  → all orders with customer name, newest first
router.get('/orders', async (_req, res) => {
  const orders = await query(`
    SELECT x.*, u.name AS "customerName", u.email AS "customerEmail"
    FROM (${ORDER_SELECT} GROUP BY o.id) x
    JOIN users u ON u.id = x."userId"
    ORDER BY x."createdAt" DESC`);
  res.json({ orders });
});

// PATCH /api/admin/orders/:id/status  { status }
router.patch('/orders/:id/status', async (req, res) => {
  const id = Number(req.params.id);
  if (!isPositiveInt(id)) return res.status(400).json({ error: 'Invalid order id.' });
  const { status } = req.body || {};
  if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  const rows = await query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, status', [status, id]);
  if (!rows.length) return res.status(404).json({ error: 'Order not found.' });
  res.json({ order: rows[0] });
});

export default router;
