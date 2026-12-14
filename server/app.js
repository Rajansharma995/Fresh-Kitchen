import express from 'express';
import authRoutes from './routes/auth.routes.js';
import foodRoutes from './routes/foods.routes.js';
import orderRoutes from './routes/orders.routes.js';
import favoriteRoutes from './routes/favorites.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/admin', adminRoutes);

// Unknown /api route
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

// Central error handler. Express 5 sends errors from async routes here automatically.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

export default app;
