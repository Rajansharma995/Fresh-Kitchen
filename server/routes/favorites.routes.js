import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import { isPositiveInt } from '../validate.js';

const router = Router();
router.use(requireAuth);

// GET /api/favorites  → list of favourite dish ids
router.get('/', async (req, res) => {
  const rows = await query('SELECT food_id FROM favorites WHERE user_id = $1 ORDER BY created_at', [req.user.id]);
  res.json({ foodIds: rows.map((row) => row.food_id) });
});

// PUT /api/favorites/:foodId  → add (doing it twice is harmless)
router.put('/:foodId', async (req, res) => {
  const foodId = Number(req.params.foodId);
  if (!isPositiveInt(foodId)) return res.status(400).json({ error: 'Invalid dish id.' });
  const [food] = await query('SELECT id FROM foods WHERE id = $1', [foodId]);
  if (!food) return res.status(404).json({ error: 'Dish not found.' });
  await query(
    'INSERT INTO favorites (user_id, food_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.user.id, foodId]
  );
  res.status(204).end();
});

// DELETE /api/favorites/:foodId  → remove
router.delete('/:foodId', async (req, res) => {
  const foodId = Number(req.params.foodId);
  if (!isPositiveInt(foodId)) return res.status(400).json({ error: 'Invalid dish id.' });
  await query('DELETE FROM favorites WHERE user_id = $1 AND food_id = $2', [req.user.id, foodId]);
  res.status(204).end();
});

export default router;
