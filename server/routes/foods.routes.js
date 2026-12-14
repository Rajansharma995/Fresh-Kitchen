import { Router } from 'express';
import { query } from '../db.js';
import { isPositiveInt } from '../validate.js';

const router = Router();

export const FOOD_COLUMNS = 'id, name, description, price, category, image, available';

// GET /api/foods  → all dishes currently available
router.get('/', async (_req, res) => {
  const foods = await query(`SELECT ${FOOD_COLUMNS} FROM foods WHERE available = TRUE ORDER BY id`);
  // Menu changes rarely: let browsers and Vercel's CDN cache it briefly.
  res.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  res.json({ foods });
});

// GET /api/foods/:id  → one dish
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!isPositiveInt(id)) return res.status(400).json({ error: 'Invalid dish id.' });
  const [food] = await query(`SELECT ${FOOD_COLUMNS} FROM foods WHERE id = $1`, [id]);
  if (!food) return res.status(404).json({ error: 'Dish not found.' });
  res.json({ food });
});

export default router;
