// API tests that run against a real PostgreSQL database.
// They only run when TEST_DATABASE_URL is set, and they DELETE ALL DATA in that database,
// so always point it at a separate, empty test database – never at your real Neon database.
//   TEST_DATABASE_URL="postgresql://..." npm test
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';

const TEST_DB = process.env.TEST_DATABASE_URL;

describe.skipIf(!TEST_DB)('Fresh Kitchen API', () => {
  let app, query, closePool;
  const address = {
    firstName: 'Test', lastName: 'User', email: 'test@example.com', street: '1 George St',
    city: 'Sydney', state: 'NSW', postcode: '2000', country: 'Australia', phone: '0400 000 000',
  };

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB;
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long';
    ({ query, closePool } = await import('../server/db.js'));
    const { setupDatabase } = await import('../server/setup.js');
    await query('DROP TABLE IF EXISTS favorites, order_items, orders, foods, users CASCADE');
    await setupDatabase();
    ({ default: app } = await import('../server/app.js'));
  });

  beforeEach(async () => {
    await query('TRUNCATE favorites, order_items, orders, users RESTART IDENTITY CASCADE');
  });

  afterAll(async () => closePool?.());

  const register = (email = 'sam@example.com') =>
    request(app).post('/api/auth/register').send({ name: 'Sam', email, password: 'password123' });

  const makeAdmin = async () => {
    const { upsertAdmin } = await import('../server/setup.js');
    await upsertAdmin({ email: 'boss@example.com', password: 'admin-password' });
    const res = await request(app).post('/api/auth/login').send({ email: 'boss@example.com', password: 'admin-password' });
    return res.body.token;
  };

  it('lists the seeded menu', async () => {
    const res = await request(app).get('/api/foods');
    expect(res.status).toBe(200);
    expect(res.body.foods).toHaveLength(32);
    expect(res.body.foods[0]).toMatchObject({ id: 1, name: 'Greek salad', price: 12, category: 'Salad' });
  });

  it('registers, rejects duplicates, and logs in', async () => {
    const first = await register();
    expect(first.status).toBe(201);
    expect(first.body.user).toEqual({ id: 1, name: 'Sam', email: 'sam@example.com', role: 'customer' });
    expect(first.body.user.password_hash).toBeUndefined();

    expect((await register()).status).toBe(409);

    const wrong = await request(app).post('/api/auth/login').send({ email: 'sam@example.com', password: 'nope-nope' });
    expect(wrong.status).toBe(401);

    const ok = await request(app).post('/api/auth/login').send({ email: 'SAM@example.com', password: 'password123' });
    expect(ok.status).toBe(200);
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${ok.body.token}`);
    expect(me.body.user.email).toBe('sam@example.com');
  });

  it('stores passwords hashed, never in plain text', async () => {
    await register();
    const [row] = await query('SELECT password_hash FROM users WHERE email = $1', ['sam@example.com']);
    expect(row.password_hash).not.toContain('password123');
    expect(row.password_hash).toMatch(/^\$2[aby]\$/);
  });

  it('requires sign-in to place an order', async () => {
    const res = await request(app).post('/api/orders').send({});
    expect(res.status).toBe(401);
  });

  it('prices orders on the server and applies promo codes', async () => {
    const { body: { token } } = await register();
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        // Greek salad $12 x2, Veg salad $18 x1, plus a fake price the server must ignore
        items: [{ foodId: 1, quantity: 2, price: 0.01 }, { foodId: 2, quantity: 1 }],
        address, paymentMethod: 'Cash on delivery', promoCode: 'fresh10',
      });
    expect(res.status).toBe(201);
    expect(res.body.order).toMatchObject({
      subtotal: 42, discount: 4.2, deliveryFee: 2, amount: 39.8, promoCode: 'FRESH10', status: 'Food Processing',
    });
    expect(res.body.order.items).toEqual([
      { foodId: 1, name: 'Greek salad', price: 12, quantity: 2 },
      { foodId: 2, name: 'Veg salad', price: 18, quantity: 1 },
    ]);

    const mine = await request(app).get('/api/orders/mine').set('Authorization', `Bearer ${token}`);
    expect(mine.body.orders).toHaveLength(1);
  });

  it('rejects bad orders', async () => {
    const { body: { token } } = await register();
    const send = (body) => request(app).post('/api/orders').set('Authorization', `Bearer ${token}`).send(body);
    const base = { items: [{ foodId: 1, quantity: 1 }], address, paymentMethod: 'Cash on delivery' };
    expect((await send({ ...base, items: [] })).status).toBe(400);
    expect((await send({ ...base, items: [{ foodId: 1, quantity: -3 }] })).status).toBe(400);
    expect((await send({ ...base, items: [{ foodId: 9999, quantity: 1 }] })).status).toBe(409);
    expect((await send({ ...base, promoCode: 'FREEFOOD' })).status).toBe(400);
    expect((await send({ ...base, address: { ...address, postcode: 'abc' } })).status).toBe(400);
  });

  it("keeps users' orders private from each other", async () => {
    const { body: a } = await register('a@example.com');
    const { body: b } = await register('b@example.com');
    await request(app).post('/api/orders').set('Authorization', `Bearer ${a.token}`)
      .send({ items: [{ foodId: 3, quantity: 1 }], address, paymentMethod: 'Card on delivery' });
    const res = await request(app).get('/api/orders/mine').set('Authorization', `Bearer ${b.token}`);
    expect(res.body.orders).toEqual([]);
  });

  it('adds and removes favourites', async () => {
    const { body: { token } } = await register();
    const auth = { Authorization: `Bearer ${token}` };
    await request(app).put('/api/favorites/5').set(auth).expect(204);
    await request(app).put('/api/favorites/5').set(auth).expect(204); // twice is fine
    await request(app).put('/api/favorites/7').set(auth).expect(204);
    expect((await request(app).get('/api/favorites').set(auth)).body.foodIds).toEqual([5, 7]);
    await request(app).delete('/api/favorites/5').set(auth).expect(204);
    expect((await request(app).get('/api/favorites').set(auth)).body.foodIds).toEqual([7]);
  });

  it('blocks customers from admin routes', async () => {
    const { body: { token } } = await register();
    const res = await request(app).get('/api/admin/orders').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lets admins manage dishes and order status', async () => {
    const adminToken = await makeAdmin();
    const admin = { Authorization: `Bearer ${adminToken}` };

    const created = await request(app).post('/api/admin/foods').set(admin)
      .send({ name: 'Mango Lassi', description: 'Cold yoghurt drink', price: 6.5, category: 'Desserts', image: '/food/food_9.png' });
    expect(created.status).toBe(201);
    const id = created.body.food.id;

    const hidden = await request(app).put(`/api/admin/foods/${id}`).set(admin)
      .send({ ...created.body.food, available: false });
    expect(hidden.body.food.available).toBe(false);
    const menu = await request(app).get('/api/foods');
    expect(menu.body.foods.some((f) => f.id === id)).toBe(false);

    const { body: { token } } = await register();
    const order = await request(app).post('/api/orders').set('Authorization', `Bearer ${token}`)
      .send({ items: [{ foodId: 1, quantity: 1 }], address, paymentMethod: 'Cash on delivery' });
    const updated = await request(app).patch(`/api/admin/orders/${order.body.order.id}/status`).set(admin)
      .send({ status: 'Out for Delivery' });
    expect(updated.body.order.status).toBe('Out for Delivery');
    const bad = await request(app).patch(`/api/admin/orders/${order.body.order.id}/status`).set(admin).send({ status: 'Eaten' });
    expect(bad.status).toBe(400);

    const stats = await request(app).get('/api/admin/stats').set(admin);
    expect(stats.body.stats).toMatchObject({ totalOrders: 1, revenue: 14, openOrders: 1, customers: 1, dishes: 33 });

    await request(app).delete(`/api/admin/foods/${id}`).set(admin).expect(204);
  });
});
