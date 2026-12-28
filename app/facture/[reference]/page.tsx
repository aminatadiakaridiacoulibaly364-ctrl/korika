// Facture en ligne d'une commande, retrouvée par son numéro. Consultable, imprimable en PDF.
import { prisma } from '@/lib/db';
import PrintButton from '@/components/PrintButton';

export const dynamic = 'force-dynamic';

export default async function Facture({ params }: { params: { reference: string } }) {
  const reference = decodeURIComponent(params.reference);
  const [order, settings] = await Promise.all([
    prisma.order.findUnique({ where: { reference }, include: { items: true } }),
    prisma.settings.findUnique({ where: { id: 'main' } })
  ]);
  if (!order) return <p className="py-24 text-center text-gray-500">Facture introuvable.</p>;
  const cur = settings?.currency || 'FCFA';
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-3xl bg-carte p-8 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-titre text-2xl">{settings?.storeName || 'KORIKA COLLECTION'}</p>
            <p className="text-sm text-gray-500">Facture d'achat</p>
          </div>
          <div className="text-right text-sm text-gray-500">
            <p><strong className="text-encre">{order.reference}</strong></p>
            <p>{new Date(order.createdAt).toLocaleString('fr-FR')}</p>
          </div>
        </div>
        <hr className="my-6 border-black/5" />
        <p className="text-sm">Client : <strong>{order.fullName}</strong></p>
        <p className="text-sm text-gray-500">{order.city}, {order.district} : livraison « {order.deliveryMode} », paiement {order.paymentMethod === 'paiement_livraison' ? 'à la livraison' : order.paymentMethod}.</p>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="py-2">Article</th><th className="py-2">Qté</th><th className="py-2 text-right">Prix</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map(i => (
              <tr key={i.id} className="border-b border-black/5">
                <td className="py-2">{i.name} <span className="text-gray-400">(taille {i.size}, couleur {i.color})</span></td>
                <td className="py-2">{i.quantity}</td>
                <td className="py-2 text-right">{(i.unitPrice * i.quantity).toLocaleString('fr-FR')} {cur}</td>
              </tr>
            ))}
            <tr><td className="py-2" colSpan={2}>Frais de livraison</td><td className="py-2 text-right">{order.deliveryFee.toLocaleString('fr-FR')} {cur}</td></tr>
            <tr className="border-t-2 border-black/40"><td className="py-3 font-bold">Total à payer</td><td className="py-3 text-right font-bold">{order.total.toLocaleString('fr-FR')} {cur}</td></tr>
          </tbody>
        </table>
        <p className="mt-6 text-xs text-gray-400">
          Merci de votre confiance ! Une question sur cette facture ? Écrivez-nous sur WhatsApp au +{(settings?.whatsappNumber || '').replace(/\D/g, '')}.
        </p>
      </div>
      <PrintButton />
    </div>
  );
}
