import crypto from 'node:crypto';

/* ---------- HTTP ---------- */
export function send(res, status, obj, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(obj));
}
export async function body(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
    if (Buffer.isBuffer(req.body)) return JSON.parse(req.body.toString('utf8') || '{}');
    return req.body;
  }
  const chunks = [];
  let size = 0;
  for await (const c of req) { size += c.length; if (size > 6e6) throw new HttpError(413, 'Requête trop grande'); chunks.push(c); }
  const s = Buffer.concat(chunks).toString('utf8');
  return s ? JSON.parse(s) : {};
}
export function ipOf(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
}
export class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
// Enveloppe : erreurs → JSON { ok:false, error }
export const handler = fn => async (req, res) => {
  try { await fn(req, res); }
  catch (e) {
    const status = e instanceof HttpError ? e.status : e instanceof SyntaxError ? 400 : 500;
    if (status === 500) console.error(e);
    send(res, status, { ok: false, error: status === 400 && e instanceof SyntaxError ? 'Requête invalide' : e.message || 'Erreur' });
  }
};

/* ---------- Texte & nombres ---------- */
export const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
export const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const num = s => { const n = parseFloat(String(s ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
export const str = (s, max = 500) => String(s ?? '').trim().slice(0, max);
export const round3 = n => Math.round(n * 1000) / 1000;
export const dt = n => (Number(n) || 0).toFixed(3).replace('.', ',') + ' DT';
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Promotions (même calcul que la boutique) ---------- */
export function promoOf(price, type, value, label, end, now = new Date()) {
  if (!(price > 0) || !(value > 0) || (type !== '%' && type !== 'DT')) return null;
  let endD = null;
  if (end) {
    const s = end instanceof Date ? end.toISOString().slice(0, 10) : String(end).slice(0, 10);
    endD = new Date(s + 'T23:59:59+01:00');            // fin de journée, heure de Tunis
    if (endD < now) return null;
  }
  const final = round3(type === '%' ? price * (1 - value / 100) : price - value);
  if (!(final > 0) || final >= price) return null;
  return { final };
}

/* ---------- Mot de passe ---------- */
export function hashPassword(p, salt = crypto.randomBytes(16).toString('hex')) {
  const h = crypto.scryptSync(String(p), salt, 32).toString('hex');
  return `${salt}:${h}`;
}
export function checkHash(p, stored) {
  const [salt, h] = String(stored || '').split(':');
  if (!salt || !h) return false;
  const a = Buffer.from(crypto.scryptSync(String(p), salt, 32).toString('hex'));
  const b = Buffer.from(h);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
export function hmac(secret, data) { return crypto.createHmac('sha256', secret).update(data).digest('base64url'); }
