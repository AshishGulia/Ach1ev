import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { attachApiRoutes } from './server/app.js';

const envFiles = ['.env.local', '.env'].filter((file) =>
  fs.existsSync(path.resolve(process.cwd(), file))
);
if (envFiles.length > 0) {
  dotenv.config({ path: envFiles, override: true });
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

attachApiRoutes(app);

// Serve static raw HTML for /privacy-policy and /terms-and-conditions so search engines,
// Google Cloud Console OAuth verification, and Razorpay auditors receive the dedicated legal pages.
app.get(['/privacy-policy', '/privacy-policy/', '/privacy-policy.html', '/privacy', '/privacy/'], (_req, res) => {
  const distFile = path.resolve(__dirname, 'dist', 'privacy-policy.html');
  const publicFile = path.resolve(__dirname, 'public', 'privacy-policy.html');
  const targetFile = fs.existsSync(distFile) ? distFile : publicFile;
  if (fs.existsSync(targetFile)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.sendFile(targetFile);
    return;
  }
  res.status(404).send('Privacy Policy not found');
});

app.get(['/terms-and-conditions', '/terms-and-conditions/', '/terms-and-conditions.html', '/terms', '/terms/'], (_req, res) => {
  const distFile = path.resolve(__dirname, 'dist', 'terms-and-conditions.html');
  const publicFile = path.resolve(__dirname, 'public', 'terms-and-conditions.html');
  const targetFile = fs.existsSync(distFile) ? distFile : publicFile;
  if (fs.existsSync(targetFile)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.sendFile(targetFile);
    return;
  }
  res.status(404).send('Terms and Conditions not found');
});

// Setup Vite middleware in dev, or serve static dist in prod
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    // Serve a WebSocket-free /@vite/client shim so CSS injection and hot-context stubs
    // work in dev middleware mode without opening a failing HMR WebSocket in preview.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style && style.parentNode) {
    style.parentNode.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const parsed = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (parsed.search ? '&' + parsed.search.slice(1) : '') + (parsed.hash || '');
}
export class ErrorOverlay {}
`);
    });

    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null, host: '0.0.0.0', port: Number(PORT) },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(path.resolve(__dirname, 'dist'), {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Ach1ev Server running on http://localhost:${PORT} and http://0.0.0.0:${PORT}`);
  });
}

startServer();
