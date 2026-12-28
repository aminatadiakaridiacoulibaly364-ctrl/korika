// Page d'accueil : 4 designs au choix (Signature, Boutique, Vitrine, Express) réglés depuis l'admin,
// bannières, collections, toutes les nouveautés, meilleures ventes, avis.
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { prisma } from '@/lib/db';

const AVIS = [
  { nom: 'Aïcha K.', texte: 'Ma robe est arrivée en 2 jours, la qualité est incroyable. Je recommande à 100 %.' },
  { nom: 'Fatou D.', texte: 'Le service WhatsApp est très réactif. L\'ensemble bazin est sublime en vrai.' },
  { nom: 'Mariam T.', texte: 'Livraison soignée et tailles fidèles. C\'est ma boutique préférée maintenant.' }
];

export default async function Home() {
  const [settings, featured, newest, bestsellers, categories, tous] = await Promise.all([
    prisma.settings.findUnique({ where: { id: 'main' } }),
    prisma.product.findMany({ where: { visible: true, featured: true }, take: 4, include: { category: true } }),
    prisma.product.findMany({ where: { visible: true, isNew: true }, orderBy: { createdAt: 'desc' }, take: 4 }),
    prisma.product.findMany({ where: { visible: true, bestseller: true }, take: 4 }),
    prisma.category.findMany({ include: { _count: { select: { products: true } } } }),
    // Tous les produits visibles, du plus récent au plus ancien.
    prisma.product.findMany({ where: { visible: true }, orderBy: { createdAt: 'desc' }, include: { category: true } })
  ]);
  const banners = JSON.parse(settings?.heroBanners || '[]');
  const cur = settings?.currency || 'FCFA';
  let design = 'signature';
  try { design = JSON.parse(settings?.theme || '{}').design || 'signature'; } catch {}
  const titre = banners[0]?.title || 'Une allure qui vous ressemble.';
  const sousTitre = banners[0]?.subtitle || 'KORIKA COLLECTION imagine un vestiaire exprès : des pièces faciles à porter, choisies pour accompagner tous vos rythmes.';
  const overline = banners[0]?.overline || 'Prêt-à-porter contemporain';
  const imgHero = banners[0]?.image || (() => { try { return JSON.parse(featured[0]?.images || '[]')[0]; } catch { return null; } })();
  // Les articles en promo, pour la section « Réductions » du design Express.
  const promos = tous.filter((p: any) => p.promoPrice && p.promoPrice < p.price);

  return (
    <div>
      {design === 'boutique' ? (
        /* Design « Boutique » : héro court, puis tous les produits tout de suite. */
        <>
          <section className="mx-auto max-w-6xl px-4 pb-6 pt-12 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-or-fonce">{overline}</p>
            <h1 className="mx-auto mt-3 max-w-2xl font-titre text-4xl md:text-5xl">{titre}</h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-encre/70">{sousTitre}</p>
            <Link href="/catalogue" className="btn-or mt-6 inline-block">Voir la boutique</Link>
          </section>
          <section className="bg-nuit py-4 text-creme">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-4 text-sm font-medium">
              <span>Livraison rapide</span><span>Commande simple via WhatsApp</span><span>Paiement à la livraison / Mobile Money</span>
            </div>
          </section>
          <TousLesProduits produits={tous} cur={cur} />
          <Collections categories={categories} />
        </>
      ) : design === 'vitrine' ? (
        /* Design « Vitrine » : grande photo en pleine largeur, titre au centre. */
        <>
          <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden text-center">
            <div className="absolute inset-0">
              {imgHero ? (
                <img src={imgHero} alt="Collection" className="h-full w-full object-cover" />
              ) : <div className="h-full w-full bg-or/20" />}
              <div className="absolute inset-0 bg-black/40" />
            </div>
            <div className="relative px-6 py-20 text-creme">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-creme/80">{overline}</p>
              <h1 className="mx-auto mt-3 max-w-2xl font-titre text-4xl md:text-6xl">{titre}</h1>
              <p className="mx-auto mt-4 max-w-xl text-lg text-creme/85">{sousTitre}</p>
              <Link href="/catalogue" className="mt-8 inline-block rounded-full bg-creme px-8 py-3 font-semibold text-nuit shadow-md transition hover:bg-white active:scale-95">Voir la boutique</Link>
            </div>
          </section>
          <Collections categories={categories} />
          <Section titre="En vedette" produits={featured} cur={cur} />
          <TousLesProduits produits={tous} cur={cur} />
        </>
      ) : design === 'shein' ? (
        /* Design « Express » : façon application de shopping — recherche en haut, onglets de
           catégories, bandeau d'infos, collections rondes, grille compacte et promos en avant. */
        <>
          <section className="border-b border-black/5 bg-carte pt-5">
            <div className="mx-auto max-w-6xl px-4">
              <p className="text-center font-titre text-2xl tracking-[0.3em]">{(settings?.storeName || 'KORIKA').toUpperCase()}</p>
              <Link href="/catalogue" className="mt-3 flex items-center justify-between rounded-full border-2 border-nuit bg-white px-4 py-2.5 text-sm text-encre/50">
                <span>Rechercher un article...</span>
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-nuit text-creme" aria-hidden>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                </span>
              </Link>
            </div>
            {/* Onglets de catégories, comme sur les applis de shopping. */}
            <nav className="mx-auto mt-3 flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
              <Link href="/catalogue" className="whitespace-nowrap rounded-full bg-nuit px-4 py-1.5 text-sm font-semibold text-creme">Tout</Link>
              {categories.map((c: any) => (
                <Link key={c.id} href={`/catalogue?categorie=${c.slug}`} className="whitespace-nowrap rounded-full bg-black/5 px-4 py-1.5 text-sm text-encre/80 hover:bg-black/10">{c.name}</Link>
              ))}
              <Link href="/catalogue?tri=nouveautes" className="whitespace-nowrap rounded-full bg-black/5 px-4 py-1.5 text-sm text-encre/80 hover:bg-black/10">Nouveautés</Link>
              <Link href="/catalogue?tri=prix_asc" className="whitespace-nowrap rounded-full bg-black/5 px-4 py-1.5 text-sm text-encre/80 hover:bg-black/10">Prix croissant</Link>
            </nav>
          </section>

          <div className="bg-nuit px-4 py-2.5 text-center text-xs font-medium text-creme">
            Retours et échanges faciles · Paiement à la livraison / Mobile Money · Commande simple via WhatsApp
          </div>

          <CollectionsRondes categories={categories} />

          {promos.length > 0 && (
            <section className="mx-auto max-w-6xl px-4 pt-2">
              <div className="flex items-baseline justify-between">
                <h2 className="font-titre text-2xl">Réductions</h2>
                <Link href="/catalogue" className="text-sm text-or-fonce hover:underline">Tout voir</Link>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
                {promos.slice(0, 10).map((p: any) => <ProductCard key={p.id} p={p} currency={cur} variant="compact" />)}
              </div>
            </section>
          )}

          <section className="mx-auto max-w-6xl px-4 py-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-titre text-2xl">Pour vous</h2>
              <Link href="/catalogue" className="text-sm text-or-fonce hover:underline">Tout voir</Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
              {tous.map((p: any) => <ProductCard key={p.id} p={p} currency={cur} variant="compact" />)}
            </div>
          </section>

          {bestsellers.length > 0 && (
            <section className="mx-auto max-w-6xl px-4 pb-6">
              <h2 className="font-titre text-2xl">Meilleures ventes</h2>
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {bestsellers.map((p: any) => (
                  <div key={p.id} className="w-40 flex-none md:w-48">
                    <ProductCard p={p} currency={cur} variant="compact" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        /* Design « Signature » (par défaut) : héro en 2 colonnes, sélections, puis tout. */
        <>
          <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-10 md:grid-cols-2 md:pb-20 md:pt-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-or-fonce">{overline}</p>
              <h1 className="mt-4 font-titre text-4xl md:text-5xl">{titre}</h1>
              <p className="mt-4 max-w-md text-lg text-encre/70">{sousTitre}</p>
              <Link href="/catalogue" className="btn-or mt-8 inline-block">Voir la boutique</Link>
            </div>
            <div className="relative">
              <div className="absolute -right-3 -top-3 h-full w-full rounded-[2rem] bg-or/70" aria-hidden />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-or/10">
                {imgHero && <img src={imgHero} alt="Nouvelle collection" className="h-full w-full object-cover" />}
              </div>
              {featured[0] && (
                <Link href={`/produit/${featured[0].slug}`}
                  className="absolute -left-2 bottom-6 rounded-2xl bg-carte p-4 shadow-lg transition hover:shadow-xl md:-left-6">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-or-fonce">La pièce du moment</p>
                  <p className="mt-1 font-titre text-lg leading-tight">{featured[0].name}</p>
                </Link>
              )}
            </div>
          </section>

          <section className="bg-nuit py-4 text-creme">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-4 text-sm font-medium">
              <span>Livraison rapide</span>
              <span>Commande simple via WhatsApp</span>
              <span>Paiement à la livraison / Mobile Money</span>
            </div>
          </section>

          <Collections categories={categories} />
          <Section titre="En vedette" produits={featured} cur={cur} />
          <Section titre="Nouveautés" produits={newest} cur={cur} />
          <Section titre="Meilleures ventes" produits={bestsellers} cur={cur} />
          <TousLesProduits produits={tous} cur={cur} />
        </>
      )}

      {/* Avis clients, communs aux quatre designs. */}
      <section className="bg-nuit py-14 text-creme">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-titre text-3xl text-or">Elles nous adorent</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {AVIS.map((a, i) => (
              <div key={i} className="rounded-3xl bg-white/5 p-6">
                <p className="text-or">★★★★★</p>
                <p className="mt-3 text-sm text-creme/85">« {a.texte} »</p>
                <p className="mt-3 text-xs font-semibold text-creme/60">{a.nom}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Collections({ categories }: { categories: any[] }) {
  if (!categories.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="font-titre text-3xl">Nos collections</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.map(c => (
          <Link key={c.id} href={`/catalogue?categorie=${c.slug}`} className="card relative overflow-hidden">
            <div className="aspect-square bg-creme">
              {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover" />}
            </div>
            <p className="absolute bottom-0 left-0 right-0 bg-nuit/70 p-3 text-center font-medium text-creme">
              {c.name} <span className="text-xs text-creme/60">({c._count.products})</span>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Collections rondes qui défilent, comme sur les applis de shopping (design Express).
function CollectionsRondes({ categories }: { categories: any[] }) {
  if (!categories.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex gap-5 overflow-x-auto pb-2">
        {categories.map(c => (
          <Link key={c.id} href={`/catalogue?categorie=${c.slug}`} className="flex w-20 flex-none flex-col items-center gap-2">
            <span className="h-20 w-20 overflow-hidden rounded-full bg-creme ring-1 ring-black/10">
              {c.image ? <img src={c.image} alt={c.name} className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center font-titre text-xl text-encre/40">{c.name[0]}</span>}
            </span>
            <span className="text-xs font-medium">{c.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// La section « Tous nos produits » : tout le catalogue, sans filtre.
function TousLesProduits({ produits, cur }: { produits: any[]; cur: string }) {
  if (!produits.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-baseline justify-between">
        <h2 className="font-titre text-3xl">Tous nos produits</h2>
        <Link href="/catalogue" className="text-sm text-or-fonce hover:underline">Tout voir</Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {produits.map(p => <ProductCard key={p.id} p={p} currency={cur} />)}
      </div>
    </section>
  );
}

function Section({ titre, produits, cur }: { titre: string; produits: any[]; cur: string }) {
  if (!produits.length) return null;
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex items-baseline justify-between">
        <h2 className="font-titre text-3xl">{titre}</h2>
        <Link href="/catalogue" className="text-sm text-or-fonce hover:underline">Tout voir</Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {produits.map(p => <ProductCard key={p.id} p={p} currency={cur} />)}
      </div>
    </section>
  );
}
