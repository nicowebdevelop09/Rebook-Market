import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Barcode,
  Filter,
  Heart,
  MapPin,
  Megaphone,
  Search,
  Sparkles,
  Star,
  Store,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookCategory, FilterState, Listing, ListingQuality } from '../types';

const CATEGORIES: Array<BookCategory | 'Tutte'> = [
  'Tutte',
  'Scolastica',
  'Università',
  'Narrativa',
  'Saggistica',
  'Manuali Professionali',
  'Fumetti & Manga',
  'Bambini & Ragazzi',
];

const QUALITIES: Array<ListingQuality | 'Tutte'> = [
  'Tutte',
  'Nuovo sigillato',
  'Come nuovo',
  'Ottimo - senza scritte',
  'Buono - con appunti/sottolineature',
  'Accettabile',
];

export const HomePage: React.FC = () => {
  const {
    currentUser,
    listings,
    listingsLoading,
    favorites,
    toggleFavorite,
    openListingDetail,
    setActivePage,
    setIsAuthModalOpen,
    setIsSubModalOpen,
    showToast,
  } = useApp();

  const [filters, setFilters] = useState<FilterState>({
    query: '',
    category: 'Tutte',
    condition: 'all',
    sellerRole: 'all',
    quality: 'Tutte',
    minPrice: '',
    maxPrice: '',
    city: '',
    maxDistanceKm: 500,
    deliveryMode: 'all',
    sortBy: 'featured',
  });

  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [showScannerModal, setShowScannerModal] = useState(false);

  const activeListings = useMemo(
    () =>
      listings.filter((l) => l.status === 'active' || l.status === 'available'),
    [listings]
  );

  const filteredListings = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const minP = filters.minPrice ? parseFloat(filters.minPrice) : 0;
    const maxP = filters.maxPrice ? parseFloat(filters.maxPrice) : Infinity;

    const list = activeListings.filter((l) => {
      if (q) {
        const hay = `${l.title} ${l.author} ${l.isbn} ${l.publisher}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.category !== 'Tutte' && l.category !== filters.category) return false;
      if (filters.condition !== 'all' && l.condition !== filters.condition) return false;
      if (filters.sellerRole !== 'all' && l.seller.role !== filters.sellerRole) return false;
      if (filters.quality !== 'Tutte' && l.quality !== filters.quality) return false;
      if (l.price < minP || l.price > maxP) return false;
      if (
        filters.city.trim() &&
        !l.city.toLowerCase().includes(filters.city.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        filters.maxDistanceKm < 500 &&
        l.distanceKm !== undefined &&
        l.distanceKm > filters.maxDistanceKm
      ) {
        return false;
      }
      if (filters.deliveryMode === 'hand' && l.deliveryMode === 'shipping') return false;
      if (filters.deliveryMode === 'shipping' && l.deliveryMode === 'hand') return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sortBy === 'featured') {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (filters.sortBy === 'price_asc') return a.price - b.price;
      if (filters.sortBy === 'price_desc') return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [activeListings, filters]);

  const featuredListings = activeListings.filter((l) => l.featured);

  const handleSimulatedBarcodeScan = (sampleIsbn: string) => {
    setFilters((prev) => ({ ...prev, query: sampleIsbn }));
    setShowScannerModal(false);
    showToast(`Barcode ISBN ${sampleIsbn} rilevato!`);
  };

  const renderListingCard = (item: Listing) => {
    const isFav = favorites.includes(item.id);
    const savings = Math.max(
      0,
      Math.round(((item.listPrice - item.price) / item.listPrice) * 100)
    );

    return (
      <article
        key={item.id}
        className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-slate-900 ${
          item.featured
            ? 'border-amber-300 ring-1 ring-amber-200/70 dark:border-amber-500/60'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        <div
          onClick={() => openListingDetail(item.id)}
          className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-slate-100"
        >
          <img
            src={item.images[0]}
            alt={item.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />

          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            {item.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-900 shadow-sm">
                <Sparkles className="h-3 w-3" /> IN EVIDENZA
              </span>
            )}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${
                item.condition === 'new'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-900/85 text-white'
              }`}
            >
              {item.condition === 'new' ? 'NUOVO' : 'USATO'}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(item.id);
            }}
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow transition hover:scale-105"
            title="Salva nei preferiti per avviso ribasso prezzo"
          >
            <Heart
              className={`h-4 w-4 ${isFav ? 'fill-brand-500 text-brand-500' : ''}`}
            />
          </button>

          {savings >= 10 && (
            <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white shadow">
              -{savings}% dal nuovo
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-600">
              {item.category}
            </span>
            <span className="font-mono text-[10px] text-slate-400">ISBN {item.isbn}</span>
          </div>

          <h3
            onClick={() => openListingDetail(item.id)}
            className="line-clamp-2 cursor-pointer text-sm font-bold text-slate-900 hover:text-brand-600"
          >
            {item.title}
          </h3>
          <p className="mt-0.5 truncate text-xs text-slate-500">{item.author}</p>

          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-xl font-extrabold text-slate-900">
              €{item.price.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 line-through">
              €{item.listPrice.toFixed(2)}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
              {item.quality}
            </span>
            {item.deliveryMode !== 'hand' && (
              <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 font-medium text-sky-700">
                <Truck className="h-3 w-3" /> Spedizione
              </span>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
            <div className="flex items-center gap-1.5 truncate">
              {item.seller.role === 'company' ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  <Store className="h-3 w-3" />
                  {item.seller.verifiedCompany ? 'Azienda Verificata' : 'Azienda'}
                  {item.seller.verifiedCompany && <BadgeCheck className="h-3 w-3" />}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                  <User className="h-3 w-3" /> Privato
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {item.seller.ratingAvg.toFixed(1)}
              </span>
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="h-3 w-3" />
                {item.city}
              </span>
            </div>
          </div>
        </div>
      </article>
    );
  };

  const FilterPanel = () => (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
          <Filter className="h-4 w-4 text-brand-500" /> Filtri Avanzati
        </h2>
        <button
          onClick={() =>
            setFilters({
              query: '',
              category: 'Tutte',
              condition: 'all',
              sellerRole: 'all',
              quality: 'Tutte',
              minPrice: '',
              maxPrice: '',
              city: '',
              maxDistanceKm: 500,
              deliveryMode: 'all',
              sortBy: 'featured',
            })
          }
          className="text-xs font-semibold text-brand-600 hover:underline"
        >
          Reset
        </button>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Condizione</label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'all', label: 'Tutti' },
            { id: 'new', label: 'Nuovi' },
            { id: 'used', label: 'Usati' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  condition: opt.id as FilterState['condition'],
                }))
              }
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                filters.condition === opt.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Venditore</label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'all', label: 'Tutti' },
            { id: 'private', label: 'Privati' },
            { id: 'company', label: 'Aziende' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  sellerRole: opt.id as FilterState['sellerRole'],
                }))
              }
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                filters.sellerRole === opt.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Qualità / Stato
        </label>
        <select
          value={filters.quality}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              quality: e.target.value as FilterState['quality'],
            }))
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
        >
          {QUALITIES.map((q) => (
            <option key={q} value={q}>
              {q}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Fascia di Prezzo (€)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min €"
            value={filters.minPrice}
            onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
            className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            placeholder="Max €"
            value={filters.maxPrice}
            onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
            className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Città &amp; Distanza Max ({filters.maxDistanceKm >= 500 ? 'Tutta Italia' : `${filters.maxDistanceKm} km`})
        </label>
        <input
          type="text"
          placeholder="Es. Milano, Roma..."
          value={filters.city}
          onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
          className="mb-2 w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
        />
        <input
          type="range"
          min={5}
          max={500}
          step={5}
          value={filters.maxDistanceKm}
          onChange={(e) =>
            setFilters((f) => ({ ...f, maxDistanceKm: Number(e.target.value) }))
          }
          className="w-full accent-brand-500"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Modalità Consegna
        </label>
        <select
          value={filters.deliveryMode}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              deliveryMode: e.target.value as FilterState['deliveryMode'],
            }))
          }
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
        >
          <option value="all">Consegna a mano o Spedizione</option>
          <option value="hand">Solo consegna a mano</option>
          <option value="shipping">Solo spedizione online</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Search Hero Subito-Style */}
      <section className="mb-6 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-700 p-5 text-white shadow-lg sm:p-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Confronta prezzi rispetto al listino su libri scolastici, universitari e varia
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Compra e vendi libri in sicurezza, da privati e librerie verificate.
          </h1>
          <p className="mt-2 text-sm text-slate-200">
            Cerca per Titolo, Autore o scansiona il Codice ISBN. Pagamenti protetti con Escrow e
            spedizione Piego di Libri.
          </p>
        </div>

        {/* Search bar */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="Cerca titolo, autore o codice ISBN (es. 9788808820860)..."
              className="w-full rounded-2xl bg-white py-3 pl-11 pr-12 text-sm font-medium text-slate-900 shadow focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            {filters.query && (
              <button
                onClick={() => setFilters((f) => ({ ...f, query: '' }))}
                className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowScannerModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25"
          >
            <Barcode className="h-5 w-5" />
            <span>Scansiona ISBN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!currentUser) {
                setIsAuthModalOpen(true);
              } else {
                setActivePage('create');
              }
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-600"
          >
            Vendi ora
          </button>
        </div>

        {/* Category Pills */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilters((f) => ({ ...f, category: cat }))}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                filters.category === cat
                  ? 'bg-white text-slate-900 shadow'
                  : 'bg-white/10 text-white/90 hover:bg-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Listings Shelf */}
      {featuredListings.length > 0 && !filters.query && filters.category === 'Tutte' && (
        <section className="mb-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Annunci In Evidenza (Profili Pro &amp; Librerie)
            </h2>
            <button
              onClick={() => setIsSubModalOpen(true)}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Metti in evidenza i tuoi libri →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredListings.slice(0, 3).map(renderListingCard)}
          </div>
        </section>
      )}

      {/* Main Catalog + Filters Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <aside className="hidden lg:block">
          <FilterPanel />

          {/* Native Sponsored Ad Slot */}
          <div className="mt-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-4">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                <Megaphone className="h-3 w-3" /> Spazio Sponsorizzato
              </span>
              <span className="text-[10px] text-slate-400">Librerie &amp; Partner</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Sei una Libreria o Cartolibreria?
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Attiva il piano Azienda Pro per ottenere il badge Verificata e promuovere il tuo
              catalogo qui.
            </p>
            <button
              onClick={() => setIsSubModalOpen(true)}
              className="mt-3 w-full rounded-xl bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Scopri i piani Azienda
            </button>
          </div>
        </aside>

        {/* Results Feed */}
        <div className="lg:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-700">
              {filteredListings.length} annunci trovati
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowMobileFilters((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 lg:hidden"
              >
                <Filter className="h-3.5 w-3.5" /> Filtri
              </button>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as FilterState['sortBy'],
                  }))
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="featured">Più rilevanti (In Evidenza)</option>
                <option value="newest">Più recenti</option>
                <option value="price_asc">Prezzo crescente</option>
                <option value="price_desc">Prezzo decrescente</option>
              </select>
            </div>
          </div>

          {showMobileFilters && (
            <div className="mb-4 lg:hidden">
              <FilterPanel />
            </div>
          )}

          {listingsLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-6 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              {activeListings.length === 0 ? (
                <>
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Nessun annuncio ancora caricato
                  </p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-500 dark:text-slate-400">
                    Il marketplace è pronto su Firebase! Registrati come Privato o Azienda e
                    pubblica il primo libro nuovo o usato.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        setIsAuthModalOpen(true);
                      } else {
                        setActivePage('create');
                      }
                    }}
                    className="btn-tactile mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-600"
                  >
                    Pubblica il primo libro
                  </button>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-slate-800 dark:text-white">
                    Nessun libro trovato con i filtri attuali
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Prova ad ampliare la ricerca o rimuovi alcuni filtri.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredListings.map(renderListingCard)}
            </div>
          )}
        </div>
      </div>

      {/* Simulated Mobile Capacitor Barcode Scanner Modal */}
      {showScannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Barcode className="h-5 w-5 text-brand-500" />
                Scanner Barcode ISBN (Capacitor Camera Ready)
              </h3>
              <button
                onClick={() => setShowScannerModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mb-4 flex h-40 flex-col items-center justify-center rounded-xl border-2 border-dashed border-brand-300 bg-slate-900 text-center text-white">
              <Barcode className="h-12 w-12 text-brand-400" />
              <p className="mt-2 text-xs text-slate-300">
                In App Android/iOS attiva `@capacitor/camera` + MLKit Barcode.
              </p>
              <p className="text-[11px] text-slate-400">
                Seleziona un ISBN di test qui sotto per simulare la scansione:
              </p>
            </div>
            <div className="space-y-2">
              {[
                { isbn: '9788808820860', label: 'Matematica.blu 2.0 (Vol. 4)' },
                { isbn: '9788838655210', label: 'Analisi Matematica 1 — Bramanti' },
                { isbn: '9788891908452', label: 'Diritto Privato — Torrente' },
              ].map((s) => (
                <button
                  key={s.isbn}
                  onClick={() => handleSimulatedBarcodeScan(s.isbn)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs hover:bg-brand-50"
                >
                  <span className="font-semibold text-slate-800">{s.label}</span>
                  <span className="font-mono text-brand-600">{s.isbn}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
