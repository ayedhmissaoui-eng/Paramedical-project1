// Serveur local de test : site + API sur une base PGlite en mémoire (aucun compte nécessaire).
//   node test/dev-server.js   puis ouvrir http://localhost:3000  (admin : /admin, mot de passe « admin1234 »)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { setClient } from '../lib/db.js';
import catalog from '../api/catalog.js';
import order from '../api/order.js';
import admin from '../api/admin.js';

process.env.ADMIN_PASSWORD ||= 'admin1234';
const db = new PGlite();
setClient({ query: (t, p) => db.query(t, p) });
const ROOT = path.resolve(import.meta.dirname, '..');
const API = { '/api/catalog': catalog, '/api/order': order, '/api/admin': admin };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (API[url.pathname]) return API[url.pathname](req, res);
  let f = decodeURIComponent(url.pathname);
  if (f === '/') f = '/index.html';
  if (!path.extname(f)) f += '.html';
  const file = path.join(ROOT, f);
  if (!file.startsWith(ROOT) || /node_modules|\.git|lib|test|api/.test(path.relative(ROOT, file).split(path.sep)[0]) || !fs.existsSync(file)) { res.statusCode = 404; return res.end('404'); }
  res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT) || 3000, () => console.log('http://localhost:' + (process.env.PORT || 3000)));
