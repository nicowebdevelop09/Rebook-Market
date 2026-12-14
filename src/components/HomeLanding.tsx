import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Heart,
  MapPin,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Truck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookCategory, Listing } from '../types';
import { Reveal } from './Reveal';

const KINETIC_WORDS = ['scolastici.', 'universitari.', 'di narrativa.', 'introdotti al 50%.'];

const QUICK_CATEGORIES: Array<{ name: BookCategory; countLabel: string }> = [
  { name: 'Scolastica', countLabel: 'Medie & Licei' },
  { name: 'Università', countLabel: 'Atenei & Manuali' },
  { name: 'Narrativa', countLabel: 'Romanzi & Classici' },
  { name: 'Saggistica', countLabel: 'Storia & Attualità' },
  { name: 'Manuali Professionali', countLabel: 'Tech, Diritto & Business' },
  { name: 'Fumetti & Manga', countLabel: 'Prime edizioni & Serie' },
];

const PRICING_DEMO_STATES = [
  { label: 'Come nuovo', factor: 0.62, note: 'Pagine pulite, dorso intatto' },
  { label: 'Ottimo', factor: 0.55, note: 'Nessuna scritta o evidenziatura' },
  { label: 'Con appunti', factor: 0.5, note: 'Regola base -50% dal listino' },
];

export const HomeLanding: React.FC = () => {
  const {
    currentUser,
    listings,
    listingsLoading,
    favorites,
    toggleFavorite,
    openListingDetail,
    openListingsWithFilter,
    setActivePage,
    setIsAuthModalOpen,
  } = useApp();

  const [wordIdx, setWordIdx] = useState(0);
  const [heroQuery, setHeroQuery] = useState('');
  const [pricingDemoIdx, setPricingDemoIdx] = useState(2);

  useEffect(() => {
    const id = window.setInterval(() => {
      setWordIdx((i) => (i + 1) % KINETIC_WORDS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const availableListings = useMemo(
    () =>
      listings
        .filter((l) => l.status === 'active' || l.status === 'available')
        .sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }),
    [listings]
  );

  const showcaseListings = availableListings.slice(0, 6);
  const activeDemo = PRICING_DEMO_STATES[pricingDemoIdx];
  const sampleListPrice = 44.0;
  const sampleSuggestedPrice = (Math.round(sampleListPrice * activeDemo.factor * 2) / 2).toFixed(2);
  const sampleSavings = Math.round((1 - activeDemo.factor) * 100);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openListingsWithFilter({ query: heroQuery.trim() });
  };

  const renderShowcaseCard = (item: Listing, idx: number) => {
    const isFav = favorites.includes(item.id);
    const savings = Math.max(
      0,
      Math.round(((item.listPrice - item.price) / item.listPrice) * 100)
    );

    return (
      <Reveal key={item.id} delayMs={idx * 70}>
        <article
          className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:shadow-xl dark:bg-zinc-900 ${
            item.featured
              ? 'border-amber-300/90 ring-1 ring-amber-200/60 dark:border-amber-500/50'
              : 'border-stone-200 dark:border-zinc-800'
          }`}
        >
          <div
            onClick={() => openListingDetail(item.id)}
            className="book-cover-stage relative aspect-[4/3] cursor-pointer overflow-hidden bg-paper-100 p-4 dark:bg-zinc-800/70"
          >
            <img
              src={item.images[0]}
              alt={`Copertina di ${item.title}`}
              className="book-cover-lift mx-auto h-full w-auto rounded-lg object-cover shadow-md"
            />

            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              {item.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-stone-900 shadow-sm">
                  <Sparkles className="h-3 w-3" /> IN EVIDENZA
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${
                  item.condition === 'new'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-900/90 text-white dark:bg-zinc-950'
                }`}
              >
                {item.condition === 'new' ? 'NUOVO' : 'USATO'}
              </span>
            </div>

            <button
              type="button"
              aria-label={isFav ? 'Rimuovi dai preferiti' : 'Salva nei preferiti'}
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(item.id);
              }}
              className="btn-tactile absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white/95 text-stone-600 shadow-sm hover:text-brand-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-stone-300"
            >
              <Heart
                className={`h-4 w-4 ${isFav ? 'fill-brand-500 text-brand-500' : ''}`}
              />
            </button>

            {savings >= 10 && (
              <span className="absolute bottom-3 left-3 rounded-lg bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white shadow">
                -{savings}%
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                {item.category}
              </span>
              <span className="font-mono text-[10px] text-stone-400">
                {item.isbn}
              </span>
            </div>

            <h3
              onClick={() => openListingDetail(item.id)}
              className="mt-1 line-clamp-2 cursor-pointer font-serif text-xl leading-snug text-stone-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400"
            >
              {item.title}
            </h3>
            <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">
              {item.author}
            </p>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold text-stone-900 dark:text-white">
                €{item.price.toFixed(2)}
              </span>
              {item.listPrice > item.price && (
                <span className="font-mono text-xs text-stone-400 line-through">
                  €{item.listPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3 text-xs dark:border-zinc-800">
              {item.seller.role === 'company' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <Store className="h-3 w-3" />
                  {item.seller.verifiedCompany ? 'Libreria Verificata' : 'Azienda'}
                  {item.seller.verifiedCompany && <BadgeCheck className="h-3 w-3" />}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-paper-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700 dark:bg-zinc-800 dark:text-stone-300">
                  <User className="h-3 w-3" /> Privato
                </span>
              )}

              <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {item.seller.ratingAvg.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-0.5">
                  <MapPin className="h-3 w-3" />
                  {item.city || 'Italia'}
                </span>
              </div>
            </div>
          </div>
        </article>
      </Reveal>
    );
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. KINETIC EDITORIAL HERO */}
      <section className="paper-grid relative border-b border-stone-200/80 dark:border-zinc-800/80">
        {/* Subtle atmospheric horizon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-500/15"
        />

        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-12 lg:py-20">
          {/* Left Copy & Kinetic Headline */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-stone-300/80 bg-white/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-stone-700 backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-stone-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-brand-500" />
              Edizione Italiana • Privati &amp; Librerie
            </div>

            <h1 className="mt-5 font-serif text-5xl leading-[1.02] tracking-tight text-stone-900 dark:text-white sm:text-6xl lg:text-7xl">
              Il mercato vivo
              <br />
              dei libri{' '}
              <span className="inline-block min-w-[230px] italic text-brand-600 dark:text-brand-400">
                <span key={wordIdx} className="inline-block animate-word-swap">
                  {KINETIC_WORDS[wordIdx]}
                </span>
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base">
              Compra e vendi testi scolastici, manuali universitari e narrativa senza
              intermediari inutili. Riconoscimento istantaneo da <strong>ISBN</strong>, prezzo
              suggerito intelligente e spedizione <strong>Piego di Libri</strong>.
            </p>

            {/* Quick Inline Search Pill */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-stone-300/90 bg-white p-1.5 shadow-sm transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 dark:border-zinc-700 dark:bg-zinc-900 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Titolo, autore o codice ISBN-13..."
                  className="w-full bg-transparent py-2.5 pl-10 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="btn-tactile inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-500 dark:bg-brand-500 dark:hover:bg-brand-600"
              >
                Cerca nel catalogo
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Primary CTAs */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openListingsWithFilter({ query: '' })}
                className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-600"
              >
                Esplora tutti gli annunci
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!currentUser) setIsAuthModalOpen(true);
                  else setActivePage('create');
                }}
                className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-stone-800 hover:border-stone-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-stone-100 dark:hover:border-stone-400"
              >
                <PlusCircle className="h-4 w-4 text-brand-500" />
                Vendi un libro
              </button>

              {currentUser && (
                <button
                  type="button"
                  onClick={() => setActivePage('dashboard')}
                  className="btn-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-stone-600 underline underline-offset-4 hover:text-brand-600 dark:text-stone-300"
                >
                  I miei annunci →
                </button>
              )}
            </div>
          </div>

          {/* Right: Interactive Floating 3D Book Stage */}
          <div className="relative hidden min-h-[370px] items-center justify-center lg:col-span-5 lg:flex">
            {/* Back Floating Card */}
            <div className="animate-float-reverse absolute right-2 top-3 w-56 rounded-2xl border border-stone-200/90 bg-white/95 p-4 shadow-xl backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-stone-400">
                <span>ISBN Auto-Fill</span>
                <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-emerald-800">
                  -50%
                </span>
              </div>
              <p className="mt-2 font-serif text-xl text-stone-900 dark:text-white">
                Analisi Matematica 1
              </p>
              <p className="text-[11px] text-stone-500">Zanichelli • Università</p>
              <div className="mt-3 flex items-baseline justify-between border-t border-stone-100 pt-2 dark:border-zinc-800">
                <span className="font-mono text-base font-bold text-brand-600">€22,00</span>
                <span className="font-mono text-[11px] text-stone-400 line-through">€44,00</span>
              </div>
            </div>

            {/* Front Hero Tactile Book Card */}
            <div
              onClick={() => openListingsWithFilter({ query: '' })}
              className="animate-float-slow group relative z-10 mt-12 w-72 cursor-pointer rounded-3xl border border-stone-200 bg-white p-5 shadow-2xl transition-transform duration-300 hover:scale-[1.03] dark:border-zinc-700 dark:bg-zinc-900"
            >
              <div className="flex aspect-[4/3] flex-col justify-between rounded-2xl bg-stone-900 p-5 text-white dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Scolastica &amp; Varia
                  </span>
                  <BookOpen className="h-4 w-4 text-stone-400" />
                </div>
                <div>
                  <p className="font-serif text-3xl leading-none">
                    Ogni libro trova il suo prossimo lettore.
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-stone-400">
                    PIEGHI DI LIBRI • ESCROW PROTETTO
                  </p>
                </div>
              </div>
              <div className="mt-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                    {availableListings.length} annunci online
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:translate-x-0.5 transition">
                  Sfoglia <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INFINITE EDITORIAL MARQUEE TICKER */}
      <div className="marquee-track overflow-hidden border-b border-stone-200 bg-stone-900 py-3 text-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.2em] text-stone-300">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-8">
              <span>• Autocompilazione ISBN Multi-Sorgente</span>
              <span className="text-brand-400">• Prezzo Consigliato -50% sul Nuovo</span>
              <span>• Consegna a Mano a Zero Commissioni</span>
              <span className="text-emerald-400">• Piego di Libri Tracciato &amp; Escrow</span>
              <span>• Privati &amp; Librerie Verificate</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14">
        {/* 3. ASYMMETRIC BENTO GRID (Bidirectional Scroll Reveal) */}
        <section aria-label="Architettura e vantaggi della piattaforma">
          <Reveal>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                  Come funziona
                </span>
                <h2 className="mt-1 font-serif text-3xl text-stone-900 dark:text-white sm:text-4xl">
                  Progettato per vendere in trenta secondi.
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                Nessuna scheda infinita da compilare: digiti il codice a barre e il sistema calcola
                dati e valutazione equa.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Tile 1 (Large): Interactive Pricing Engine Widget */}
            <Reveal className="lg:col-span-7" delayMs={50}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-paper-100 px-3 py-1 font-mono text-[11px] font-bold text-stone-700 dark:bg-zinc-800 dark:text-stone-300">
                      01 / PRICING ENGINE INTERATTIVO
                    </span>
                    <span className="font-mono text-xs text-stone-400">Listino €44,00</span>
                  </div>
                  <h3 className="mt-4 font-serif text-2xl text-stone-900 dark:text-white sm:text-3xl">
                    Prezzo consigliato trasparente, basato su stato reale e media ISBN.
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    Prova a cambiare lo stato del volume per vedere il calcolo automatico (sempre
                    modificabile manualmente):
                  </p>

                  {/* Interactive State Switcher */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {PRICING_DEMO_STATES.map((st, idx) => (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => setPricingDemoIdx(idx)}
                        className={`btn-tactile rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                          pricingDemoIdx === idx
                            ? 'bg-stone-900 text-white shadow-sm dark:bg-brand-500'
                            : 'border border-stone-200 bg-paper-50 text-stone-700 hover:border-stone-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-stone-300'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Result Bar */}
                <div className="mt-6 rounded-2xl border border-stone-200 bg-paper-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                        {activeDemo.note}
                      </p>
                      <p className="mt-0.5 font-mono text-2xl font-bold text-stone-900 dark:text-white">
                        €{sampleSuggestedPrice}{' '}
                        <span className="ml-1 rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                          -{sampleSavings}% dal nuovo
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) setIsAuthModalOpen(true);
                        else setActivePage('create');
                      }}
                      className="btn-tactile rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
                    >
                      Prova con un tuo libro →
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Right Stack: 2 Asymmetric Bento Tiles */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <Reveal delayMs={130}>
                <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-sky-50 px-3 py-1 font-mono text-[11px] font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
                      02 / SPEDIZIONI &amp; ESCROW
                    </span>
                    <Truck className="h-5 w-5 text-sky-600" />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl text-stone-900 dark:text-white">
                    Scambio a mano o Piego di Libri.
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                    Incontrati nella tua città a costo zero oppure spedisci in tutta Italia con
                    tariffe postali dedicate e pagamento protetto fino alla consegna.
                  </p>
                </div>
              </Reveal>

              <Reveal delayMs={200}>
                <div className="rounded-3xl border border-stone-200 bg-stone-900 p-6 text-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
                      03 / C2C &amp; B2C VERIFICATI
                    </span>
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl">
                    Studenti privati e librerie sullo stesso scaffale.
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                    Distinzione netta tra profili <strong>Privati</strong> e{' '}
                    <strong>Aziende Verificate</strong>, recensioni post-ordine e chat in tempo
                    reale.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 4. CATEGORY SHELF (Clickable Pills into Full Catalog) */}
        <section aria-label="Esplora per categoria">
          <Reveal>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-serif text-3xl text-stone-900 dark:text-white">
                Sfoglia per scaffale
              </h2>
              <button
                type="button"
                onClick={() => openListingsWithFilter({ category: 'Tutte', query: '' })}
                className="text-xs font-bold text-brand-600 hover:underline dark:text-brand-400"
              >
                Vedi tutto →
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {QUICK_CATEGORIES.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => openListingsWithFilter({ category: cat.name, query: '' })}
                  className="btn-tactile group rounded-2xl border border-stone-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <p className="text-sm font-bold text-stone-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                    {cat.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500 dark:text-stone-400">
                    {cat.countLabel}
                  </p>
                </button>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 5. SHOWCASE PREVIEW SECTION */}
        <section aria-label="Vetrina annunci recenti">
          <Reveal>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
                  Vetrina dal vivo
                </span>
                <h2 className="mt-1 font-serif text-3xl text-stone-900 dark:text-white sm:text-4xl">
                  Ultimi libri in bacheca
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openListingsWithFilter({ query: '' })}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-800 hover:border-stone-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-stone-100"
              >
                Vai a tutti gli annunci ({availableListings.length})
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Reveal>

          {listingsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-[4/3] bg-paper-100 dark:bg-zinc-800" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-3 w-1/3 rounded bg-stone-200 dark:bg-zinc-800" />
                    <div className="h-5 w-5/6 rounded bg-stone-200 dark:bg-zinc-800" />
                    <div className="h-5 w-1/4 rounded bg-stone-200 dark:bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : showcaseListings.length === 0 ? (
            <Reveal>
              <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-10 text-center dark:border-zinc-700 dark:bg-zinc-900">
                <BookOpen className="mx-auto h-10 w-10 text-brand-500" />
                <h3 className="mt-3 font-serif text-2xl text-stone-900 dark:text-white">
                  Lo scaffale è pronto per il primo libro.
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-stone-500 dark:text-stone-400">
                  Nessun annuncio pubblicato finora: pubblica subito il primo testo scolastico,
                  universitario o di narrativa oppure apri la ricerca completa.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) setIsAuthModalOpen(true);
                      else setActivePage('create');
                    }}
                    className="btn-tactile rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-600"
                  >
                    Pubblica il primo annuncio
                  </button>
                  <button
                    type="button"
                    onClick={() => openListingsWithFilter({ query: '' })}
                    className="btn-tactile rounded-xl border border-stone-300 px-5 py-2.5 text-xs font-bold text-stone-700 hover:bg-paper-100 dark:border-zinc-700 dark:text-stone-200 dark:hover:bg-zinc-800"
                  >
                    Vai agli annunci
                  </button>
                </div>
              </div>
            </Reveal>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {showcaseListings.map(renderShowcaseCard)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
