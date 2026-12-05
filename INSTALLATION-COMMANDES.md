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
4. Ligne `BOUTIQUE_EMAIL_REGLAGE` : laissez `''` pour recevoir les commandes sur le Gmail qui possède le tableau, ou mettez une autre adresse entre les apostrophes.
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

---

# Gérer les produits depuis Google Sheets

Le site lit l'onglet **Produits** du même tableau. Une modification (prix, rupture, nouveau produit…)
apparaît sur le site à la prochaine ouverture de page — en général tout de suite, au maximum 1 minute.

## Installer l'onglet Produits (une seule fois)
1. Dans le tableau : **Fichier → Importer → Importer** → onglet **Importer** → choisissez le fichier
   `google-apps-script/produits.csv` (il contient les 49 produits actuels).
2. Lieu d'importation : **Insérer une ou plusieurs nouvelles feuilles** → **Importer les données**.
3. Renommez le nouvel onglet exactement : `Produits` (clic droit sur l'onglet → Renommer).

## Les colonnes
| Colonne | Que mettre |
|---|---|
| ID | Laisser tel quel (identifiant technique). Pour un nouveau produit, vous pouvez laisser vide. |
| Nom | Nom du produit |
| Marque | Facultatif (ConvaTec, Sti…) |
| Catégorie | Une de : Orthopédie, Aides à la mobilité, Hygiène & toilette, Escarres & pansements, Chaussures orthopédiques, Confort & sommeil, Désinfection & consommables, Appareils médicaux |
| Sous-catégorie | Facultatif (Cervical, Dos & posture, Fauteuils roulants…) |
| Prix | En dinars, ex : `35` ou `35,500`. Vide = « Prix sur demande » |
| Disponible | `Oui` ou `Non` (Non = « Rupture de stock », impossible d'ajouter au panier) |
| Nouveau | `Oui` pour afficher le badge « Nouveau » et le mettre en page d'accueil |
| Description | Texte affiché sur la fiche produit |
| Photos | Nom de la photo du dossier `images/` (ex : `collier-c4`) **ou** lien de partage Google Drive. Plusieurs photos : séparez par `;` |
| Coloris | Pour les chaussures : `Nom \| photo \| couleur`, séparés par `;` — ex : `Noir \| sti-light-noir \| #1E1E1E; Dorée \| sti-light-doree \| #CDB98A` |
| Caractéristiques | Facultatif : `Poids: 2,8 kg; Charge max: 180 kg` |

**Ajouter un produit** : nouvelle ligne → Nom, Catégorie, Prix, Description, Photo.
**Supprimer un produit** : supprimez la ligne.

## Ajouter une photo depuis le téléphone (Google Drive)
1. Mettez la photo dans Google Drive.
2. Appui long → **Partager** → Accès : **Tous les utilisateurs disposant du lien** → **Copier le lien**.
3. Collez le lien dans la colonne **Photos**.

## Si vous aviez déjà installé le script avant cette version
Recopiez le nouveau `Code.gs` dans Apps Script, enregistrez, puis :
**Déployer → Gérer les déploiements → ✏️ (modifier) → Version : Nouvelle version → Déployer**.
L'adresse `/exec` reste la même. Google peut redemander l'autorisation (accepter).

---

# Page admin : les promotions

La page **admin.html** du site (ex : `https://…github.io/Paramedical-project1/admin.html`) permet de mettre
un produit en promo sans toucher au tableau : remise **en %** ou **en DT**, texte de la bande rouge
(ex : « Livraison gratuite »), date de fin. Sur la boutique, les produits en promo ont un ruban rouge,
l'ancien prix barré, et apparaissent dans la section **« Promos du moment »** de l'accueil et dans le menu **🔥 Promos**.

## Installer (une seule fois)
1. Recopiez le nouveau `Code.gs` dans Apps Script, enregistrez, puis
   **Déployer → Gérer les déploiements → ✏️ → Version : Nouvelle version → Déployer** (Google peut redemander l'autorisation).
2. Ouvrez `admin.html` et connectez-vous avec le mot de passe de départ qui vous a été donné
   (il n'est écrit nulle part dans les fichiers : seule son empreinte chiffrée est dans `Code.gs`).
3. Changez-le tout de suite : bouton **Mot de passe** dans la page admin.
4. Une fois connecté : À la première utilisation, 4 colonnes sont ajoutées à l'onglet Produits :
   **Promo type**, **Promo valeur**, **Texte promo**, **Fin promo**.

## Utiliser
- Cliquez sur 🔥 à côté d'un produit → choisissez **En %** ou **En DT** → remise, texte, date de fin → **Enregistrer**.
- Pour arrêter une promo : 🔥 → **Aucune** → Enregistrer. Une promo dont la date de fin est passée disparaît toute seule.
- Le changement apparaît sur le site en moins d'une minute.
- Les colonnes peuvent aussi se remplir à la main dans le tableau : Promo type = `%` ou `DT`, Promo valeur = `20`, Fin promo = `2026-12-31` ou `31/12/2026`.
- Mot de passe oublié : dans Apps Script, choisissez la fonction **reinitialiserMotDePasse** en haut puis **▶ Exécuter** : le mot de passe redevient celui de départ. Après 10 essais faux, la connexion est bloquée 15 minutes.

---

## Au quotidien
- Installez l'application **Google Sheets** sur le téléphone : toutes les commandes y sont.
- Colonne **Statut** : choisissez *Nouvelle → Confirmée → En livraison → Livrée* (ou *Annulée*).
- Si vous modifiez le script plus tard : **Déployer → Gérer les déploiements → ✏️ → Version : Nouvelle version → Déployer** (l'URL reste la même).

## Limites (gratuites)
- Environ 100 e-mails par jour avec un compte Gmail gratuit — largement suffisant pour une boutique.
- Pas de comptes clients. La page admin gère les prix et les promos ; le reste du catalogue se modifie dans le tableau.
