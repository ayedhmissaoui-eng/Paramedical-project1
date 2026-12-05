# Mettre la boutique en ligne sur Vercel

Le site, l'admin et la base de données sont sur Vercel. Il n'y a plus besoin de Google Sheets.

- **Boutique** : `https://votre-projet.vercel.app/`
- **Admin** : `https://votre-projet.vercel.app/admin`

Tout est gratuit (offres gratuites de Vercel, Neon et Gmail). Durée : environ 15 minutes, une seule fois.

---

## Étape 1 — Créer le projet
1. Allez sur **vercel.com** et connectez-vous avec votre compte **GitHub**.
2. **Add New… → Project** → choisissez le dépôt **Paramedical-project1** → **Import**.
3. Ne changez rien → **Deploy**. Attendez la fin (1 minute).

## Étape 2 — Ajouter la base de données (Neon)
1. Dans le projet : onglet **Storage** → **Create Database** → **Neon** (Serverless Postgres) → **Continue**.
2. Région : **Frankfurt** (la plus proche de la Tunisie) → offre **Free** → **Create**.
3. Écran suivant : **Connect** au projet (laissez cochés Production, Preview, Development).

Au premier affichage du site, la base se remplit toute seule avec les 49 produits et les 8 catégories.

## Étape 3 — Ajouter le stockage des photos (Blob)
1. Onglet **Storage** → **Create Database** → **Blob** → **Continue** → nommez-le `photos` → **Create**.
2. **Connect** au projet.

## Étape 4 — Mot de passe admin et e-mails
Onglet **Settings → Environment Variables**, ajoutez :

| Nom | Valeur |
|---|---|
| `ADMIN_PASSWORD` | le mot de passe de l'admin (8 caractères minimum) |
| `GMAIL_USER` | l'adresse Gmail qui envoie les e-mails, ex : `lamedicale.commandes@gmail.com` |
| `GMAIL_APP_PASSWORD` | le « mot de passe d'application » de ce Gmail (voir ci-dessous) |

**Créer le mot de passe d'application Gmail :**
1. Sur ce compte Gmail, activez la **validation en deux étapes** (myaccount.google.com → Sécurité).
2. Allez sur **myaccount.google.com/apppasswords** → nom : `Site` → **Créer**.
3. Copiez le code de 16 lettres dans `GMAIL_APP_PASSWORD`.

Sans les deux variables Gmail, le site marche quand même : les commandes arrivent dans l'admin, sans e-mail.

## Étape 5 — Redéployer
Onglet **Deployments** → sur le dernier : **⋯ → Redeploy**. (Nécessaire pour que les réglages ci-dessus soient pris en compte.)

## Étape 6 — Vérifier
1. Ouvrez `/admin`, connectez-vous avec `ADMIN_PASSWORD`.
2. **Paramètres** : vérifiez téléphone, adresse, frais de livraison → **Envoyer un e-mail de test**.
3. Passez une commande test sur la boutique, vérifiez qu'elle apparaît dans **Commandes**, puis supprimez-la.

---

## Au quotidien (admin)
- **Tableau de bord** : commandes du jour, à traiter, ventes du mois, alertes de stock.
- **Commandes** : changez le statut (Nouvelle → Confirmée → En livraison → Livrée). « Annulée » remet le stock. Le client reçoit un e-mail à chaque étape (si activé).
- **Produits & stock** : `−` / `+` pour le stock, clic sur le nombre pour le saisir. Stock vide (∞) = non suivi, toujours disponible. À 0 = « Rupture de stock » sur le site. L'interrupteur « En ligne » masque un produit sans le supprimer.
- **Promotion** : dans la fiche produit, en % ou en DT, texte de la bande, date de fin (la promo s'arrête toute seule).
- **Catégories** : ajouter, renommer, changer l'icône et l'ordre.
- **Paramètres** : infos de la boutique (affichées partout sur le site), frais de livraison, logo, e-mails, mot de passe.

Chaque modification du code poussée sur GitHub met le site à jour automatiquement sur Vercel.

## Mot de passe oublié
Dans Vercel : **Storage → la base Neon → Open in Neon → SQL Editor**, exécutez :
```sql
DELETE FROM settings WHERE key = 'admin';
```
Le mot de passe redevient celui de `ADMIN_PASSWORD`.

## Tester en local (développeurs)
```
npm install
npm test                 # teste l'API sur une base en mémoire
node test/dev-server.js  # site + admin sur http://localhost:3000 (mot de passe : admin1234)
```
