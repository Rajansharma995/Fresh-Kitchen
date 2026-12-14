import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { query } from './db.js';

// Creates the tables and loads the starter menu if the menu is empty.
// Returns a short log of what it did.
export const setupDatabase = async () => {
  const log = [];
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  const dishes = JSON.parse(await readFile(new URL('./seed-data.json', import.meta.url), 'utf8'));

  await query(schema);
  log.push('✓ Tables ready');

  const [{ count }] = await query('SELECT COUNT(*)::int AS count FROM foods');
  if (count === 0) {
    for (const dish of dishes) {
      await query(
        'INSERT INTO foods (name, description, price, category, image) VALUES ($1, $2, $3, $4, $5)',
        [dish.name, dish.description, dish.price, dish.category, dish.image]
      );
    }
    log.push(`✓ Added ${dishes.length} dishes`);
  } else {
    log.push(`• Menu already has ${count} dishes, skipping`);
  }
  return log;
};

// Creates the admin account, or resets its password if it already exists.
export const upsertAdmin = async ({ name = 'Admin', email, password }) => {
  if (!email || !password) throw new Error('Admin email and password are required');
  if (password.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters');
  const hash = await bcrypt.hash(password, 10);
  await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin'`,
    [name, email.toLowerCase().trim(), hash]
  );
};
