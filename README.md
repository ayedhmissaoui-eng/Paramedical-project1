# La Médicale de Tunisie — boutique en ligne

Boutique de matériel médical, paramédical et orthopédique, avec admin (commandes, produits, stock, promos, catégories, paramètres).
Hébergée sur Vercel : site statique + API Node, base Postgres Neon, photos sur Vercel Blob, e-mails par Gmail.

- `index.html` — la boutique
- `admin.html` — l'admin (`/admin`)
- `api/` — l'API : `catalog` (catalogue public), `order` (commandes), `admin` (toutes les actions de l'admin)
- `lib/` — base de données, connexion admin, e-mails, catalogue de départ (`seed.js`)
- `products.js` — catalogue de secours, affiché si l'API ne répond pas
- `images/` — photos des produits d'origine
- `test/` — tests de l'API et serveur local

Installation : voir **INSTALLATION-VERCEL.md**.
