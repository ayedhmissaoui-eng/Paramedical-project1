# Recevoir les commandes dans Google Sheets (gratuit)

Une fois installé, chaque commande du site :
- s'enregistre dans un tableau Google Sheets (une ligne par commande) ;
- envoie un e-mail à la boutique ;
- envoie un e-mail de confirmation au client (s'il a donné son e-mail).

Durée : environ 5 minutes. Utilisez le compte Google (Gmail) **de la boutique**.

---

## Étape 1 — Créer le tableau
1. Allez sur **sheets.google.com** (connecté avec le Gmail de la boutique).
2. Cliquez sur **Vierge** (nouveau tableau).
3. Renommez-le en haut à gauche : `Commandes La Médicale`.

## Étape 2 — Coller le script
1. Dans le tableau : menu **Extensions → Apps Script**.
2. Effacez tout le texte qui s'y trouve.
3. Ouvrez le fichier `google-apps-script/Code.gs` (dans ce dossier), copiez **tout** son contenu et collez-le.
4. En haut du script, vérifiez la ligne `BOUTIQUE_EMAIL` : mettez l'e-mail qui doit recevoir les commandes.
5. Cliquez sur l'icône **Enregistrer** (disquette).

## Étape 3 — Publier le script
1. En haut à droite : **Déployer → Nouveau déploiement**.
2. Cliquez sur la roue ⚙️ à côté de « Sélectionner le type » → **Application Web**.
3. Remplissez :
   - Description : `Commandes site`
   - Exécuter en tant que : **Moi**
   - Qui peut accéder : **Tout le monde**
4. Cliquez sur **Déployer**.
5. Google demande une autorisation : **Autoriser l'accès** → choisissez le compte →
   si un écran « Google n'a pas validé cette application » apparaît : **Paramètres avancés → Accéder à … (non sécurisé)** → **Autoriser**.
   (C'est normal : c'est votre propre script, il sert uniquement à écrire dans votre tableau et envoyer les e-mails.)

## Étape 4 — Copier l'adresse dans le site
1. Google affiche une **URL de l'application Web** qui se termine par `/exec`. Copiez-la.
2. Ouvrez le fichier `config.js` du site et collez-la entre les guillemets :
   ```js
   const ORDER_URL = "https://script.google.com/macros/s/AKfy.../exec";
   ```
3. Enregistrez, puis remettez le site en ligne (GitHub / Netlify / Hostinger).

> Vous pouvez aussi m'envoyer l'URL et je m'en occupe.

## Étape 5 — Tester
1. Passez une commande test sur le site.
2. Vérifiez : une ligne apparaît dans l'onglet **Commandes** du tableau, et un e-mail arrive.
3. Supprimez la ligne de test.

---

## Au quotidien
- Installez l'application **Google Sheets** sur le téléphone : toutes les commandes y sont.
- Colonne **Statut** : choisissez *Nouvelle → Confirmée → En livraison → Livrée* (ou *Annulée*).
- Si vous modifiez le script plus tard : **Déployer → Gérer les déploiements → ✏️ → Version : Nouvelle version → Déployer** (l'URL reste la même).

## Limites (gratuites)
- Environ 100 e-mails par jour avec un compte Gmail gratuit — largement suffisant pour une boutique.
- Pas de comptes clients ni de page admin pour changer les prix (il faut pour cela Hostinger + WooCommerce).
