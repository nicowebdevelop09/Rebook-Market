import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  BookPlus,
  Calculator,
  Check,
  Crown,
  Globe,
  ImagePlus,
  Loader2,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  cleanIsbn,
  GoogleBookResult,
  isCompleteIsbn,
  searchBooksOnline,
} from '../services/googleBooksService';
import { processListingImage } from '../services/imageService';
import { calculateRecommendedPrice } from '../services/pricingEngine';
import {
  BookCategory,
  DeliveryMode,
  ListingCondition,
  ListingQuality,
} from '../types';

const CATEGORIES: BookCategory[] = [
  'Scolastica',
  'Università',
  'Narrativa',
  'Saggistica',
  'Manuali Professionali',
  'Fumetti & Manga',
  'Bambini & Ragazzi',
];

const USED_QUALITIES: ListingQuality[] = [
  'Come nuovo',
  'Ottimo - senza scritte',
  'Buono - con appunti/sottolineature',
  'Accettabile',
];

const DRAFT_KEY = 'rebook_create_listing_draft_v1';

interface ListingDraft {
  isbn?: string;
  title?: string;
  author?: string;
  publisher?: string;
  editionYear?: string;
  category?: BookCategory;
  listPrice?: string;
  condition?: ListingCondition;
  quality?: ListingQuality;
  manualPrice?: string;
  description?: string;
  featuresText?: string;
  deliveryMode?: DeliveryMode;
}

function loadDraft(): ListingDraft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as ListingDraft) : {};
  } catch {
    return {};
  }
}

export const CreateListing: React.FC = () => {
  const {
    currentUser,
    catalog,
    listings,
    createListing,
    setActivePage,
    setIsSubModalOpen,
    openListingDetail,
    showToast,
  } = useApp();

  const [initialDraft] = useState<ListingDraft>(() => loadDraft());
  const [isbn, setIsbn] = useState(initialDraft.isbn || '');
  const [title, setTitle] = useState(initialDraft.title || '');
  const [author, setAuthor] = useState(initialDraft.author || '');
  const [publisher, setPublisher] = useState(initialDraft.publisher || '');
  const [editionYear, setEditionYear] = useState(initialDraft.editionYear || '');
  const [category, setCategory] = useState<BookCategory>(
    initialDraft.category || 'Scolastica'
  );
  const [listPrice, setListPrice] = useState<string>(initialDraft.listPrice || '');
  const [condition, setCondition] = useState<ListingCondition>(
    initialDraft.condition || 'used'
  );
  const [quality, setQuality] = useState<ListingQuality>(
    initialDraft.quality || 'Ottimo - senza scritte'
  );
  const [manualPrice, setManualPrice] = useState<string>(initialDraft.manualPrice || '');
  const [description, setDescription] = useState(initialDraft.description || '');
  const [featuresText, setFeaturesText] = useState(initialDraft.featuresText || '');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    initialDraft.deliveryMode || 'both'
  );
  const [featured, setFeatured] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [compressingImages, setCompressingImages] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Multi-source Book API lookup state
  const [onlineSearching, setOnlineSearching] = useState(false);
  const [onlineResults, setOnlineResults] = useState<GoogleBookResult[]>([]);
  const [onlineLookupMessage, setOnlineLookupMessage] = useState<string | null>(null);
  const lastAutoFetchedIsbnRef = useRef<string>('');
  const autoFilledCoverRef = useRef<string>('');
  const submittingRef = useRef(false);

  // Save draft automatically to prevent input loss on refresh/offline
  useEffect(() => {
    try {
      const draft: ListingDraft = {
        isbn,
        title,
        author,
        publisher,
        editionYear,
        category,
        listPrice,
        condition,
        quality,
        manualPrice,
        description,
        featuresText,
        deliveryMode,
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
  }, [
    isbn,
    title,
    author,
    publisher,
    editionYear,
    category,
    listPrice,
    condition,
    quality,
    manualPrice,
    description,
    featuresText,
    deliveryMode,
  ]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setIsbn('');
    setTitle('');
    setAuthor('');
    setPublisher('');
    setEditionYear('');
    setCategory('Scolastica');
    setListPrice('');
    setManualPrice('');
    setDescription('');
    setFeaturesText('');
    setImages([]);
    setOnlineResults([]);
    setOnlineLookupMessage(null);
    lastAutoFetchedIsbnRef.current = '';
    autoFilledCoverRef.current = '';
    showToast('Bozza annuncio svuotata.');
  };

  const isPro = Boolean(currentUser && currentUser.subscriptionPlan !== 'free');

  const isbnMatches = useMemo(() => {
    const clean = isbn.trim().toLowerCase();
    if (!clean) return [];
    return catalog.filter(
      (b) =>
        b.isbn.toLowerCase().includes(clean) || b.title.toLowerCase().includes(clean)
    );
  }, [isbn, catalog]);

  const sourceLabel = (src: GoogleBookResult['source']) => {
    if (src === 'google_books') return 'Google Books';
    if (src === 'apple_books') return 'Apple Books';
    if (src === 'crossref') return 'CrossRef';
    return 'Open Library';
  };

  const applyCatalogBook = (book: (typeof catalog)[number] | GoogleBookResult) => {
    setIsbn(book.isbn || isbn);
    setTitle(book.title);
    setAuthor(book.author);
    if (book.publisher) setPublisher(book.publisher);
    if (book.editionYear) setEditionYear(book.editionYear);
    setCategory(book.category);
    if (book.listPrice > 0) {
      setListPrice(book.listPrice.toFixed(2));
    }
    if (book.description) {
      setDescription(book.description);
    }
    if (book.coverUrl) {
      setImages((prev) => {
        const withoutOldAuto = prev.filter((img) => img !== autoFilledCoverRef.current);
        autoFilledCoverRef.current = book.coverUrl;
        return withoutOldAuto.length === 0 ? [book.coverUrl] : withoutOldAuto;
      });
    }
  };

  const handleOnlineLookup = async (queryOverride?: string, isAuto = false) => {
    const targetQuery = (queryOverride ?? isbn).trim();
    if (!targetQuery) return;

    setOnlineSearching(true);
    setOnlineLookupMessage(null);
    try {
      const results = await searchBooksOnline(targetQuery);
      setOnlineResults(results);

      if (results.length === 0) {
        setOnlineLookupMessage(
          'Nessun libro trovato nei database pubblici (alcuni testi scolastici recenti non sono indicizzati): compila titolo e listino manualmente.'
        );
        return;
      }

      if (isAuto && isCompleteIsbn(targetQuery)) {
        const first = results[0];
        applyCatalogBook(first);
        setOnlineLookupMessage(
          `Autocompilato da ${sourceLabel(first.source)}${
            first.hasListPrice ? '' : ' (inserisci il prezzo di listino se mancante)'
          }.`
        );
        showToast(`Libro trovato (${sourceLabel(first.source)}): ${first.title}`);
      }
    } catch {
      setOnlineLookupMessage(
        'Errore temporaneo nella ricerca online. Riprova o compila manualmente.'
      );
    } finally {
      setOnlineSearching(false);
    }
  };

  // Auto-trigger lookup on complete ISBN (10/13) or title (>= 4 chars)
  useEffect(() => {
    const trimmed = isbn.trim();
    if (!trimmed) return;

    if (isCompleteIsbn(trimmed)) {
      const cleaned = cleanIsbn(trimmed);
      if (lastAutoFetchedIsbnRef.current === cleaned) return;

      const localExact = catalog.find((b) => cleanIsbn(b.isbn) === cleaned);
      if (localExact) {
        lastAutoFetchedIsbnRef.current = cleaned;
        applyCatalogBook(localExact);
        setOnlineLookupMessage('Trovato istantaneamente nel catalogo ufficiale ISBN.');
        return;
      }

      const timer = window.setTimeout(() => {
        lastAutoFetchedIsbnRef.current = cleaned;
        handleOnlineLookup(cleaned, true);
      }, 420);
      return () => window.clearTimeout(timer);
    }

    if (trimmed.length >= 4 && !/^\d+$/.test(trimmed)) {
      const timer = window.setTimeout(() => {
        handleOnlineLookup(trimmed, false);
      }, 700);
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isbn]);

  const pricing = useMemo(() => {
    return calculateRecommendedPrice({
      isbn,
      listPrice: parseFloat(listPrice) || 20,
      condition,
      quality: condition === 'new' ? 'Nuovo sigillato' : quality,
      allListings: listings,
    });
  }, [isbn, listPrice, condition, quality, listings]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const remainingSlots = Math.max(0, 5 - images.length);
    const fileArr = Array.from(files).slice(0, remainingSlots);
    if (fileArr.length === 0) return;

    setCompressingImages(true);
    try {
      const processed = await Promise.all(fileArr.map((f) => processListingImage(f)));
      setImages((prev) => [...prev, ...processed]);
    } finally {
      setCompressingImages(false);
      e.target.value = '';
    }
  };

  const makeFallbackCover = (bookTitle: string, bookAuthor: string) => {
    const safeT = (bookTitle || 'Libro').replace(/[<>&"]/g, '');
    const safeA = (bookAuthor || 'Rebook Market').replace(/[<>&"]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640"><rect width="480" height="640" rx="16" fill="#1e293b"/><text x="48" y="220" font-family="Georgia,serif" font-size="30" font-weight="bold" fill="#ffffff">${safeT}</text><text x="48" y="280" font-family="Arial,sans-serif" font-size="18" fill="#cbd5e1">${safeA}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  };

  const completionPercent = useMemo(() => {
    let score = 0;
    if (isbn.trim()) score += 20;
    if (title.trim() && author.trim()) score += 25;
    if (description.trim() || featuresText.trim()) score += 15;
    if (parseFloat(manualPrice) > 0) score += 25;
    if (images.length > 0) score += 15;
    return score;
  }, [isbn, title, author, description, featuresText, manualPrice, images.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || submitting) return;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const created = await createListing({
        isbn: isbn.trim(),
        title: title.trim(),
        author: author.trim(),
        publisher: publisher.trim(),
        editionYear: editionYear.trim(),
        category,
        condition,
        quality: condition === 'new' ? 'Nuovo sigillato' : quality,
        listPrice: parseFloat(listPrice) || 20,
        price: parseFloat(manualPrice) || pricing.recommendedPrice,
        recommendedPrice: pricing.recommendedPrice,
        description:
          description.trim() ||
          `${title} in stato "${condition === 'new' ? 'Nuovo' : quality}".`,
        features: featuresText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        images:
          images.length > 0
            ? images
            : [makeFallbackCover(title.trim(), author.trim())],
        city: currentUser?.city || '',
        postalCode: currentUser?.postalCode || '',
        deliveryMode,
        featured,
      });
      localStorage.removeItem(DRAFT_KEY);
      openListingDetail(created.id);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <button
        type="button"
        onClick={() => setActivePage('home')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" /> Torna al marketplace
      </button>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <BookPlus className="h-6 w-6 text-brand-500" />
            Pubblica un Libro su Rebook Market
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Inserisci il codice ISBN o il titolo per autocompilare i dati e calcolare il Prezzo
            Consigliato.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(isbn || title || manualPrice) && (
            <button
              type="button"
              onClick={clearDraft}
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Svuota bozza
            </button>
          )}
          <div className="w-40">
            <div className="mb-1 flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span>Completamento</span>
              <span>{completionPercent}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Catalog & Details */}
        <div className="space-y-5 lg:col-span-2">
          {/* ISBN Autocomplete + Google Books API */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Ricerca &amp; Autocompletamento ISBN (Google Books API)
              </label>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-sky-700">
                <Globe className="h-3 w-3" /> Auto-fill da ISBN-10 / ISBN-13
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  required
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleOnlineLookup(isbn, false);
                    }
                  }}
                  placeholder="Inserisci ISBN (es. 9788806246785) o cerca per titolo..."
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 font-mono text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={onlineSearching || !isbn.trim()}
                onClick={() => handleOnlineLookup(isbn, false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {onlineSearching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Cerco...
                  </>
                ) : (
                  <>
                    <Globe className="h-4 w-4 text-sky-400" />
                    Cerca su Google Books
                  </>
                )}
              </button>
            </div>

            {onlineLookupMessage && (
              <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
                {onlineLookupMessage}
              </p>
            )}

            {isbnMatches.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                <p className="text-[11px] font-semibold text-slate-500">
                  Corrispondenze nel Catalogo Locale:
                </p>
                <div className="flex flex-wrap gap-2">
                  {isbnMatches.map((b) => (
                    <button
                      type="button"
                      key={b.isbn}
                      onClick={() => applyCatalogBook(b)}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-brand-400 hover:bg-brand-50"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      {b.title} • <span className="font-mono text-slate-500">€{b.listPrice.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {onlineResults.length > 0 && (
              <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Risultati Google Books ({onlineResults.length}) — clicca per compilare
                  </p>
                  <button
                    type="button"
                    onClick={() => setOnlineResults([])}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-600"
                  >
                    Chiudi
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {onlineResults.map((book, idx) => (
                    <button
                      type="button"
                      key={`${book.isbn}-${idx}`}
                      onClick={() => {
                        applyCatalogBook(book);
                        setOnlineResults([]);
                        showToast(`Selezionato: ${book.title}`);
                      }}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left transition hover:border-brand-400 hover:bg-brand-50/40"
                    >
                      {book.coverUrl ? (
                        <img
                          src={book.coverUrl}
                          alt={`Copertina di ${book.title}`}
                          className="h-14 w-10 shrink-0 rounded border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded bg-slate-200 text-slate-500">
                          <BookOpen className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1">
                          <p className="line-clamp-2 text-xs font-bold text-slate-900">
                            {book.title}
                          </p>
                          <span className="shrink-0 rounded bg-sky-100 px-1.5 py-0.5 text-[9px] font-bold text-sky-800">
                            {sourceLabel(book.source)}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-slate-600">{book.author}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                          {book.publisher ? `${book.publisher} • ` : ''}
                          {book.editionYear || ''} {book.isbn ? `• ${book.isbn}` : ''}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bibliographic Form */}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              2. Dati Bibliografici &amp; Stato
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Titolo del libro *
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Autore *
                </label>
                <input
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Casa Editrice
                </label>
                <input
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Categoria *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BookCategory)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Edizione / Anno
                </label>
                <input
                  value={editionYear}
                  onChange={(e) => setEditionYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Condition Nuovo vs Usato */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Condizione *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCondition('new')}
                    className={`rounded-xl border-2 py-2 text-xs font-bold ${
                      condition === 'new'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Libro Nuovo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCondition('used')}
                    className={`rounded-xl border-2 py-2 text-xs font-bold ${
                      condition === 'used'
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Libro Usato
                  </button>
                </div>
              </div>

              {condition === 'used' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Qualità / Stato Usato *
                  </label>
                  <select
                    value={quality}
                    onChange={(e) => setQuality(e.target.value as ListingQuality)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    {USED_QUALITIES.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Caratteristiche (separate da virgola)
              </label>
              <input
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Descrizione dettagliata
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrivi eventuali sottolineature, stato della copertina, presenza di codici digitali..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>

            {/* Images */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Foto dell’annuncio (Compressione automatica gratuita — max 5 foto)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {images.map((src, i) => (
                  <div key={i} className="relative">
                    <img
                      src={src}
                      alt={`Anteprima foto ${i + 1} del libro ${title || 'in vendita'}`}
                      className="h-20 w-16 rounded-xl border border-slate-200 object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Rimuovi foto ${i + 1}`}
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white shadow hover:bg-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {images.length < 5 && (
                  <label className="flex h-20 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-brand-500 hover:text-brand-600">
                    <ImagePlus className="mb-1 h-5 w-5" />
                    {compressingImages ? 'Ottimizzo...' : 'Aggiungi'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={compressingImages}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing Engine + Paywall + Publish */}
        <div className="space-y-5">
          {/* Pricing Engine Box */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Calculator className="h-5 w-5 text-brand-500" />
              Motore Prezzo Intelligente
            </h2>

            <div className="mt-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Prezzo di Listino Nuovo (€)
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="mt-3 rounded-2xl bg-emerald-50 p-3.5 text-xs">
              <div className="flex items-center justify-between text-emerald-900">
                <span>Regola base Usato (-50%):</span>
                <span className="font-bold">€{pricing.base50PercentPrice.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-emerald-900">
                <span>
                  Media ISBN ({pricing.activeListingsCount} attivi /{' '}
                  {pricing.soldListingsCount} venduti):
                </span>
                <span className="font-bold">
                  {pricing.marketAveragePrice !== null
                    ? `€${pricing.marketAveragePrice.toFixed(2)}`
                    : 'N/D'}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-emerald-200 pt-2.5">
                <div>
                  <p className="text-[11px] font-bold uppercase text-emerald-700">
                    Prezzo Consigliato
                  </p>
                  <p className="text-2xl font-black text-emerald-900">
                    €{pricing.recommendedPrice.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setManualPrice(pricing.recommendedPrice.toFixed(2))}
                  className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Applica
                </button>
              </div>
            </div>

            {/* Free Manual Price Input */}
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-slate-800">
                Il tuo Prezzo di Vendita (€) — Libero *
              </label>
              <input
                required
                type="number"
                step="0.5"
                min="1"
                value={manualPrice}
                onChange={(e) => setManualPrice(e.target.value)}
                className="w-full rounded-xl border-2 border-brand-500 px-3 py-2.5 text-lg font-black text-slate-900 focus:outline-none"
              />
            </div>

            {/* Paywall / Pro Market Analytics */}
            <div className="relative mt-4 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                  <BarChart3 className="h-4 w-4 text-amber-600" />
                  Analisi Mercato &amp; Storico ISBN
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-900">
                  <Crown className="h-3 w-3" /> PRO
                </span>
              </div>

              <div className={isPro ? '' : 'select-none blur-[4px]'}>
                <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                  <div className="rounded-lg bg-white p-1.5">
                    <p className="text-slate-400">Min</p>
                    <p className="font-bold">€{pricing.proAnalytics.minMarketPrice.toFixed(2)}</p>
                  </div>
                  <div className="rounded-lg bg-white p-1.5">
                    <p className="text-slate-400">Mediana</p>
                    <p className="font-bold">
                      €{pricing.proAnalytics.medianMarketPrice.toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-1.5">
                    <p className="text-slate-400">Max</p>
                    <p className="font-bold">€{pricing.proAnalytics.maxMarketPrice.toFixed(2)}</p>
                  </div>
                </div>
                <div className="mt-2.5 flex items-end gap-1.5 pt-2">
                  {pricing.proAnalytics.monthlyHistory.map((m) => (
                    <div key={m.month} className="flex flex-1 flex-col items-center">
                      <div
                        className="w-full rounded-t bg-amber-500"
                        style={{ height: `${Math.max(12, m.volume)}px` }}
                      />
                      <span className="mt-1 text-[9px] text-slate-500">{m.month}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[11px] font-medium text-slate-700">
                  {pricing.proAnalytics.dynamicSuggestionTip}
                </p>
              </div>

              {!isPro && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/35 p-4 text-center backdrop-blur-[1px]">
                  <Lock className="h-6 w-6 text-white" />
                  <p className="mt-1 text-xs font-bold text-white">
                    Storico quotazioni e suggerimento dinamico riservati agli abbonati PRO
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSubModalOpen(true)}
                    className="mt-2 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-900 shadow hover:bg-amber-300"
                  >
                    Sblocca con Abbonamento PRO
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Delivery & Featured Promotion */}
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Modalità di Consegna
              </label>
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as DeliveryMode)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold focus:outline-none"
              >
                <option value="both">Scambio a mano + Spedizione Online</option>
                <option value="hand">Solo Scambio a mano</option>
                <option value="shipping">Solo Spedizione Online</option>
              </select>
            </div>

            <label
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                isPro ? 'cursor-pointer border-amber-300 bg-amber-50' : 'border-slate-200 bg-slate-50 opacity-75'
              }`}
            >
              <input
                type="checkbox"
                disabled={!isPro}
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="mt-0.5 accent-amber-500"
              />
              <div>
                <p className="flex items-center gap-1 font-bold text-slate-900">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Metti "In Evidenza" nei risultati
                </p>
                <p className="text-[11px] text-slate-600">
                  {isPro
                    ? 'Incluso nel tuo piano PRO: posizionamento prioritario.'
                    : 'Richiede abbonamento PRO o Azienda.'}
                </p>
              </div>
            </label>

            <button
              disabled={submitting}
              type="submit"
              className="w-full rounded-xl bg-brand-500 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-brand-600 disabled:opacity-50"
            >
              {submitting ? 'Pubblicazione...' : 'Pubblica Annuncio Ora'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
