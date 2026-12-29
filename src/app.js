import express from 'express';
import studentRoutes from './routes/student.routes.js';
import pool from './db/pool.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

// Healthcheck endpoint

app.use(express.json());

// Healthcheck endpoint — verifies both process and PostgreSQL reachability
app.get('/healthcheck', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (err) {
    console.error('[ERROR] Healthcheck DB check failed:', err.message);
    return res.status(503).json({ status: 'error', db: 'unreachable' });
  }
});

// Versioned student routes
app.use('/api/v1/students', studentRoutes);


// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});


// Centralized error handler (handles malformed JSON and unexpected errors)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  console.error('[ERROR]', {
    method: req.method,
    url: req.originalUrl,
    message: err.message,
  });

  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal server error' : err.message,
  });
});

import { fileURLToPath } from 'node:url';

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  app.listen(port, () => {
    console.log(`[INFO] Server running on http://localhost:${port}`);
  });
}

export default app;
