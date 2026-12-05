// Connexion à l'admin.
// Mot de passe de départ : variable d'environnement ADMIN_PASSWORD (réglée dans Vercel).
// Dès qu'il est changé depuis l'admin, c'est le nouveau (chiffré dans la base) qui compte.
import { q, getSetting, setSetting } from './db.js';
import { HttpError, checkHash, hashPassword, safeEqual, hmac } from './util.js';

const DUREE = 7 * 24 * 3600 * 1000;   // une connexion dure 7 jours

function secret() {
  const s = process.env.SESSION_SECRET || `${process.env.ADMIN_PASSWORD || ''}|${process.env.DATABASE_URL || process.env.POSTGRES_URL || ''}`;
  if (s.length < 8) throw new HttpError(500, 'Configuration incomplète : ADMIN_PASSWORD manquant dans Vercel.');
  return s;
}
async function current() {
  const a = await getSetting('admin', {});
  return a.hash ? { hash: a.hash } : { env: process.env.ADMIN_PASSWORD || '' };
}
const version = cur => hmac('v', cur.hash || 'env:' + cur.env).slice(0, 16);

async function verify(pwd) {
  const cur = await current();
  if (cur.hash) return checkHash(pwd, cur.hash);
  if (!cur.env) throw new HttpError(500, 'Aucun mot de passe : ajoutez ADMIN_PASSWORD dans les variables d\'environnement Vercel, puis redéployez.');
  return safeEqual(pwd, cur.env);
}

export async function login(pwd, ip) {
  const [{ n }] = await q(`SELECT count(*)::int AS n FROM login_attempts WHERE ip = $1 AND at > now() - interval '15 minutes'`, [ip]);
  if (n >= 10) throw new HttpError(429, 'Trop d\'essais. Réessayez dans 15 minutes.');
  if (!(await verify(String(pwd || '').trim()))) {
    await q('INSERT INTO login_attempts (ip) VALUES ($1)', [ip]);
    await q(`DELETE FROM login_attempts WHERE at < now() - interval '1 day'`);
    throw new HttpError(401, 'Mot de passe incorrect.');
  }
  await q('DELETE FROM login_attempts WHERE ip = $1', [ip]);
  return makeToken(await current());
}
function makeToken(cur) {
  const exp = Date.now() + DUREE;
  return `${exp}.${hmac(secret(), exp + '|' + version(cur))}`;
}

export async function requireAdmin(req) {
  const t = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const [exp, sig] = t.split('.');
  if (!exp || !sig || !(Number(exp) > Date.now())) throw new HttpError(401, 'SESSION');
  const cur = await current();
  if (!safeEqual(sig, hmac(secret(), exp + '|' + version(cur)))) throw new HttpError(401, 'SESSION');
}

export async function changePassword(oldPwd, newPwd) {
  if (!(await verify(String(oldPwd || '').trim()))) throw new HttpError(400, 'Mot de passe actuel incorrect.');
  const p = String(newPwd || '').trim();
  if (p.length < 8) throw new HttpError(400, 'Le nouveau mot de passe doit faire au moins 8 caractères.');
  await setSetting('admin', { hash: hashPassword(p) });
  return makeToken(await current());
}
