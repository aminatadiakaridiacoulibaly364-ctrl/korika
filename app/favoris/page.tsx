'use client';
// Favoris : les produits mis de côté par le visiteur (cœur sur chaque produit),
// gardés dans son navigateur.
import { useEffect, useState } from 'react';
import { useFavoris } from '@/lib/favoris';
import ProductCard from '@/components/ProductCard';

export default function Favoris() {
  const ids = useFavoris();
  const [produits, setProduits] = useState<any[]>([]);
  const [charge, setCharge] = useState(false);

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then((liste: any[]) => { setProduits(liste); setCharge(true); });
  }, []);

  const affiches = produits.filter(p => ids.includes(p.id));
  const cur = 'FCFA';
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-titre text-3xl">Mes favoris</h1>
      <p className="mt-2 text-gray-600">Vos coups de cœur, gardés sur ce téléphone. Touchez le cœur d'un produit pour l'ajouter ou l'enlever.</p>
      {charge && !affiches.length && (
        <p className="mt-8 rounded-2xl bg-carte p-6 text-center text-gray-500 shadow-sm">
          Aucun favori pour l'instant. Parcourez la <a href="/catalogue" className="text-or-fonce underline">boutique</a> et touchez le cœur ♥ sur les produits qui vous plaisent.
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {affiches.map(p => <ProductCard key={p.id} p={p} currency={cur} />)}
      </div>
    </div>
  );
}
