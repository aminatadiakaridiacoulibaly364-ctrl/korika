'use client';
// Cœur des favoris : rouge quand le produit est en favori, contour sinon.
import { useEffect, useState } from 'react';
import { basculerFavori, estFavori } from '@/lib/favoris';

export default function HeartButton({ id, className = '' }: { id: string; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(estFavori(id)); const maj = () => setOn(estFavori(id)); window.addEventListener('korika-favoris', maj); return () => window.removeEventListener('korika-favoris', maj); }, [id]);
  return (
    <button type="button" aria-label={on ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOn(basculerFavori(id)); }}
      className={'grid h-9 w-9 place-items-center rounded-full bg-carte/90 shadow-sm transition hover:scale-110 ' + className}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? '#E0234D' : 'none'} stroke={on ? '#E0234D' : 'currentColor'} strokeWidth="2">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
    </button>
  );
}
