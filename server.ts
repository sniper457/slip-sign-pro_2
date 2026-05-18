import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  
  /**
   * Port must be 3000 for this environment.
   * All dev servers MUST be configured to run on port 3000.
   */
  const PORT = 3000;
  const HOST = '0.0.0.0';

  const isProduction = process.env.NODE_ENV === 'production';

  // API routes could go here
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  if (!isProduction) {
    // Vite middleware for development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve from dist
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Slip Sign Pro server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
