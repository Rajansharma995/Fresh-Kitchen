import pg from 'pg';

// Postgres returns NUMERIC columns as strings to avoid losing precision.
// Prices here are small money values, so convert them to JS numbers.
pg.types.setTypeParser(1700, (value) => parseFloat(value));

let pool;

// One shared connection pool, created on first use.
// On Vercel each serverless function instance reuses it between requests.
export const getPool = () => {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set. Add it to your .env file (local) or Vercel environment variables.');
    }
    const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
    pool = new pg.Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: true },
      max: 5,
    });
  }
  return pool;
};

// Small helper: run a parameterised query and return the rows.
// Always pass user input as params ($1, $2...) – never build SQL with string concatenation.
export const query = async (text, params = []) => {
  const result = await getPool().query(text, params);
  return result.rows;
};

// Run several queries inside one transaction (all succeed or all roll back).
export const withTransaction = async (fn) => {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
};
