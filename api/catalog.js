// GET /api/catalog : catégories, produits visibles et réglages de la boutique
import { handler, send } from '../lib/util.js';
import { publicCatalog } from '../lib/catalog.js';

export default handler(async (req, res) => {
  if (req.method !== 'GET') return send(res, 405, { ok: false, error: 'GET uniquement' });
  const data = await publicCatalog();
  send(res, 200, { ok: true, ...data }, { 'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=60' });
});
