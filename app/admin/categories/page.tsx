'use client';
// Gestion des catégories et collections.
// Photos : on n'colle plus d'URL. On choisit une photo dans la photothèque du site
// ou on en ajoute une depuis l'appareil (elle rejoint la photothèque, comme pour les produits).
// Chaque catégorie est modifiable (nom et photo) ou supprimable.
import { useEffect, useRef, useState } from 'react';

export default function Categories() {
  const [list, setList] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]); // la photothèque
  const [name, setName] = useState('');
  const [image, setImage] = useState(''); // photo choisie pour la catégorie en cours
  const [editingId, setEditingId] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const load = () => {
    fetch('/api/categories').then(r => r.json()).then(setList);
    fetch('/api/media').then(r => r.json()).then((d) => setGallery(Array.isArray(d) ? d : []));
  };
  useEffect(load, []);

  const openGallery = () => fileInput.current?.click();

  // Envoie les photos choisies : elles rejoignent la photothèque, puis la première devient la photo de la catégorie.
  const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true); setMsg('');
    const fd = new FormData();
    Array.from(files).forEach(file => fd.append('files', file));
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    e.target.value = ''; // permet de re-choisir la même photo ensuite
    if (!res.ok) return setMsg(data.error || "Erreur pendant l'envoi des photos.");
    setImage(data.urls[0]);
    load();
  };

  const reset = () => { setEditingId(null); setName(''); setImage(''); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('');
    const res = await fetch('/api/categories', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingId, name, image })
    });
    const d = await res.json();
    if (!res.ok) return setMsg(d.error || 'Erreur lors de l\'enregistrement.');
    setMsg(editingId ? 'Catégorie modifiée.' : 'Catégorie ajoutée.');
    reset(); load();
  };

  const startEdit = (c: any) => {
    setEditingId(c.id); setName(c.name); setImage(c.image || ''); setMsg('');
    window.scrollTo(0, 0);
  };

  const del = async (id: string) => {
    const res = await fetch('/api/categories', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    const d = await res.json(); setMsg(d.error || 'Catégorie supprimée.'); load();
  };

  return (
    <div>
      <h1 className="font-titre text-3xl">Catégories & collections</h1>
      <form onSubmit={save} className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-3">
          <input required value={name} onChange={e => setName(e.target.value)} placeholder="Nom (ex : Robes)" className="rounded-xl border border-gray-200 px-3 py-2 text-sm" />
          <button type="button" onClick={openGallery} className="inline-block cursor-pointer rounded-full border-2 border-dashed border-or px-5 py-2 text-sm font-semibold text-or-fonce hover:bg-or/10">
            {uploading ? 'Envoi en cours...' : '+ Ajouter des photos'}
          </button>
          <input ref={fileInput} type="file" accept="image/*" multiple className="absolute h-0 w-0 opacity-0" onChange={onFiles} />
        </div>
        {image && (
          <div className="flex items-center gap-3">
            <img src={image} alt="Photo choisie" className="h-20 w-16 rounded-lg object-cover" />
            <button type="button" onClick={() => setImage('')} className="text-sm text-red-500 hover:underline">Retirer la photo</button>
          </div>
        )}
        {gallery.length > 0 && (
          <div>
            <p className="mb-1 text-sm font-medium">Photothèque : touchez une photo pour la choisir</p>
            <div className="flex flex-wrap gap-2">
              {gallery.map((m: any) => (
                <img key={m.id} src={m.url} alt="" onClick={() => setImage(m.url)}
                  className={'h-20 w-16 cursor-pointer rounded-lg object-cover transition ' + (image === m.url ? 'ring-2 ring-or-fonce ring-offset-2' : 'opacity-90 hover:opacity-100')} />
              ))}
            </div>
          </div>
        )}
        <div className="flex gap-3">
          <button className="btn-or">{editingId ? 'Enregistrer' : 'Ajouter'}</button>
          {editingId && <button type="button" onClick={reset} className="rounded-full border px-4 text-sm">Annuler</button>}
        </div>
      </form>
      {msg && <p className="mt-2 text-sm text-gray-600">{msg}</p>}
      <ul className="mt-6 space-y-2">
        {list.map((c: any) => (
          <li key={c.id} className="flex items-center gap-3 rounded-xl bg-carte px-4 py-3 shadow-sm">
            {c.image ? (
              <img src={c.image} alt="" className="h-14 w-11 rounded-lg object-cover" />
            ) : (
              <div className="grid h-14 w-11 place-items-center rounded-lg bg-creme text-[10px] text-gray-400">—</div>
            )}
            <span className="flex-1">{c.name} <span className="text-sm text-gray-400">({c._count.products} produits)</span></span>
            <button onClick={() => startEdit(c)} className="text-sm text-or-fonce hover:underline">Modifier</button>
            <button onClick={() => del(c.id)} className="text-sm text-red-500 hover:underline">Supprimer</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
