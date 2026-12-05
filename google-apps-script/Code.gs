/**
 * ============================================================
 *  La Médicale de Tunisie — Réception des commandes du site
 * ============================================================
 *  Ce script reçoit chaque commande envoyée par le site et :
 *    1. l'enregistre dans l'onglet « Commandes » de ce Google Sheets
 *    2. envoie un e-mail à la boutique
 *    3. envoie un e-mail de confirmation au client (s'il a donné son e-mail)
 *
 *  ➜ Modifiez seulement les 3 lignes ci-dessous si besoin.
 *  ➜ Voir le guide : INSTALLATION-COMMANDES.md
 * ============================================================
 */
// E-mail qui reçoit les nouvelles commandes.
// Laissez vide ('') pour utiliser automatiquement le Gmail qui possède ce tableau.
const BOUTIQUE_EMAIL_REGLAGE = '';
const BOUTIQUE_NOM   = 'La Médicale de Tunisie';
const BOUTIQUE_TEL   = '92 689 974';

const ONGLET = 'Commandes';
const COLONNES = ['Date', 'Référence', 'Statut', 'Client', 'Téléphone', 'E-mail', 'Gouvernorat', 'Ville', 'Adresse', 'Livraison', 'Produits', 'Total (TND)', 'Prix à confirmer', 'Remarque'];

function doPost(e) {
  let o;
  try { o = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Requête invalide' }); }
  if (o && o.action) return admin_(o);   // page admin.html (promos)
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (o.website) return json_({ ok: true }); // piège anti-robots : champ caché rempli = spam
    if (!o.ref || !o.tel || !o.items || !o.items.length) throw new Error('Commande incomplète');

    const sh = feuille_();
    const produits = o.items.map(i => `${i.name}${i.variant ? ' (' + i.variant + ')' : ''}${i.promo ? ' [promo ' + i.promo + ']' : ''} × ${i.qty}${i.price ? ' — ' + dt_(i.price * i.qty) : ' — prix à confirmer'}`).join('\n');
    sh.appendRow([
      new Date(), o.ref, 'Nouvelle',
      `${o.titre || ''} ${o.prenom || ''} ${o.nom || ''}`.trim(),
      "'" + o.tel, o.email || '', o.gouv || '', o.ville || '', o.adresse || '',
      o.ship || '', produits, Number(o.total) || 0, o.unpriced ? 'Oui' : '', o.note || ''
    ]);
    sh.getRange(sh.getLastRow(), 1, 1, COLONNES.length).setVerticalAlignment('top').setWrap(true);

    // E-mails : une erreur d'e-mail n'empêche jamais l'enregistrement de la commande
    const boutique = boutiqueEmail_();
    try {
      if (boutique) MailApp.sendEmail({
        to: boutique,
        subject: `🛒 Nouvelle commande ${o.ref} — ${o.prenom || ''} ${o.nom || ''} (${dt_(o.total)})`,
        htmlBody: mailBoutique_(o),
        name: 'Site ' + BOUTIQUE_NOM,
        replyTo: o.email || boutique
      });
    } catch (err) { console.error('E-mail boutique : ' + err); }

    try {
      if (o.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) MailApp.sendEmail(Object.assign({
        to: o.email,
        subject: `Confirmation de votre commande ${o.ref} — ${BOUTIQUE_NOM}`,
        htmlBody: mailClient_(o),
        name: BOUTIQUE_NOM
      }, boutique ? { replyTo: boutique } : {}));
    } catch (err) { console.error('E-mail client : ' + err); }
    return json_({ ok: true, ref: o.ref });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Lecture du catalogue : le site appelle  .../exec?action=products
 * et reçoit le contenu de l'onglet « Produits » (une ligne = un produit).
 * Mis en cache 60 secondes : une modification du tableau apparaît sur le site en 1 minute maximum.
 */
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'products') {
    const cache = CacheService.getScriptCache();
    const hit = cache.get('produits');
    if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_PRODUITS);
    if (!sh) return json_({ ok: false, error: 'Onglet « ' + ONGLET_PRODUITS + ' » introuvable' });
    const v = sh.getDataRange().getDisplayValues();
    const tete = (v.shift() || []).map(cle_);
    const products = v.filter(r => r.some(c => String(c).trim()))
      .map(r => { const o = {}; tete.forEach((h, i) => { if (h) o[h] = String(r[i]).trim(); }); return o; });
    const out = JSON.stringify({ ok: true, updated: new Date().toISOString(), products });
    try { cache.put('produits', out, 60); } catch (err) {}
    return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
  }
  return json_({ ok: true, message: 'Réception des commandes : OK' });
}

// Dès qu'on modifie l'onglet Produits, on vide le cache : le site voit le changement tout de suite.
function onEdit(e) {
  try { if (e.range.getSheet().getName() === ONGLET_PRODUITS) CacheService.getScriptCache().remove('produits'); } catch (err) {}
}

/* ============================================================
 *  PAGE ADMIN (admin.html) — gestion des promotions
 *  Mot de passe : menu « 🛒 Boutique → Définir le mot de passe admin » dans le tableau.
 *  Il est enregistré chiffré dans les propriétés du script, jamais dans ce fichier.
 * ============================================================ */
const COLONNES_PROMO = ['Promo type', 'Promo valeur', 'Texte promo', 'Fin promo'];
// Mot de passe de départ (seule son empreinte chiffrée est ici). Remplacé dès qu'on le change depuis la page admin.
const ADMIN_SEL_DEFAUT  = 'a52b9822cd2fae96f7c8502f';
const ADMIN_HASH_DEFAUT = 'R9+mNS5zW702xTbJg4VGGODzd0cXXI0B5xP3Gp7Y4xY=';
const CHAMPS_MODIFIABLES = ['prix', 'promo_type', 'promo_valeur', 'texte_promo', 'fin_promo'];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('🛒 Boutique')
    .addItem('Définir le mot de passe admin', 'definirMotDePasse')
    .addToUi();
}
function definirMotDePasse() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Mot de passe admin', 'Choisissez le mot de passe de la page admin du site (8 caractères minimum) :', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const p = r.getResponseText().trim();
  if (p.length < 8) { ui.alert('Le mot de passe doit faire au moins 8 caractères.'); return; }
  setMotDePasse_(p);
  ui.alert('Mot de passe enregistré. Utilisez-le pour vous connecter sur la page admin.html du site.');
}
// MOT DE PASSE OUBLIÉ : en haut de l'éditeur Apps Script, choisissez « reinitialiserMotDePasse »
// dans la liste des fonctions, puis cliquez sur ▶ Exécuter. Le mot de passe redevient celui de départ.
function reinitialiserMotDePasse() {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('ADMIN_SEL');
  props.deleteProperty('ADMIN_HASH');
  CacheService.getScriptCache().remove('admin_essais');
  console.log('Mot de passe admin remis à celui de départ.');
}
function setMotDePasse_(p) {
  const props = PropertiesService.getScriptProperties();
  const sel = Utilities.getUuid();
  props.setProperties({ ADMIN_SEL: sel, ADMIN_HASH: hash_(sel, p) });
}
function hash_(sel, p) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, sel + '|' + String(p || ''), Utilities.Charset.UTF_8));
}

function admin_(o) {
  const props = PropertiesService.getScriptProperties();
  const sel = props.getProperty('ADMIN_SEL') || ADMIN_SEL_DEFAUT, attendu = props.getProperty('ADMIN_HASH') || ADMIN_HASH_DEFAUT;
  const cache = CacheService.getScriptCache();
  const essais = Number(cache.get('admin_essais') || 0);
  if (essais >= 10) return json_({ ok: false, error: 'Trop d’essais. Réessayez dans 15 minutes.' });
  if (hash_(sel, String(o.pwd || '').trim()) !== attendu) {
    cache.put('admin_essais', String(essais + 1), 900);
    Utilities.sleep(700);
    return json_({ ok: false, error: 'BAD_PASSWORD' });
  }
  try {
    if (o.action === 'admin_login') return json_({ ok: true });
    if (o.action === 'admin_products') return json_(Object.assign({ ok: true }, lireProduits_()));
    if (o.action === 'admin_save') return enregistrerProduit_(o);
    if (o.action === 'admin_password') {
      const p = String(o.nouveau || '').trim();
      if (p.length < 8) throw new Error('Le nouveau mot de passe doit faire au moins 8 caractères.');
      setMotDePasse_(p);
      return json_({ ok: true });
    }
    throw new Error('Action inconnue');
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function ongletProduits_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ONGLET_PRODUITS);
  if (!sh) throw new Error('Onglet « ' + ONGLET_PRODUITS + ' » introuvable');
  // Ajoute les colonnes de promo si elles n'existent pas encore
  const tete = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0].map(cle_);
  const manquantes = COLONNES_PROMO.filter(c => tete.indexOf(cle_(c)) < 0);
  if (manquantes.length) {
    const col = sh.getLastColumn() + 1;
    sh.getRange(1, col, 1, manquantes.length).setValues([manquantes]).setFontWeight('bold');
    sh.getRange(1, col, Math.max(sh.getMaxRows(), 2), manquantes.length).setNumberFormat('@');
  }
  return sh;
}
function lireProduits_() {
  const sh = ongletProduits_();
  const v = sh.getDataRange().getDisplayValues();
  const cles = (v.shift() || []).map(cle_);
  const rows = [];
  v.forEach((r, i) => {
    if (!r.some(c => String(c).trim())) return;
    const o = { _row: i + 2 };
    cles.forEach((h, k) => { if (h) o[h] = String(r[k]).trim(); });
    rows.push(o);
  });
  return { rows };
}
function enregistrerProduit_(o) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = ongletProduits_();
    const cles = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(cle_);
    const ligne = Number(o.row);
    if (!(ligne >= 2 && ligne <= sh.getLastRow())) throw new Error('Ligne introuvable');
    const colNom = cles.indexOf('nom') + 1;
    if (!colNom || sh.getRange(ligne, colNom).getDisplayValue().trim() !== String(o.nom || '').trim())
      throw new Error('Le tableau a changé entre-temps. Rechargez la page.');

    const f = o.fields || {};
    const type = String(f.promo_type || '');
    if (['', '%', 'DT'].indexOf(type) < 0) throw new Error('Type de promo invalide');
    const prix = parseFloat(String(f.prix || '').replace(/\s/g, '').replace(',', '.'));
    const val = parseFloat(String(f.promo_valeur || '').replace(/\s/g, '').replace(',', '.'));
    if (type) {
      if (!(prix > 0)) throw new Error('Indiquez un prix de vente pour mettre une promo.');
      if (!(val > 0)) throw new Error('Indiquez la remise.');
      if (type === '%' && val >= 100) throw new Error('La remise en % doit être inférieure à 100.');
      if (type === 'DT' && val >= prix) throw new Error('La remise en DT doit être inférieure au prix.');
    }
    const valeurs = {
      prix: prix > 0 ? prix : '',
      promo_type: type,
      promo_valeur: type ? String(val).replace('.', ',') : '',
      texte_promo: type ? String(f.texte_promo || '').trim().slice(0, 40) : '',
      fin_promo: type && /^\d{4}-\d{2}-\d{2}$/.test(String(f.fin_promo || '')) ? f.fin_promo : ''
    };
    CHAMPS_MODIFIABLES.forEach(k => {
      const c = cles.indexOf(k) + 1;
      if (!c) return;
      const cell = sh.getRange(ligne, c);
      if (k !== 'prix') cell.setNumberFormat('@');
      cell.setValue(valeurs[k]);
    });
    CacheService.getScriptCache().remove('produits');
    const r = sh.getRange(ligne, 1, 1, cles.length).getDisplayValues()[0];
    const out = { _row: ligne };
    cles.forEach((h, k) => { if (h) out[h] = String(r[k]).trim(); });
    return json_({ ok: true, row: out });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- outils ---------- */
const ONGLET_PRODUITS = 'Produits';
// E-mail de la boutique : celui du réglage, sinon le propriétaire du tableau (calculé seulement à l'envoi d'une commande).
function boutiqueEmail_() {
  if (BOUTIQUE_EMAIL_REGLAGE) return BOUTIQUE_EMAIL_REGLAGE;
  try { return SpreadsheetApp.getActiveSpreadsheet().getOwner().getEmail(); } catch (e) {}
  try { return Session.getEffectiveUser().getEmail(); } catch (e) {}
  return '';
}
function cle_(h) { return String(h).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
function feuille_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ONGLET);
  if (!sh) sh = ss.insertSheet(ONGLET, 0);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLONNES);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLONNES.length).setFontWeight('bold').setBackground('#2A9D5C').setFontColor('#FFFFFF');
    sh.setColumnWidth(11, 320);
    sh.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(['Nouvelle', 'Confirmée', 'En livraison', 'Livrée', 'Annulée']).build());
  }
  return sh;
}
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function dt_(n) { return (Number(n) || 0).toFixed(3).replace('.', ',') + ' TND'; }
function h_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function tableau_(o) {
  const lignes = o.items.map(i => `<tr><td style="padding:8px;border-bottom:1px solid #eee">${h_(i.name)}${i.variant ? '<br><small style="color:#777">' + h_(i.variant) + '</small>' : ''}</td>
    <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td>
    <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${i.price ? dt_(i.price * i.qty) : 'à confirmer'}</td></tr>`).join('');
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">
    <tr style="background:#f5f7f8"><th style="padding:8px;text-align:left">Produit</th><th style="padding:8px">Qté</th><th style="padding:8px;text-align:right">Prix</th></tr>
    ${lignes}
    <tr><td colspan="2" style="padding:8px">Livraison</td><td style="padding:8px;text-align:right">Gratuite</td></tr>
    <tr><td colspan="2" style="padding:8px;font-weight:bold">Total TTC</td><td style="padding:8px;text-align:right;font-weight:bold;color:#2A9D5C">${dt_(o.total)}</td></tr>
  </table>${o.unpriced ? '<p style="color:#777;font-size:13px">+ articles « prix sur demande », prix confirmé par téléphone.</p>' : ''}`;
}
function mailBoutique_(o) {
  return `<div style="font-family:Arial,sans-serif;max-width:600px">
    <h2 style="color:#2A9D5C">Nouvelle commande ${h_(o.ref)}</h2>
    <p><b>Client :</b> ${h_(o.titre)} ${h_(o.prenom)} ${h_(o.nom)}<br>
    <b>Téléphone :</b> <a href="tel:${h_(o.tel)}">${h_(o.tel)}</a><br>
    ${o.email ? '<b>E-mail :</b> ' + h_(o.email) + '<br>' : ''}
    <b>Livraison :</b> ${h_(o.ship)}<br>
    <b>Adresse :</b> ${h_(o.adresse)}, ${h_(o.ville)} — ${h_(o.gouv)}
    ${o.note ? '<br><b>Remarque :</b> ' + h_(o.note) : ''}</p>
    ${tableau_(o)}
    <p style="color:#777;font-size:13px">Paiement à la livraison. La commande est aussi enregistrée dans le tableau Google Sheets « Commandes ».</p></div>`;
}
function mailClient_(o) {
  return `<div style="font-family:Arial,sans-serif;max-width:600px">
    <h2 style="color:#2A9D5C">Merci pour votre commande, ${h_(o.prenom)} !</h2>
    <p>Nous avons bien reçu votre commande <b>${h_(o.ref)}</b>. Nous vous appelons très vite au <b>${h_(o.tel)}</b> pour confirmer la livraison.</p>
    ${tableau_(o)}
    <p><b>Livraison :</b> ${h_(o.ship)}<br><b>Adresse :</b> ${h_(o.adresse)}, ${h_(o.ville)} — ${h_(o.gouv)}<br><b>Paiement :</b> à la livraison, en espèces.</p>
    <p>Une question ? Appelez-nous au <b>${BOUTIQUE_TEL}</b> ou répondez à cet e-mail.</p>
    <p style="color:#777;font-size:13px">${BOUTIQUE_NOM} — Colisée Soula, local 137, Manar 2 — Tunis</p></div>`;
}
