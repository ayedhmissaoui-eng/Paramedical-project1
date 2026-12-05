// POST /api/order : enregistre une commande (prix recalculés ici, jamais ceux envoyés par le navigateur)
import crypto from 'node:crypto';
import { handler, send, body, ipOf, HttpError, str, num, promoOf, round3 } from '../lib/util.js';
import { q, getSetting, DEFAULT_SHOP, DEFAULT_MAIL } from '../lib/db.js';
import { toAdmin } from '../lib/catalog.js';
import { sendMail, mailConfigured, notifyList, mailShop, mailClient } from '../lib/mail.js';

const SHIP = { domicile: 'Livraison à domicile', boutique: 'Retrait en boutique' };

export default handler(async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'POST uniquement' });
  const o = await body(req);
  if (o.website) return send(res, 200, { ok: true, ref: 'LMT-OK' });        // piège à robots
  const ip = ipOf(req);

  const [{ n: recent }] = await q(`SELECT count(*)::int AS n FROM orders WHERE ip = $1 AND created_at > now() - interval '10 minutes'`, [ip]);
  if (recent >= 8) throw new HttpError(429, 'Trop de commandes en peu de temps. Appelez-nous pour finaliser.');

  const c = {
    titre: str(o.titre, 10), prenom: str(o.prenom, 80), nom: str(o.nom, 80), tel: str(o.tel, 30), email: str(o.email, 120),
    gouv: str(o.gouv, 40), ville: str(o.ville, 80), adresse: str(o.adresse, 300), note: str(o.note, 1000),
    ship: SHIP[o.ship] ? o.ship : 'domicile',
  };
  if (!c.prenom || !c.nom) throw new HttpError(400, 'Nom et prénom obligatoires.');
  if (c.tel.replace(/\D/g, '').length < 8) throw new HttpError(400, 'Numéro de téléphone invalide.');
  if (c.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email)) throw new HttpError(400, 'E-mail invalide.');
  if (c.ship === 'domicile' && (!c.adresse || !c.ville)) throw new HttpError(400, 'Adresse incomplète.');

  const lines = Array.isArray(o.items) ? o.items.slice(0, 50) : [];
  if (!lines.length) throw new HttpError(400, 'Panier vide.');
  const ids = [...new Set(lines.map(l => String(l.id)))];
  const rows = (await q('SELECT * FROM products WHERE id = ANY($1) AND visible', [ids])).map(toAdmin);
  const byId = Object.fromEntries(rows.map(p => [p.id, p]));

  const items = [], need = {};
  for (const l of lines) {
    const p = byId[String(l.id)];
    if (!p) throw new HttpError(409, 'Un produit de votre panier n\'est plus disponible. Rechargez la page.');
    const qty = Math.min(99, Math.max(1, Math.floor(num(l.qty)) || 1));
    let variant = '', img = p.photos[0] || '';
    if (p.variants.length) {
      const v = p.variants[Number(l.v) || 0] || p.variants[0];
      variant = v.name; img = v.img;
    }
    const pr = promoOf(p.price, p.promo_type, p.promo_value, p.promo_label, p.promo_end);
    const price = p.price ? (pr ? pr.final : p.price) : 0;
    const badge = pr ? (p.promo_type === '%' ? `-${p.promo_value}%` : `-${p.promo_value} DT`) : '';
    items.push({ id: p.id, name: p.name, variant, qty, price, old_price: pr ? p.price : null, promo: badge, img });
    need[p.id] = (need[p.id] || 0) + qty;
  }

  // Stock : on réserve, et on annule tout si un produit manque
  const taken = [];
  for (const [id, qty] of Object.entries(need)) {
    if (byId[id].stock === null) continue;
    const r = await q('UPDATE products SET stock = stock - $2 WHERE id = $1 AND stock >= $2 RETURNING stock', [id, qty]);
    if (!r.length) {
      for (const t of taken) await q('UPDATE products SET stock = stock + $2 WHERE id = $1', [t.id, t.qty]);
      const left = (await q('SELECT stock FROM products WHERE id = $1', [id]))[0]?.stock ?? 0;
      throw new HttpError(409, left > 0 ? `Stock insuffisant pour « ${byId[id].name} » : il en reste ${left}.` : `« ${byId[id].name} » est en rupture de stock.`);
    }
    taken.push({ id, qty });
  }

  const shop = await getSetting('shop', DEFAULT_SHOP);
  const subtotal = round3(items.reduce((a, i) => a + i.price * i.qty, 0));
  const fee = Number(shop.ship_fee) || 0, freeFrom = Number(shop.free_from) || 0;
  const shipping = c.ship === 'boutique' || !fee || (freeFrom > 0 && subtotal >= freeFrom) ? 0 : fee;
  const order = {
    ...c, ship: SHIP[c.ship] + (c.ship === 'boutique' ? ` (${shop.address})` : ''),
    gouv: c.ship === 'boutique' ? '—' : c.gouv, ville: c.ship === 'boutique' ? '—' : c.ville,
    adresse: c.ship === 'boutique' ? 'Retrait en boutique' : c.adresse,
    items, subtotal, shipping, total: round3(subtotal + shipping), unpriced: items.some(i => !i.price),
  };

  let saved;
  for (let k = 0; k < 5 && !saved; k++) {
    order.ref = 'LMT-' + crypto.randomBytes(4).toString('hex').slice(0, 6).toUpperCase();
    try {
      saved = (await q(`INSERT INTO orders (ref, titre, prenom, nom, tel, email, gouv, ville, adresse, ship, note, items, subtotal, shipping, total, unpriced, ip)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING id, created_at`,
        [order.ref, order.titre, order.prenom, order.nom, order.tel, order.email, order.gouv, order.ville, order.adresse, order.ship, order.note,
         JSON.stringify(items), order.subtotal, order.shipping, order.total, order.unpriced, ip]))[0];
    } catch (e) { if (!/unique|duplicate/i.test(e.message)) { for (const t of taken) await q('UPDATE products SET stock = stock + $2 WHERE id = $1', [t.id, t.qty]); throw e; } }
  }
  if (!saved) throw new HttpError(500, 'Enregistrement impossible, réessayez.');

  // E-mails : une erreur d'e-mail n'annule jamais la commande
  let emailed = false;
  if (mailConfigured()) {
    const mail = await getSetting('mail', DEFAULT_MAIL);
    const to = notifyList(mail).length ? notifyList(mail) : [process.env.GMAIL_USER];
    const jobs = [sendMail({ to: to.join(','), subject: `🛒 Nouvelle commande ${order.ref} — ${order.prenom} ${order.nom} (${order.total.toFixed(3)} DT)`,
      html: mailShop(order), replyTo: order.email || undefined, fromName: 'Site ' + shop.name })];
    if (order.email && mail.client) jobs.push(sendMail({ to: order.email, subject: `Confirmation de votre commande ${order.ref} — ${shop.name}`,
      html: mailClient(order, shop), replyTo: to[0], fromName: shop.name }).then(() => { emailed = true; }));
    const r = await Promise.allSettled(jobs);
    r.forEach(x => x.status === 'rejected' && console.error('E-mail :', x.reason));
  }

  send(res, 200, { ok: true, order: { ...order, date: saved.created_at, emailed } });
});
