// Creates the tables, loads the starter menu and creates an admin account.
// Run with:  npm run db:setup
// Safe to run more than once: it skips dishes if the menu already has some,
// and updates the admin's password if the admin already exists.
import { closePool } from './db.js';
import { setupDatabase, upsertAdmin } from './setup.js';

try {
  for (const line of await setupDatabase()) console.log(line);

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    await upsertAdmin({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    console.log(`✓ Admin account ready: ${ADMIN_EMAIL}`);
  } else {
    console.log('• No ADMIN_EMAIL / ADMIN_PASSWORD in .env, so no admin account was created');
  }
} catch (err) {
  console.error('✗ Database setup failed:', err.message);
  process.exitCode = 1;
} finally {
  await closePool();
}
