// Accès à la base Postgres (Neon). DATABASE_URL est ajoutée par Vercel quand on connecte la base Neon au projet.
import { neon } from '@neondatabase/serverless';
import { SEED_CATEGORIES, SEED_PRODUCTS } from './seed.js';

let client = null;
// Adresse de la base : DATABASE_URL, POSTGRES_URL, ou la même avec un préfixe (ex : STORAGE_DATABASE_URL).
export function dbUrl() {
  const e = process.env;
  if (e.DATABASE_URL || e.POSTGRES_URL) return e.DATABASE_URL || e.POSTGRES_URL;
  const k = Object.keys(e).sort().find(k => /_(DATABASE_URL|POSTGRES_URL)$/.test(k) && e[k]);
  return k ? e[k] : '';
}
// Pour les tests en local, on peut brancher une autre base (ex : PGlite) avec setClient().
export function setClient(c) { client = c; ready = null; }
function getClient() {
  if (client) return client;
  const url = dbUrl();
  if (!url) throw new Error('Base de données non configurée : connectez la base Neon au projet dans Vercel (Storage), puis faites Redeploy.');
  const sql = neon(url);
  client = { query: (text, params = []) => sql.query(text, params) };
  return client;
}

// q('SELECT … WHERE id = $1', [id]) → tableau de lignes
export async function q(text, params = []) {
  await init();
  return raw(text, params);
}
async function raw(text, params = []) {
  const r = await getClient().query(text, params);
  return Array.isArray(r) ? r : r.rows;
}

let ready = null;
function init() { return ready || (ready = setup().catch(e => { ready = null; throw e; })); }

async function setup() {
  const stmts = [
    `CREATE TABLE IF NOT EXISTS categories (
      id text PRIMARY KEY, name text NOT NULL, icon text NOT NULL DEFAULT '📦',
      descr text NOT NULL DEFAULT '', position int NOT NULL DEFAULT 0)`,
    `CREATE TABLE IF NOT EXISTS products (
      id text PRIMARY KEY, name text NOT NULL, brand text NOT NULL DEFAULT '', ref text NOT NULL DEFAULT '',
      cat text NOT NULL, sub text NOT NULL DEFAULT '',
      price double precision, stock int, low_stock int NOT NULL DEFAULT 5,
      visible boolean NOT NULL DEFAULT true, featured boolean NOT NULL DEFAULT false, is_new boolean NOT NULL DEFAULT false,
      descr text NOT NULL DEFAULT '', photos jsonb NOT NULL DEFAULT '[]', variants jsonb NOT NULL DEFAULT '[]', specs jsonb NOT NULL DEFAULT '[]',
      promo_type text NOT NULL DEFAULT '', promo_value double precision, promo_label text NOT NULL DEFAULT '', promo_end date,
      position int NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())`,
    `CREATE TABLE IF NOT EXISTS orders (
      id serial PRIMARY KEY, ref text UNIQUE NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
      status text NOT NULL DEFAULT 'Nouvelle',
      titre text NOT NULL DEFAULT '', prenom text NOT NULL DEFAULT '', nom text NOT NULL DEFAULT '',
      tel text NOT NULL DEFAULT '', email text NOT NULL DEFAULT '',
      gouv text NOT NULL DEFAULT '', ville text NOT NULL DEFAULT '', adresse text NOT NULL DEFAULT '',
      ship text NOT NULL DEFAULT '', note text NOT NULL DEFAULT '',
      items jsonb NOT NULL DEFAULT '[]', subtotal double precision NOT NULL DEFAULT 0,
      shipping double precision NOT NULL DEFAULT 0, total double precision NOT NULL DEFAULT 0,
      unpriced boolean NOT NULL DEFAULT false, ip text NOT NULL DEFAULT '')`,
    `CREATE INDEX IF NOT EXISTS orders_created ON orders (created_at DESC)`,
    `CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value jsonb NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS login_attempts (ip text NOT NULL, at timestamptz NOT NULL DEFAULT now())`,
  ];
  for (const s of stmts) await raw(s);

  // Première mise en route : on importe le catalogue de départ
  const [{ n }] = await raw('SELECT count(*)::int AS n FROM categories');
  if (n === 0) {
    for (const c of SEED_CATEGORIES)
      await raw('INSERT INTO categories (id, name, icon, descr, position) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING',
        [c.id, c.name, c.icon, c.descr, c.position]);
    for (const p of SEED_PRODUCTS)
      await raw(`INSERT INTO products (id, name, brand, cat, sub, price, stock, is_new, descr, photos, variants, specs, position)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT DO NOTHING`,
        [p.id, p.name, p.brand, p.cat, p.sub, p.price, p.stock, p.is_new, p.descr,
         JSON.stringify(p.photos), JSON.stringify(p.variants), JSON.stringify(p.specs), p.position]);
  }
}

/* ---------- Réglages de la boutique ---------- */
export const DEFAULT_SHOP = {
  name: 'La Médicale de Tunisie',
  slogan: 'Matériel médical, paramédical & orthopédique',
  phone: '92 689 974',
  whatsapp: '92689974',
  email: 'lamedicaledetunisie@topnet.tn',
  address: 'Colisée Soula, local 137, Manar 2 — Tunis',
  facebook: 'https://www.facebook.com/p/La-m%C3%A9dicale-de-Tunisie-100063654123257/',
  hours: 'Lun–Sam : 8h30 – 19h',
  ship_fee: 0,        // frais de livraison en DT (0 = gratuite)
  free_from: 0,       // livraison gratuite à partir de ce montant (0 = jamais / sans objet)
  logo: '',
};
export const DEFAULT_MAIL = { notify: '', client: true };

export async function getSetting(key, def) {
  const r = await q('SELECT value FROM settings WHERE key = $1', [key]);
  return r.length ? Object.assign(Array.isArray(def) ? [] : {}, def, r[0].value) : def;
}
export async function setSetting(key, value) {
  await q('INSERT INTO settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value',
    [key, JSON.stringify(value)]);
}
