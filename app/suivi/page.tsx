'use client';
// Suivi de commande : le client entre son numéro (ex. KOR-XXXXXX12) et voit où en est sa livraison.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

const ETAPES = [
  { id: 'en_attente', label: 'Commande reçue' },
  { id: 'confirmee', label: 'Confirmée' },
  { id: 'en_livraison', label: 'En livraison' },
  { id: 'livree', label: 'Livrée' }
];
const LIBELLES: Record<string, string> = { en_attente: 'Commande reçue', confirmee: 'Confirmée', en_livraison: 'En livraison', livree: 'Livrée', annulee: 'Annulée' };

export default function Suivi() {
  const sp = useSearchParams();
  const [ref, setRef] = useState('');
  const [data, setData] = useState<any>(null);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  const chercher = async (reference: string) => {
    if (!reference.trim()) return;
    setChargement(true); setErreur(''); setData(null);
    const res = await fetch('/api/orders/track?reference=' + encodeURIComponent(reference.trim()));
    const d = await res.json();
    setChargement(false);
    if (!res.ok) return setErreur(d.error || 'Introuvable.');
    setData(d);
  };
  useEffect(() => { const r = sp.get('ref'); if (r) { setRef(r); chercher(r); } /* eslint-disable-next-line */ }, []);

  const idx = data ? ETAPES.findIndex(e => e.id === data.status) : -1;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-titre text-3xl">Suivi de commande</h1>
      <p className="mt-2 text-gray-600">Entrez le numéro reçu à la commande (il commence par KOR-).</p>
      <form onSubmit={(e) => { e.preventDefault(); chercher(ref); }} className="mt-4 flex gap-2">
        <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="KOR-..." className="w-full rounded-full border border-gray-200 px-4 py-3" />
        <button className="btn-or whitespace-nowrap">Suivre</button>
      </form>

      {chargement && <p className="mt-6 text-gray-500">Recherche...</p>}
      {erreur && <p className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{erreur}</p>}

      {data && (
        <div className="mt-6 rounded-3xl bg-carte p-6 shadow-sm">
          {data.status === 'annulee' ? (
            <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">Cette commande a été annulée. Contactez-nous sur WhatsApp si c'est une erreur.</p>
          ) : (
            <div className="flex items-center">
              {ETAPES.map((e, i) => (
                <div key={e.id} className="flex flex-1 items-center last:flex-none">
                  <div className="text-center">
                    <div className={'mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-bold ' + (i <= idx ? 'bg-or text-white' : 'bg-gray-100 text-gray-400')}>{i + 1}</div>
                    <p className={'mt-1 w-20 text-center text-xs ' + (i <= idx ? 'font-semibold' : 'text-gray-400')}>{e.label}</p>
                  </div>
                  {i < ETAPES.length - 1 && <div className={'mx-1 h-1 flex-1 rounded ' + (i < idx ? 'bg-or' : 'bg-gray-200')} />}
                </div>
              ))}
            </div>
          )}
          <p className="mt-4 text-sm text-gray-500">
            Commande <strong>{data.reference}</strong> passée le {new Date(data.createdAt).toLocaleDateString('fr-FR')} : livraison « {data.deliveryMode} ».
          </p>
          <div className="mt-3 border-t pt-3 text-sm">
            {data.items.map((i: any, k: number) => (
              <p key={k} className="flex justify-between py-1"><span>{i.name} ({i.size}, {i.color}) x{i.quantity}</span><span>{(i.unitPrice * i.quantity).toLocaleString('fr-FR')} FCFA</span></p>
            ))}
            <p className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{data.total.toLocaleString('fr-FR')} FCFA</span></p>
          </div>
          <p className="mt-4 rounded-2xl bg-or/10 p-3 text-sm">Une question sur cette livraison ? Écrivez-nous sur WhatsApp avec votre numéro {data.reference}.</p>
        </div>
      )}
    </div>
  );
}
