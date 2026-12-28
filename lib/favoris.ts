'use client';
// Favoris du visiteur : mémorisés dans le navigateur (localStorage) et synchronisés
// entre les pages via un événement « korika-favoris ».
import { useEffect, useState } from 'react';

const CLE = 'korika-favoris';

export function lireFavoris(): string[] {
  try { return JSON.parse(localStorage.getItem(CLE) || '[]'); } catch { return []; }
}

export function estFavori(id: string): boolean {
  return lireFavoris().includes(id);
}

// Ajoute ou retire un produit des favoris. Renvoie true s'il vient d'être ajouté.
export function basculerFavori(id: string): boolean {
  const liste = lireFavoris();
  const i = liste.indexOf(id);
  if (i >= 0) liste.splice(i, 1); else liste.unshift(id);
  try { localStorage.setItem(CLE, JSON.stringify(liste)); } catch {}
  window.dispatchEvent(new Event('korika-favoris'));
  return i < 0;
}

// Petit crochet : la liste des favoris, toujours à jour dans le composant qui l'utilise.
export function useFavoris(): string[] {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const maj = () => setIds(lireFavoris());
    maj();
    window.addEventListener('korika-favoris', maj);
    window.addEventListener('storage', maj);
    return () => { window.removeEventListener('korika-favoris', maj); window.removeEventListener('storage', maj); };
  }, []);
  return ids;
}
