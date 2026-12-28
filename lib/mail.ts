// Envoi des factures par e-mail (nodemailer + SMTP configuré dans Vercel).
// Si SMTP n'est pas encore configuré, l'envoi est simplement ignoré : la facture
// reste consultable en ligne à /facture/<numéro>.
import nodemailer from 'nodemailer';

export function smtpConfigure() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
}

export function htmlFacture(order: any, settings: any) {
  const cur = settings?.currency || 'FCFA';
  const lignes = order.items.map((i: any) =>
    `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${i.name} <span style="color:#888">(taille ${i.size}, couleur ${i.color})</span></td><td style="text-align:right;white-space:nowrap;padding:8px 0;border-bottom:1px solid #eee">${i.quantity} × ${Number(i.unitPrice).toLocaleString('fr-FR')} ${cur}</td></tr>`).join('');
  return `<!doctype html><html lang="fr"><body style="font-family:Arial,Helvetica,sans-serif;background:#faf6f4;padding:24px">
  <div style="max-width:560px;margin:auto;background:#fff;border-radius:16px;padding:32px">
    <p style="margin:0;font-size:22px;font-weight:700">${settings?.storeName || 'KORIKA COLLECTION'}</p>
    <p style="margin:4px 0 0;color:#777;font-size:13px">Facture d'achat</p>
    <hr style="border:none;border-top:1px solid #eee;margin:20px 0" />
    <p style="margin:0;font-size:15px">Bonjour ${order.fullName},</p>
    <p style="margin:8px 0;color:#444;font-size:14px">Merci pour votre commande ! Voici votre facture, elle est aussi disponible en ligne : <a href="${process.env.SITE_URL || ''}/facture/${order.reference}">voir la facture en ligne</a>.</p>
    <p style="margin:16px 0 4px;font-size:13px;color:#777">Numéro de commande : <strong>${order.reference}</strong><br />Date : ${new Date(order.createdAt).toLocaleString('fr-FR')}</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${lignes}
      <tr><td style="padding:8px 0">Frais de livraison (${order.deliveryMode})</td><td style="text-align:right">${Number(order.deliveryFee).toLocaleString('fr-FR')} ${cur}</td></tr>
      <tr><td style="padding:12px 0;font-weight:700;border-top:2px solid #333">Total à payer</td><td style="text-align:right;font-weight:700;border-top:2px solid #333;padding:12px 0">${Number(order.total).toLocaleString('fr-FR')} ${cur}</td></tr>
    </table>
    <p style="margin:16px 0 0;color:#666;font-size:13px">Paiement : ${order.paymentMethod === 'paiement_livraison' ? 'à la livraison' : order.paymentMethod}. Une question ? Écrivez-nous sur WhatsApp au +${(settings?.whatsappNumber || '').replace(/\D/g, '')}.</p>
    <p style="margin:24px 0 0;color:#999;font-size:12px">À bientôt sur ${settings?.storeName || 'KORIKA COLLECTION'} !</p>
  </div></body></html>`;
}

// Renvoie true si le mail est parti, false si SMTP n'est pas configuré (le mail reste à configurer côté Vercel).
export async function envoyerFacture(order: any, settings: any, to?: string) {
  const dest = to || (order as any).email;
  if (!dest) return false;
  const t = smtpConfigure();
  if (!t) return false;
  const from = process.env.SMTP_FROM || process.env.SMTP_USER!;
  await t.sendMail({
    from, to: dest,
    subject: `Votre facture ${order.reference} : ${settings?.storeName || 'KORIKA COLLECTION'}`,
    html: htmlFacture(order, settings)
  });
  return true;
}
