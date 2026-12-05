// Test de l'API sur une base Postgres locale (PGlite) : npm test
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { PGlite } from '@electric-sql/pglite';
import { setClient } from '../lib/db.js';
import catalog from '../api/catalog.js';
import order from '../api/order.js';
import admin from '../api/admin.js';

process.env.ADMIN_PASSWORD = 'motdepasse-test';
delete process.env.GMAIL_USER; delete process.env.BLOB_READ_WRITE_TOKEN;
const db = new PGlite();
setClient({ query: (t, p) => db.query(t, p) });

async function call(fn, { method = 'POST', body, token, ip = '1.2.3.4' } = {}) {
  const req = Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []);
  Object.assign(req, { method, headers: { 'x-forwarded-for': ip, ...(token ? { authorization: 'Bearer ' + token } : {}) } });
  let status, out; const headers = {};
  const res = { set statusCode(v) { status = v; }, setHeader(k, v) { headers[k] = v; }, end(s) { out = JSON.parse(s); } };
  await fn(req, res);
  return { status, ...out };
}
const ok = (r, msg) => { assert.equal(r.ok, true, msg + ' → ' + JSON.stringify(r)); return r; };

// Catalogue de départ
let c = ok(await call(catalog, { method: 'GET' }), 'catalogue');
assert.equal(c.categories.length, 8); assert.equal(c.products.length, 49);
assert.equal(c.products.find(p => p.id === 'collier-c1-c2').price, 20);
console.log('✓ catalogue importé : 8 catégories, 49 produits');

// Connexion
assert.equal((await call(admin, { body: { action: 'login', password: 'faux' } })).status, 401);
assert.equal((await call(admin, { body: { action: 'dashboard' } })).status, 401);
const { token } = ok(await call(admin, { body: { action: 'login', password: 'motdepasse-test' } }), 'login');
const A = (action, extra = {}) => call(admin, { body: { action, ...extra }, token });
console.log('✓ connexion admin (mauvais mot de passe refusé)');

// Produit avec promo et stock
let r = ok(await A('products.save', { product: { name: 'Fauteuil test', cat: 'mobilite', price: '280', stock: 3, low_stock: 5, promo_type: 'DT', promo_value: '30', promo_label: 'Livraison gratuite', featured: true } }), 'création');
const fid = r.product.id;
assert.equal(r.product.stock, 3);
assert.equal((await A('products.save', { product: { name: 'X', cat: 'mobilite', price: 10, promo_type: '%', promo_value: 120 } })).status, 400);
ok(await A('products.save', { product: { name: 'Expirée', cat: 'mobilite', price: 100, promo_type: '%', promo_value: 50, promo_end: '2020-01-01' } }), 'promo expirée');
c = ok(await call(catalog, { method: 'GET' }), 'catalogue 2');
assert.equal(c.products.find(p => p.id === fid).promo.value, 30);
console.log('✓ produit créé avec promo -30 DT, remise invalide refusée');

// Commande : prix recalculé côté serveur, stock décrémenté
const client = { titre: 'Mme', prenom: 'Salma', nom: 'Test', tel: '20 123 456', gouv: 'Tunis', ville: 'Tunis', adresse: '1 rue X', ship: 'domicile' };
r = ok(await call(order, { body: { ...client, items: [{ id: fid, qty: 2, price: 1 }, { id: 'collier-c1-c2', qty: 1 }, { id: 'expiree', qty: 1 }] } }), 'commande');
assert.equal(r.order.items[0].price, 250);
assert.equal(r.order.items[2].price, 100, 'promo expirée non appliquée');
assert.equal(r.order.subtotal, 250 * 2 + 20 + 100);
assert.equal(r.order.shipping, 0);
const ref = r.order.ref;
let p = (await A('products.list')).products.find(x => x.id === fid);
assert.equal(p.stock, 1);
console.log(`✓ commande ${ref} : 2 × 250 DT (promo), total ${r.order.total} DT, stock 3 → 1`);

r = await call(order, { body: { ...client, items: [{ id: fid, qty: 2 }] } });
assert.equal(r.status, 409); assert.match(r.error, /il en reste 1/);
p = (await A('products.list')).products.find(x => x.id === fid);
assert.equal(p.stock, 1);
console.log('✓ stock insuffisant refusé : « ' + r.error + ' »');

// Frais de livraison
ok(await A('settings.shop', { shop: { ship_fee: '7', free_from: '150' } }), 'réglages');
r = ok(await call(order, { body: { ...client, items: [{ id: 'collier-c1-c2', qty: 1 }] } }), 'petite commande');
assert.equal(r.order.shipping, 7); assert.equal(r.order.total, 27);
r = ok(await call(order, { body: { ...client, ship: 'boutique', items: [{ id: 'collier-c1-c2', qty: 1 }] } }), 'retrait');
assert.equal(r.order.shipping, 0);
console.log('✓ livraison 7 DT, gratuite dès 150 DT, retrait en boutique gratuit');

// Statut : annuler rend le stock
let list = ok(await A('orders.list'), 'liste');
assert.equal(list.total, 3);
const first = list.orders.find(o => o.ref === ref);
ok(await A('orders.status', { id: first.id, status: 'Annulée' }), 'annulation');
p = (await A('products.list')).products.find(x => x.id === fid);
assert.equal(p.stock, 3);
ok(await A('orders.status', { id: first.id, status: 'Confirmée' }), 'réactivation');
p = (await A('products.list')).products.find(x => x.id === fid);
assert.equal(p.stock, 1);
console.log('✓ annulation → stock rendu (1 → 3), réactivation → repris');

// Modifs rapides, catégories, tableau de bord
ok(await A('products.patch', { id: fid, delta: 4 }), 'stock +4');
ok(await A('products.patch', { id: 'collier-c4', visible: false }), 'masquer');
c = ok(await call(catalog, { method: 'GET' }), 'catalogue 3');
assert.ok(!c.products.find(x => x.id === 'collier-c4'));
const cat = ok(await A('categories.save', { name: 'Dentaire', icon: '🦷' }), 'catégorie').category;
assert.equal((await A('categories.delete', { id: 'mobilite' })).status, 400);
ok(await A('categories.delete', { id: cat.id }), 'suppression catégorie vide');
const d = ok(await A('dashboard'), 'tableau de bord');
assert.equal(d.stats.all_n, 3); assert.equal(d.stats.pending, 2);
console.log(`✓ tableau de bord : ${d.stats.today} commandes aujourd'hui, ${d.stats.month_total} DT ce mois, ${d.low.length} alertes de stock`);

// Mot de passe
const t2 = ok(await A('password', { old: 'motdepasse-test', new: 'nouveau-mdp-123' }), 'changement mdp').token;
assert.equal((await A('dashboard')).status, 401, 'ancienne session invalidée');
ok(await call(admin, { body: { action: 'dashboard' }, token: t2 }), 'nouvelle session');
assert.equal((await call(admin, { body: { action: 'login', password: 'motdepasse-test' } })).status, 401);
console.log('✓ changement de mot de passe (ancien refusé, anciennes sessions déconnectées)');

// Anti-robots et limite
for (let i = 0; i < 10; i++) await call(admin, { body: { action: 'login', password: 'x' }, ip: '9.9.9.9' });
assert.equal((await call(admin, { body: { action: 'login', password: 'nouveau-mdp-123' }, ip: '9.9.9.9' })).status, 429);
console.log('✓ blocage après 10 essais');
console.log('\nTous les tests sont passés.');
