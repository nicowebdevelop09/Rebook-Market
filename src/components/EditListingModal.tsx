import React, { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Save,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { processListingImage } from '../services/imageService';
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

export const EditListingModal: React.FC = () => {
  const {
    currentUser,
    listings,
    editingListingId,
    setEditingListingId,
    updateListing,
  } = useApp();

  const listing = listings.find((l) => l.id === editingListingId);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publisher, setPublisher] = useState('');
  const [editionYear, setEditionYear] = useState('');
  const [isbn, setIsbn] = useState('');
  const [category, setCategory] = useState<BookCategory>('Scolastica');
  const [condition, setCondition] = useState<ListingCondition>('used');
  const [quality, setQuality] = useState<ListingQuality>('Ottimo - senza scritte');
  const [listPrice, setListPrice] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('both');
  const [featured, setFeatured] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!listing) return;
    setTitle(listing.title);
    setAuthor(listing.author);
    setPublisher(listing.publisher || '');
    setEditionYear(listing.editionYear || '');
    setIsbn(listing.isbn || '');
    setCategory(listing.category);
    setCondition(listing.condition);
    setQuality(
      listing.condition === 'new' ? 'Ottimo - senza scritte' : listing.quality
    );
    setListPrice(String(listing.listPrice ?? ''));
    setPrice(String(listing.price ?? ''));
    setDescription(listing.description || '');
    setFeaturesText((listing.features || []).join(', '));
    setDeliveryMode(listing.deliveryMode);
    setFeatured(Boolean(listing.featured));
    setImages(listing.images || []);
  }, [listing]);

  if (!editingListingId || !listing || !currentUser) return null;

  const isPro = currentUser.subscriptionPlan !== 'free' || currentUser.isAdmin;

  const handleAddPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const remainingSlots = Math.max(0, 5 - images.length);
    const fileArr = Array.from(files).slice(0, remainingSlots);
    if (fileArr.length === 0) return;

    setUploadingImages(true);
    try {
      const processed = await Promise.all(
        fileArr.map((f) =>
          processListingImage(f, {
            userId: currentUser.uid,
            listingId: listing.id,
          })
        )
      );
      setImages((prev) => [...prev, ...processed]);
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const setAsMainImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      return [picked, ...next];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingRef.current || saving) return;
    const parsedPrice = parseFloat(price);
    const parsedList = parseFloat(listPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) return;

    savingRef.current = true;
    setSaving(true);
    try {
      await updateListing(listing.id, {
        title: title.trim(),
        author: author.trim(),
        publisher: publisher.trim(),
        editionYear: editionYear.trim(),
        isbn: isbn.trim(),
        category,
        condition,
        quality: condition === 'new' ? 'Nuovo sigillato' : quality,
        listPrice: !isNaN(parsedList) && parsedList > 0 ? parsedList : parsedPrice,
        price: parsedPrice,
        description: description.trim(),
        features: featuresText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        deliveryMode,
        featured: isPro ? featured : listing.featured,
        images: images.length > 0 ? images : listing.images,
      });
      setEditingListingId(null);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Modifica annuncio"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl animate-pop-in overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          aria-label="Chiudi modifica annuncio"
          onClick={() => setEditingListingId(null)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Modifica Completa Annuncio
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Aggiorna dettagli, prezzo (se lo abbassi si attiva l’avviso ribasso) e foto.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Titolo *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Autore *
              </label>
              <input
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                ISBN *
              </label>
              <input
                required
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Casa Editrice
              </label>
              <input
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Edizione / Anno
              </label>
              <input
                value={editionYear}
                onChange={(e) => setEditionYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Categoria *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Consegna / Ritiro
              </label>
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as DeliveryMode)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="both">Scambio a mano + Spedizione</option>
                <option value="hand">Solo Scambio a mano</option>
                <option value="shipping">Solo Spedizione Online</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Prezzo di Listino (€)
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-800 dark:text-white">
                Prezzo di Vendita (€) *
              </label>
              <input
                required
                type="number"
                step="0.5"
                min="0.5"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border-2 border-brand-500 bg-white px-3 py-2 text-sm font-black text-slate-900 focus:outline-none dark:bg-slate-800 dark:text-white"
              />
              {parseFloat(price) > 0 && parseFloat(price) < listing.price && (
                <p className="mt-1 text-[11px] font-semibold text-emerald-600">
                  Ribasso da €{listing.price.toFixed(2)}: verrà salvato il prezzo precedente!
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Condizione
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCondition('new')}
                  className={`rounded-xl border-2 py-2 text-xs font-bold ${
                    condition === 'new'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  Nuovo
                </button>
                <button
                  type="button"
                  onClick={() => setCondition('used')}
                  className={`rounded-xl border-2 py-2 text-xs font-bold ${
                    condition === 'used'
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  Usato
                </button>
              </div>
            </div>

            {condition === 'used' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Qualità Usato
                </label>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value as ListingQuality)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Caratteristiche (separate da virgola)
            </label>
            <input
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Descrizione
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Image Manager: Upload, Delete, Set Main */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Gestione Foto (la prima foto è la copertina principale — max 5)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {images.map((src, i) => (
                <div
                  key={i}
                  className={`relative overflow-hidden rounded-xl border-2 ${
                    i === 0
                      ? 'border-brand-500 ring-2 ring-brand-200'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <img
                    src={src}
                    alt={`Foto ${i + 1} di ${title}`}
                    className="h-24 w-20 object-cover"
                  />
                  {i === 0 ? (
                    <span className="absolute bottom-1 left-1 rounded bg-brand-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                      PRINCIPALE
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAsMainImage(i)}
                      title="Imposta come immagine principale"
                      className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 rounded bg-slate-900/80 px-1.5 py-0.5 text-[9px] font-bold text-white hover:bg-brand-500"
                    >
                      <Star className="h-2.5 w-2.5" /> Principale
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Rimuovi foto ${i + 1}`}
                    onClick={() =>
                      setImages((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400">
                  <ImagePlus className="mb-1 h-5 w-5" />
                  {uploadingImages ? 'Carico...' : 'Aggiungi'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingImages}
                    onChange={handleAddPhotos}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {isPro && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-900">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-amber-500"
              />
              <Sparkles className="h-4 w-4 text-amber-600" />
              Metti "In Evidenza" nei risultati
            </label>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setEditingListingId(null)}
              className="btn-tactile rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImages}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-600 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Salvataggio...' : 'Salva Modifiche'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
