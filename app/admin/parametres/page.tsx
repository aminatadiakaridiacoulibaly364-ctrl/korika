'use client';
// Paramètres boutique : nom, logo, WhatsApp, devise, bannières, zones de livraison, mot de passe,
// plus l'apparence : thèmes de couleur, polices et design de la page d'accueil.
import { useEffect, useState } from 'react';

// Thèmes de couleur prêts à l'emploi : chaque thème règle les 7 couleurs du site d'un coup.
const THEMES: Array<{ nom: string; c: Record<string, string> }> = [
  { nom: 'Rose (défaut)',        c: { creme: '#FBEDE8', carte: '#FFFAF8', encre: '#2A1A22', nuit: '#2A1A22', or: '#D56B7F', orClair: '#E08798', orFonce: '#B84E63' } },
  { nom: 'Clair',                c: { creme: '#FBFAF8', carte: '#FFFFFF', encre: '#26232B', nuit: '#2A1A22', or: '#C76E80', orClair: '#DC8B9A', orFonce: '#A94F60' } },
  { nom: 'Sombre',               c: { creme: '#141018', carte: '#221A24', encre: '#F3E8EF', nuit: '#2A1F2E', or: '#E39CAD', orClair: '#EFB6C4', orFonce: '#C97F93' } },
  { nom: 'Beige & Or',           c: { creme: '#F7F1E4', carte: '#FFFBF3', encre: '#33281A', nuit: '#3A2E1F', or: '#B8912F', orClair: '#D4AE52', orFonce: '#8F6E1E' } },
  { nom: 'Bleu nuit',            c: { creme: '#EEF2F8', carte: '#FFFFFF', encre: '#16233D', nuit: '#16233D', or: '#4A6FB5', orClair: '#6E8FC9', orFonce: '#35528C' } },
  { nom: 'Vert sauge',           c: { creme: '#F1F5F0', carte: '#FFFFFF', encre: '#233226', nuit: '#2C3B2E', or: '#6E8F6B', orClair: '#8FAD8C', orFonce: '#547050' } },
  { nom: 'Aubergine & Crème',    c: { creme: '#F6EFEA', carte: '#FFFBFA', encre: '#3A1E33', nuit: '#3A1E33', or: '#7B3F61', orClair: '#9E5C7F', orFonce: '#5E2E49' } },
  { nom: 'Or & Noir',            c: { creme: '#14120E', carte: '#211D15', encre: '#F5EDDF', nuit: '#1C1810', or: '#C9A227', orClair: '#E0BC4A', orFonce: '#A07C15' } },
  { nom: 'Shein (blanc & rouge)', c: { creme: '#FFFFFF', carte: '#FFFFFF', encre: '#222222', nuit: '#17161A', or: '#F94E56', orClair: '#FF7E8A', orFonce: '#D8313F' } }
];

const POLICES = ['Playfair Display', 'Cormorant Garamond', 'Marcellus', 'DM Serif Display', 'Lora', 'Poppins', 'Montserrat', 'DM Sans', 'Jost', 'Inter'];

const CHAMPS: Array<[string, string]> = [
  ['creme', 'Fond principal'], ['carte', 'Cartes'], ['encre', 'Texte'], ['nuit', 'Surfaces sombres'], ['or', 'Accent'], ['orClair', 'Accent clair'], ['orFonce', 'Accent foncé']
];

const DESIGNS = [
  { id: 'signature', nom: 'Signature', desc: 'La mise en page actuelle : grand héro, collections, sélection, avis.' },
  { id: 'boutique', nom: 'Boutique', desc: 'Direct à l\'essentiel : tous les produits affichés dès le haut de l\'accueil.' },
  { id: 'vitrine', nom: 'Vitrine', desc: 'Grande photo en pleine largeur avec le titre au centre, effet magazine.' },
  { id: 'shein', nom: 'Express', desc: 'Façon application de shopping : barre de recherche, onglets de catégories, grille compacte et promos bien visibles.' }
];

export default function Parametres() {
  const [s, setS] = useState<any>(null);
  const [banners, setBanners] = useState('');
  const [zones, setZones] = useState('');
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState({ current: '', next: '' });
  const [theme, setTheme] = useState<Record<string, string>>({});
  const [pwMsg, setPwMsg] = useState('');
  const f = 'w-full rounded-xl border border-gray-200 px-3 py-2 text-sm';

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then((d: any) => {
      setS(d); setBanners(JSON.stringify(JSON.parse(d.heroBanners || '[]'), null, 1)); setZones(JSON.stringify(JSON.parse(d.deliveryZones || '[]'), null, 1));
      try { setTheme(JSON.parse(d.theme || '{}')); } catch {}
    });
  }, []);
  if (!s) return <p className="text-gray-400">Chargement...</p>;

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg('');
    try { JSON.parse(banners); JSON.parse(zones); } catch { return setMsg('Les bannières et zones doivent être du JSON valide.'); }
    const res = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...s, heroBanners: JSON.parse(banners), deliveryZones: JSON.parse(zones), theme }) });
    setMsg(res.ok ? 'Paramètres enregistrés.' : 'Erreur.');
  };
  const changePw = async (e: React.FormEvent) => {
    e.preventDefault(); setPwMsg('');
    const res = await fetch('/api/admin/password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pw) });
    const d = await res.json(); setPwMsg(res.ok ? 'Mot de passe changé.' : d.error);
  };

  const appliquerTheme = (c: Record<string, string>) => setTheme((t: any) => ({ ...t, ...c }));
  const couleur = (k: string) => theme[k] || (THEMES[0].c as any)[k] || '#000000';

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-titre text-3xl">Paramètres</h1>
        <form onSubmit={save} className="mt-6 grid gap-3 rounded-2xl bg-carte p-5 shadow-sm md:grid-cols-2">
          <label className="text-sm">Nom de la boutique
            <input value={s.storeName || ''} onChange={e => setS({ ...s, storeName: e.target.value })} className={f} /></label>
          <label className="text-sm">Logo (URL de l'image)
            <input value={s.logoUrl || ''} onChange={e => setS({ ...s, logoUrl: e.target.value })} className={f} /></label>
          <label className="text-sm">Numéro WhatsApp (avec indicatif, sans + ni espaces)
            <input value={s.whatsappNumber || ''} onChange={e => setS({ ...s, whatsappNumber: e.target.value })} placeholder="2250700000000" className={f} /></label>
          <label className="text-sm">E-mail de contact
            <input value={s.contactEmail || ''} onChange={e => setS({ ...s, contactEmail: e.target.value })} placeholder="contact@korika.com" className={f} /></label>
          <label className="text-sm">Adresse de retrait en boutique
            <input value={s.pickupAddress || ''} onChange={e => setS({ ...s, pickupAddress: e.target.value })} placeholder="1 rue de Valmy, Sebenikoro, Bamako" className={f} /></label>
          <label className="text-sm">Devise
            <input value={s.currency || ''} onChange={e => setS({ ...s, currency: e.target.value })} className={f} /></label>
          <label className="text-sm md:col-span-2">Bannières de la page d'accueil (JSON : tableau de {`{ title, subtitle, image }`})
            <textarea value={banners} onChange={e => setBanners(e.target.value)} rows={6} className={f + ' font-mono text-xs'} /></label>
          <label className="text-sm md:col-span-2">Frais de livraison par zone (JSON : tableau de {`{ zone, fee }`})
            <textarea value={zones} onChange={e => setZones(e.target.value)} rows={5} className={f + ' font-mono text-xs'} /></label>
          <div className="md:col-span-2"><button className="btn-or">Enregistrer</button></div>
          {msg && <p className="md:col-span-2 text-sm text-green-700">{msg}</p>}
        </form>
      </div>

      {/* Apparence : thèmes de couleur, polices, design de l'accueil. Enregistrer applique le tout. */}
      <div>
        <h2 className="font-titre text-2xl">Apparence de la boutique</h2>
        <p className="mt-1 text-sm text-gray-500">Couleurs, polices et style de l'accueil. Chaque visiteur peut ensuite personnaliser à son goût depuis l'icône 🎨 du site.</p>
        <form onSubmit={save} className="mt-4 space-y-6 rounded-2xl bg-carte p-5 shadow-sm">
          <div>
            <p className="mb-2 font-semibold text-sm">Design de la page d'accueil</p>
            <div className="grid gap-2 md:grid-cols-3">
              {DESIGNS.map(d => (
                <button type="button" key={d.id} onClick={() => setTheme((t: any) => ({ ...t, design: d.id }))}
                  className={'rounded-2xl border p-3 text-left text-sm transition ' + ((theme.design || 'signature') === d.id ? 'border-or bg-or/10' : 'border-gray-200 hover:border-or/50')}>
                  <span className="font-semibold">{d.nom}</span>
                  <span className="mt-1 block text-xs text-gray-500">{d.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-semibold text-sm">Thèmes de couleur</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {THEMES.map(t => (
                <button type="button" key={t.nom} onClick={() => appliquerTheme(t.c)}
                  className="rounded-2xl border border-gray-200 p-2 text-center text-xs hover:border-or/60">
                  <span className="mx-auto mb-1 block h-6 w-full rounded-full border border-black/5"
                    style={{ background: `linear-gradient(135deg, ${t.c.creme} 60%, ${t.c.or} 60%)` }} />
                  {t.nom}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-semibold text-sm">Couleurs au détail (pour peaufiner)</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CHAMPS.map(([k, label]) => (
                <label key={k} className="flex items-center gap-2 rounded-xl border border-gray-200 px-2 py-1.5 text-xs">
                  <input type="color" value={couleur(k)} onChange={e => setTheme((t: any) => ({ ...t, [k]: e.target.value }))} className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0" />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-semibold text-sm">Polices</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">Police des titres
                <select value={theme.fontTitre || 'Playfair Display'} onChange={e => setTheme((t: any) => ({ ...t, fontTitre: e.target.value }))} className={f}>
                  {POLICES.map(p => <option key={p} style={{ fontFamily: `'${p}'` }}>{p}</option>)}
                </select>
              </label>
              <label className="text-sm">Police du texte
                <select value={theme.fontCorps || 'Inter'} onChange={e => setTheme((t: any) => ({ ...t, fontCorps: e.target.value }))} className={f}>
                  {POLICES.map(p => <option key={p} style={{ fontFamily: `'${p}'` }}>{p}</option>)}
                </select>
              </label>
            </div>
            {/* Aperçu immédiat des choix */}
            <div className="mt-3 rounded-2xl p-5 text-center" style={{ background: couleur('creme'), color: couleur('encre') }}>
              <p className="text-2xl" style={{ fontFamily: `'${theme.fontTitre || 'Playfair Display'}'`, color: couleur('orFonce') }}>Une allure qui vous ressemble.</p>
              <p className="mt-2 text-sm">Aperçu du texte en {theme.fontCorps || 'Inter'}, sur fond {theme.creme || '#FBEDE8'}.</p>
              <span className="mt-3 inline-block rounded-full px-4 py-2 text-sm font-semibold" style={{ background: couleur('nuit'), color: couleur('creme') }}>Bouton d'exemple</span>
            </div>
          </div>
          <div><button className="btn-or">Enregistrer l'apparence</button></div>
        </form>
      </div>

      <div>
        <h2 className="font-titre text-2xl">Changer mon mot de passe</h2>
        <form onSubmit={changePw} className="mt-4 grid max-w-md gap-3">
          <input required type="password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} placeholder="Mot de passe actuel" className={f} />
          <input required type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} placeholder="Nouveau mot de passe (10 caractères min.)" className={f} />
          <button className="btn-or">Changer</button>
          {pwMsg && <p className="text-sm text-green-700">{pwMsg}</p>}
        </form>
      </div>
    </div>
  );
}
