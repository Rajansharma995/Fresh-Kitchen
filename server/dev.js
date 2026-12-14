// Local development API server. Vite (port 5173) forwards /api requests here.
import app from './app.js';

const port = Number(process.env.API_PORT) || 5050;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
