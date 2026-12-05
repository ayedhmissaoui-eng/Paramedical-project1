// POST /api/admin  { action, ... }  — toutes les actions de la page admin
import { put } from '@vercel/blob';
import { handler, send, body, ipOf, HttpError, str, num, slug } from '../lib/util.js';
import { q, getSetting, setSetting, DEFAULT_SHOP, DEFAULT_MAIL } from '../lib/db.js';
import { login, requireAdmin, changePassword } from '../lib/auth.js';
import { toAdmin } from '../lib/catalog.js';
import { sendMail, mailConfigured, notifyList, mailStatus, statusMailable } from '../lib/mail.js';

const STATUTS = ['Nouvelle', 'Confirmée', 'En livraison', 'Livrée', 'Annulée'];

export default handler(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'POST uniquement' });
  const b = await body(req);
  const action = String(b.action || '');
  if (action === 'login') return send(res, 200, { ok: true, token: await login(b.password, ipOf(req)) });
  await requireAdmin(req);
  const fn = ACTIONS[action];
  if (!fn) throw new HttpError(400, 'Action inconnue');
  send(res, 200, { ok: true, ...(await fn(b)) }, { 'Cache-Control': 'no-store' });
});

const ACTIONS = {
  /* ---------- Tableau de bord ---------- */
  async dashboard() {
    const [[s], recent, low, [p]] = await Promise.all([
      q(`SELECT
          count(*) FILTER (WHERE created_at >= date_trunc('day', now() AT TIME ZONE 'Africa/Tunis') AT TIME ZONE 'Africa/Tunis')::int AS today,
          count(*) FILTER (WHERE status = 'Nouvelle')::int AS pending,
          count(*) FILTER (WHERE status <> 'Annulée' AND created_at >= date_trunc('month', now() AT TIME ZONE 'Africa/Tunis') AT TIME ZONE 'Africa/Tunis')::int AS month_n,
          coalesce(sum(total) FILTER (WHERE status <> 'Annulée' AND created_at >= date_trunc('month', now() AT TIME ZONE 'Africa/Tunis') AT TIME ZONE 'Africa/Tunis'), 0)::float AS month_total,
          count(*)::int AS all_n
        FROM orders`),
      q(`SELECT id, ref, created_at, status, prenom, nom, tel, total, items FROM orders ORDER BY created_at DESC LIMIT 6`),
      q(`SELECT id, name, stock, low_stock, photos, variants FROM products WHERE stock IS NOT NULL AND stock <= low_stock ORDER BY stock, name LIMIT 12`),
      q(`SELECT count(*)::int AS n, count(*) FILTER (WHERE visible)::int AS online,
          count(*) FILTER (WHERE promo_type <> '' AND (promo_end IS NULL OR promo_end >= (now() AT TIME ZONE 'Africa/Tunis')::date))::int AS promos FROM products`),
    ]);
    return { stats: { ...s, products: p.n, online: p.online, promos: p.promos }, recent, low };
  },

  /* ---------- Commandes ---------- */
  async 'orders.list'(b) {
    const where = [], args = [];
    if (STATUTS.includes(b.status)) { args.push(b.status); where.push(`status = $${args.length}`); }
    if (b.q) { args.push('%' + str(b.q, 80) + '%'); where.push(`(ref ILIKE $${args.length} OR prenom ILIKE $${args.length} OR nom ILIKE $${args.length} OR tel ILIKE $${args.length} OR ville ILIKE $${args.length})`); }
    const limit = Math.min(200, Math.max(1, Number(b.limit) || 50)), offset = Math.max(0, Number(b.offset) || 0);
    const w = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [orders, [{ n }], counts] = await Promise.all([
      q(`SELECT * FROM orders ${w} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`, args),
      q(`SELECT count(*)::int AS n FROM orders ${w}`, args),
      q(`SELECT status, count(*)::int AS n FROM orders GROUP BY status`),
    ]);
    return { orders: orders.map(o => ({ ...o, ip: undefined })), total: n, counts: Object.fromEntries(counts.map(c => [c.status, c.n])) };
  },
  async 'orders.status'(b) {
    if (!STATUTS.includes(b.status)) throw new HttpError(400, 'Statut invalide');
    const [o] = await q('SELECT * FROM orders WHERE id = $1', [Number(b.id)]);
    if (!o) throw new HttpError(404, 'Commande introuvable');
    if (o.status === b.status) return { order: o };
    // Annuler rend le stock, « dé-annuler » le reprend
    const items = Array.isArray(o.items) ? o.items : [];
    const sign = b.status === 'Annulée' ? 1 : o.status === 'Annulée' ? -1 : 0;
    if (sign) for (const i of items)
      await q('UPDATE products SET stock = GREATEST(stock + $2, 0) WHERE id = $1 AND stock IS NOT NULL', [i.id, sign * i.qty]);
    const [u] = await q('UPDATE orders SET status = $2 WHERE id = $1 RETURNING *', [o.id, b.status]);
    let emailed = false;
    const mail = await getSetting('mail', DEFAULT_MAIL);
    if (u.email && mail.client && mailConfigured() && statusMailable(u.status)) {
      const shop = await getSetting('shop', DEFAULT_SHOP);
      try { await sendMail({ to: u.email, subject: `Commande ${u.ref} : ${u.status} — ${shop.name}`, html: mailStatus(u, shop), fromName: shop.name, replyTo: notifyList(mail)[0] }); emailed = true; }
      catch (e) { console.error('E-mail statut :', e); }
    }
    return { order: { ...u, ip: undefined }, emailed };
  },
  async 'orders.delete'(b) {
    await q('DELETE FROM orders WHERE id = $1', [Number(b.id)]);
    return {};
  },

  /* ---------- Produits ---------- */
  async 'products.list'() {
    const rows = await q('SELECT * FROM products ORDER BY position, created_at');
    return { products: rows.map(toAdmin) };
  },
  async 'products.save'(b) {
    const p = await cleanProduct(b.product || {});
    const isNew = !b.product.id;
    if (isNew) {
      let id = slug(p.name) || 'produit', k = 1;
      while ((await q('SELECT 1 FROM products WHERE id = $1', [id])).length) id = `${slug(p.name)}-${++k}`;
      p.id = id;
      const [{ m }] = await q('SELECT coalesce(max(position), 0) + 1 AS m FROM products');
      p.position = m;
    } else p.id = String(b.product.id);
    const cols = ['name', 'brand', 'ref', 'cat', 'sub', 'price', 'stock', 'low_stock', 'visible', 'featured', 'is_new', 'descr', 'photos', 'variants', 'specs', 'promo_type', 'promo_value', 'promo_label', 'promo_end'];
    const vals = cols.map(c => ['photos', 'variants', 'specs'].includes(c) ? JSON.stringify(p[c]) : p[c]);
    let row;
    if (isNew) {
      [row] = await q(`INSERT INTO products (id, position, ${cols.join(',')}) VALUES ($1, $2, ${cols.map((_, i) => '$' + (i + 3)).join(',')}) RETURNING *`, [p.id, p.position, ...vals]);
    } else {
      [row] = await q(`UPDATE products SET ${cols.map((c, i) => `${c} = $${i + 2}`).join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`, [p.id, ...vals]);
      if (!row) throw new HttpError(404, 'Produit introuvable');
    }
    return { product: toAdmin(row) };
  },
  // Modifs rapides depuis la liste : stock (+/-), en ligne, mis en avant
  async 'products.patch'(b) {
    const id = String(b.id), sets = [], args = [id];
    if (b.delta !== undefined) { args.push(Math.trunc(num(b.delta)) || 0); sets.push(`stock = GREATEST(coalesce(stock, 0) + $${args.length}, 0)`); }
    if (b.stock !== undefined) {
      const s = b.stock === null || b.stock === '' ? null : Math.max(0, Math.trunc(num(b.stock)));
      if (s !== null && !Number.isFinite(s)) throw new HttpError(400, 'Stock invalide');
      args.push(s); sets.push(`stock = $${args.length}`);
    }
    if (b.visible !== undefined) { args.push(!!b.visible); sets.push(`visible = $${args.length}`); }
    if (b.featured !== undefined) { args.push(!!b.featured); sets.push(`featured = $${args.length}`); }
    if (!sets.length) throw new HttpError(400, 'Rien à modifier');
    const [row] = await q(`UPDATE products SET ${sets.join(', ')}, updated_at = now() WHERE id = $1 RETURNING *`, args);
    if (!row) throw new HttpError(404, 'Produit introuvable');
    return { product: toAdmin(row) };
  },
  async 'products.delete'(b) {
    await q('DELETE FROM products WHERE id = $1', [String(b.id)]);
    return {};
  },
  async upload(b) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) throw new HttpError(500, 'Stockage des photos non configuré : connectez un « Blob store » au projet dans Vercel.');
    const type = String(b.type || '');
    if (!/^image\/(jpeg|png|webp)$/.test(type)) throw new HttpError(400, 'Format de photo non accepté (JPG, PNG ou WebP).');
    const buf = Buffer.from(String(b.data || ''), 'base64');
    if (!buf.length || buf.length > 4e6) throw new HttpError(400, 'Photo vide ou trop lourde.');
    const ext = type.split('/')[1].replace('jpeg', 'jpg');
    const blob = await put(`produits/${slug(b.name) || 'photo'}.${ext}`, buf, { access: 'public', contentType: type, addRandomSuffix: true });
    return { url: blob.url };
  },

  /* ---------- Catégories ---------- */
  async 'categories.list'() {
    const cats = await q(`SELECT c.*, (SELECT count(*)::int FROM products p WHERE p.cat = c.id) AS count FROM categories c ORDER BY position, name`);
    return { categories: cats };
  },
  async 'categories.save'(b) {
    const name = str(b.name, 60), icon = str(b.icon, 8) || '📦', descr = str(b.descr, 400), position = Math.trunc(num(b.position)) || 0;
    if (!name) throw new HttpError(400, 'Nom de la catégorie obligatoire.');
    if (b.id) {
      const [c] = await q('UPDATE categories SET name = $2, icon = $3, descr = $4, position = $5 WHERE id = $1 RETURNING *', [String(b.id), name, icon, descr, position]);
      if (!c) throw new HttpError(404, 'Catégorie introuvable');
      return { category: c };
    }
    let id = slug(name) || 'categorie', k = 1;
    while ((await q('SELECT 1 FROM categories WHERE id = $1', [id])).length) id = `${slug(name)}-${++k}`;
    const [{ m }] = await q('SELECT coalesce(max(position), -1) + 1 AS m FROM categories');
    const [c] = await q('INSERT INTO categories (id, name, icon, descr, position) VALUES ($1,$2,$3,$4,$5) RETURNING *', [id, name, icon, descr, b.position === undefined || b.position === '' ? m : position]);
    return { category: { ...c, count: 0 } };
  },
  async 'categories.delete'(b) {
    const [{ n }] = await q('SELECT count(*)::int AS n FROM products WHERE cat = $1', [String(b.id)]);
    if (n) throw new HttpError(400, `Impossible : ${n} produit(s) sont dans cette catégorie. Déplacez-les d'abord.`);
    await q('DELETE FROM categories WHERE id = $1', [String(b.id)]);
    return {};
  },

  /* ---------- Réglages ---------- */
  async 'settings.get'() {
    return { shop: await getSetting('shop', DEFAULT_SHOP), mail: await getSetting('mail', DEFAULT_MAIL),
      mailConfigured: mailConfigured(), mailUser: process.env.GMAIL_USER || '', blobConfigured: !!process.env.BLOB_READ_WRITE_TOKEN };
  },
  async 'settings.shop'(b) {
    const s = b.shop || {}, cur = await getSetting('shop', DEFAULT_SHOP);
    const shop = { ...cur };
    for (const k of ['name', 'slogan', 'phone', 'whatsapp', 'email', 'address', 'facebook', 'hours']) if (s[k] !== undefined) shop[k] = str(s[k], 300);
    if (s.logo !== undefined) shop.logo = str(s.logo, 500);
    for (const k of ['ship_fee', 'free_from']) if (s[k] !== undefined) { const v = num(s[k]); shop[k] = v > 0 ? v : 0; }
    shop.whatsapp = shop.whatsapp.replace(/\D/g, '');
    if (!shop.name) throw new HttpError(400, 'Le nom de la boutique est obligatoire.');
    await setSetting('shop', shop);
    return { shop };
  },
  async 'settings.mail'(b) {
    const m = b.mail || {};
    const mail = { notify: str(m.notify, 500), client: !!m.client };
    await setSetting('mail', mail);
    return { mail };
  },
  async 'settings.testmail'() {
    if (!mailConfigured()) throw new HttpError(400, 'Envoi non configuré : ajoutez GMAIL_USER et GMAIL_APP_PASSWORD dans Vercel.');
    const mail = await getSetting('mail', DEFAULT_MAIL), shop = await getSetting('shop', DEFAULT_SHOP);
    const to = notifyList(mail).length ? notifyList(mail) : [process.env.GMAIL_USER];
    await sendMail({ to: to.join(','), subject: `✅ E-mail de test — ${shop.name}`, html: `<p>Les e-mails de commande fonctionnent. Les nouvelles commandes arriveront à : ${to.join(', ')}.</p>`, fromName: shop.name });
    return { to };
  },
  async password(b) {
    return { token: await changePassword(b.old, b.new) };
  },
};

async function cleanProduct(s) {
  const name = str(s.name, 150);
  if (!name) throw new HttpError(400, 'Le nom du produit est obligatoire.');
  const cat = String(s.cat || '');
  if (!(await q('SELECT 1 FROM categories WHERE id = $1', [cat])).length) throw new HttpError(400, 'Choisissez une catégorie.');
  const optNum = (v, label) => {
    if (v === null || v === undefined || String(v).trim() === '') return null;
    const n = num(v); if (!(n >= 0)) throw new HttpError(400, `${label} invalide.`); return n;
  };
  const price = optNum(s.price, 'Prix');
  let stock = optNum(s.stock, 'Stock'); if (stock !== null) stock = Math.trunc(stock);
  const low = Math.trunc(optNum(s.low_stock, 'Alerte stock') ?? 5);
  let promo_type = ['%', 'DT'].includes(s.promo_type) ? s.promo_type : '';
  let promo_value = promo_type ? num(s.promo_value) : null;
  if (promo_type) {
    if (!(price > 0)) throw new HttpError(400, 'Indiquez un prix de vente pour mettre une promo.');
    if (!(promo_value > 0)) throw new HttpError(400, 'Indiquez la remise de la promo.');
    if (promo_type === '%' && promo_value >= 100) throw new HttpError(400, 'La remise en % doit être inférieure à 100.');
    if (promo_type === 'DT' && promo_value >= price) throw new HttpError(400, 'La remise en DT doit être inférieure au prix.');
  }
  const end = /^\d{4}-\d{2}-\d{2}$/.test(String(s.promo_end || '')) ? s.promo_end : null;
  const list = (v, max) => (Array.isArray(v) ? v : []).slice(0, max);
  return {
    name, cat, price, stock, low_stock: low,
    brand: str(s.brand, 80), ref: str(s.ref, 80), sub: str(s.sub, 80), descr: str(s.descr, 5000),
    visible: s.visible !== false, featured: !!s.featured, is_new: !!s.is_new,
    photos: list(s.photos, 12).map(x => str(x, 500)).filter(Boolean),
    variants: list(s.variants, 20).map(v => ({ name: str(v?.name, 60), img: str(v?.img, 500), col: /^#[0-9a-f]{3,8}$/i.test(v?.col) ? v.col : '#B9C2C8' })).filter(v => v.name && v.img),
    specs: list(s.specs, 30).map(r => [str(r?.[0], 80), str(r?.[1], 200)]).filter(r => r[0] && r[1]),
    promo_type, promo_value: promo_type ? promo_value : null,
    promo_label: promo_type ? str(s.promo_label, 40) : '', promo_end: promo_type ? end : null,
  };
}
