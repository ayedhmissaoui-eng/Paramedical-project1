import { q, getSetting, DEFAULT_SHOP } from './db.js';

const day = d => !d ? '' : d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10);
const n = v => v === null || v === undefined ? null : Number(v);
const arr = v => Array.isArray(v) ? v : typeof v === 'string' ? (() => { try { return JSON.parse(v); } catch { return []; } })() : [];

// Produit tel que l'admin le voit (toutes les colonnes)
export function toAdmin(r) {
  return {
    id: r.id, name: r.name, brand: r.brand, ref: r.ref, cat: r.cat, sub: r.sub,
    price: n(r.price), stock: r.stock === null ? null : Number(r.stock), low_stock: Number(r.low_stock),
    visible: !!r.visible, featured: !!r.featured, is_new: !!r.is_new, descr: r.descr,
    photos: arr(r.photos), variants: arr(r.variants), specs: arr(r.specs),
    promo_type: r.promo_type || '', promo_value: n(r.promo_value), promo_label: r.promo_label || '', promo_end: day(r.promo_end),
    position: Number(r.position), updated_at: r.updated_at,
  };
}
// Produit tel que la boutique le reçoit
export function toPublic(r) {
  const p = toAdmin(r);
  return {
    id: p.id, name: p.name, brand: p.brand || undefined, ref: p.ref || undefined, cat: p.cat, sub: p.sub,
    price: p.price, stock: p.stock, low: p.low_stock, isNew: p.is_new, featured: p.featured, desc: p.descr,
    imgs: p.photos.length ? p.photos : [''], variants: p.variants.length ? p.variants : undefined, specs: p.specs.length ? p.specs : undefined,
    promo: p.promo_type ? { type: p.promo_type, value: p.promo_value, label: p.promo_label, end: p.promo_end } : undefined,
  };
}

export async function publicCatalog() {
  const [categories, products, shop] = await Promise.all([
    q('SELECT id, name, icon, descr FROM categories ORDER BY position, name'),
    q('SELECT * FROM products WHERE visible ORDER BY position, created_at'),
    getSetting('shop', DEFAULT_SHOP),
  ]);
  return { shop, categories: categories.map(c => ({ id: c.id, name: c.name, icon: c.icon, desc: c.descr })), products: products.map(toPublic) };
}
