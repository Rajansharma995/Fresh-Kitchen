// Vercel turns every file in /api into a serverless function.
// vercel.json sends all /api/* requests here, and the Express app routes them.
import app from '../server/app.js';

export default app;
