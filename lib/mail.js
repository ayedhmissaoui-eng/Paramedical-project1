// E-mails par Gmail : variables d'environnement GMAIL_USER et GMAIL_APP_PASSWORD (mot de passe d'application Google).
import nodemailer from 'nodemailer';
import { esc, dt } from './util.js';

export const mailConfigured = () => !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

let tr = null;
function transport() {
  return tr || (tr = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: String(process.env.GMAIL_APP_PASSWORD).replace(/\s/g, '') },
  }));
}
export async function sendMail({ to, subject, html, replyTo, fromName }) {
  if (!mailConfigured()) throw new Error('E-mail non configuré');
  await transport().sendMail({ from: { name: fromName, address: process.env.GMAIL_USER }, to, subject, html, replyTo });
}
export const notifyList = mail => String(mail.notify || '').split(/[,;\s]+/).map(s => s.trim()).filter(s => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s));

const wrap = inner => `<div style="font-family:Arial,sans-serif;max-width:600px;color:#1F2A30">${inner}</div>`;
function table(o) {
  const rows = o.items.map(i => `<tr><td style="padding:8px;border-bottom:1px solid #eee">${esc(i.name)}${i.variant ? '<br><small style="color:#777">' + esc(i.variant) + '</small>' : ''}${i.promo ? '<br><small style="color:#E0352B">Promo ' + esc(i.promo) + '</small>' : ''}</td>
    <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td>
    <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${i.price ? dt(i.price * i.qty) : 'à confirmer'}</td></tr>`).join('');
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">
    <tr style="background:#f5f7f8"><th style="padding:8px;text-align:left">Produit</th><th style="padding:8px">Qté</th><th style="padding:8px;text-align:right">Prix</th></tr>
    ${rows}
    <tr><td colspan="2" style="padding:8px">Livraison</td><td style="padding:8px;text-align:right">${o.shipping ? dt(o.shipping) : 'Gratuite'}</td></tr>
    <tr><td colspan="2" style="padding:8px;font-weight:bold">Total TTC</td><td style="padding:8px;text-align:right;font-weight:bold;color:#1F9D55">${dt(o.total)}</td></tr>
  </table>${o.unpriced ? '<p style="color:#777;font-size:13px">+ articles « prix sur demande », prix confirmé par téléphone.</p>' : ''}`;
}
const addr = o => o.ville && o.ville !== '—' ? `${esc(o.adresse)}, ${esc(o.ville)} — ${esc(o.gouv)}` : esc(o.adresse);

export function mailShop(o) {
  return wrap(`<h2 style="color:#1F9D55">Nouvelle commande ${esc(o.ref)}</h2>
    <p><b>Client :</b> ${esc(o.titre)} ${esc(o.prenom)} ${esc(o.nom)}<br>
    <b>Téléphone :</b> <a href="tel:${esc(o.tel)}">${esc(o.tel)}</a><br>
    ${o.email ? '<b>E-mail :</b> ' + esc(o.email) + '<br>' : ''}
    <b>Livraison :</b> ${esc(o.ship)}<br><b>Adresse :</b> ${addr(o)}
    ${o.note ? '<br><b>Remarque :</b> ' + esc(o.note) : ''}</p>
    ${table(o)}
    <p style="color:#777;font-size:13px">Paiement à la livraison. La commande est dans l'admin du site, rubrique « Commandes ».</p>`);
}
export function mailClient(o, shop) {
  return wrap(`<h2 style="color:#1F9D55">Merci pour votre commande, ${esc(o.prenom)} !</h2>
    <p>Nous avons bien reçu votre commande <b>${esc(o.ref)}</b>. Nous vous appelons très vite au <b>${esc(o.tel)}</b> pour confirmer la livraison.</p>
    ${table(o)}
    <p><b>Livraison :</b> ${esc(o.ship)}<br><b>Adresse :</b> ${addr(o)}<br><b>Paiement :</b> à la livraison, en espèces.</p>
    ${footer(shop)}`);
}
const STATUS_TEXT = {
  'Confirmée': 'Votre commande est confirmée. Nous la préparons.',
  'En livraison': 'Votre commande est en route ! Le livreur vous appellera avant de passer.',
  'Livrée': 'Votre commande a été livrée. Merci pour votre confiance !',
  'Annulée': 'Votre commande a été annulée. Pour toute question, contactez-nous.',
};
export const statusMailable = s => !!STATUS_TEXT[s];
export function mailStatus(o, shop) {
  return wrap(`<h2 style="color:#1F9D55">Commande ${esc(o.ref)} : ${esc(o.status)}</h2>
    <p>Bonjour ${esc(o.prenom)},</p><p>${STATUS_TEXT[o.status]}</p>
    ${table(o)}${footer(shop)}`);
}
const footer = shop => `<p>Une question ? Appelez-nous au <b>${esc(shop.phone)}</b> ou répondez à cet e-mail.</p>
  <p style="color:#777;font-size:13px">${esc(shop.name)} — ${esc(shop.address)}</p>`;
