'use client';
import Link from 'next/link';
import React from 'react';
import HeartButton from '@/components/HeartButton';

// Carte produit. Deux variantes : « defaut » (classique) et « compact » (façon
// application de shopping : carte serrée, bandeau d'économie, prix en avant).
export default function ProductCard({ p, currency = 'FCFA', variant = 'defaut' }: { p: any; currency?: string; variant?: 'defaut' | 'compact' }) {
  const images = JSON.parse(p.images || '[]');
  const price = p.promoPrice && p.promoPrice < p.price ? p.promoPrice : p.price;
  const promo = !!(p.promoPrice && p.promoPrice < p.price);
  const economie = promo ? p.price - p.promoPrice : 0;

  if (variant === 'compact') {
    return (
      <div className="group relative overflow-hidden rounded-xl bg-carte shadow-sm ring-1 ring-black/5">
        {/* Le cœur des favoris reste cliquable sans ouvrir la page produit. */}
        <HeartButton id={p.id} className="absolute right-2 top-2 z-10" />
        <Link href={`/produit/${p.slug}`} className="block">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-creme">
            {images[0] && <img src={images[0]} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
            {promo && (
              <span className="absolute bottom-0 left-0 right-0 bg-or py-1 text-center text-[11px] font-bold text-nuit">
                Économisez {economie.toLocaleString('fr-FR')} {currency}
              </span>
            )}
            {p.stock === 0 && <span className="absolute inset-0 grid place-items-center bg-black/50 text-sm font-semibold text-white">Épuisé</span>}
          </div>
          <div className="p-2">
            <p className="truncate text-xs text-encre/80">{p.name}</p>
            <p className="mt-0.5 flex items-baseline gap-1">
              <span className="text-sm font-extrabold text-or-fonce">{price.toLocaleString('fr-FR')}</span>
              <span className="text-[10px] text-encre/60">{currency}</span>
              {promo && <span className="text-[10px] text-encre/40 line-through">{p.price.toLocaleString('fr-FR')}</span>}
            </p>
          </div>
        </Link>
      </div>
    );
  }

  return (
    <div className="card fade-in relative overflow-hidden">
      {/* Le cœur des favoris reste cliquable sans ouvrir la page produit. */}
      <HeartButton id={p.id} className="absolute right-2 top-2 z-10" />
      <Link href={`/produit/${p.slug}`} className="block">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-creme">
          {images[0] && <img src={images[0]} alt={p.name} className="h-full w-full object-cover transition duration-500 hover:scale-105" />}
          {promo && (
            <span className="absolute left-3 top-3 rounded-full bg-or px-3 py-1 text-xs font-bold text-nuit">Promo</span>
          )}
          {p.stock === 0 && <span className="absolute inset-0 grid place-items-center bg-black/50 font-semibold text-white">Épuisé</span>}
        </div>
        <div className="p-3">
          <p className="truncate font-medium">{p.name}</p>
          <p className="mt-1 text-sm">
            <span className="font-semibold">{price.toLocaleString('fr-FR')} {currency}</span>
            {promo && <span className="ml-2 text-gray-400 line-through">{p.price.toLocaleString('fr-FR')} {currency}</span>}
          </p>
        </div>
      </Link>
    </div>
  );
}
