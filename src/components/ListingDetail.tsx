import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
  Star,
  Store,
  Truck,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ShippingMethodId } from '../types';
import { ConfirmModal } from './ConfirmModal';

export const ListingDetail: React.FC = () => {
  const {
    listings,
    selectedListingId,
    favorites,
    reviews,
    orders,
    currentUser,
    platformSettings,
    setActivePage,
    setEditingListingId,
    toggleFavorite,
    startOrOpenChat,
    trackContactClick,
    placeOrder,
    submitReview,
    setIsAuthModalOpen,
    showToast,
  } = useApp();

  const listing = listings.find((l) => l.id === selectedListingId);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedShipping, setSelectedShipping] = useState<ShippingMethodId>(
    listing?.deliveryMode === 'hand' ? 'hand' : 'piego_raccomandato'
  );
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [copiedIsbn, setCopiedIsbn] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  if (!listing) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <p className="text-base font-bold text-slate-800">Annuncio non trovato.</p>
        <button
          onClick={() => setActivePage('home')}
          className="mt-4 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white"
        >
          Torna al catalogo
        </button>
      </div>
    );
  }

  const isFav = favorites.includes(listing.id);
  const savingsPct = Math.max(
    0,
    Math.round(((listing.listPrice - listing.price) / listing.listPrice) * 100)
  );

  const sellerReviews = reviews.filter((r) => r.sellerId === listing.sellerId);
  const shippingInfo = platformSettings.shippingRates[selectedShipping];
  const isOnline = selectedShipping !== 'hand';
  const feePct = isOnline ? platformSettings.commissionPercent : 0;
  const platformFee = isOnline
    ? Number(((listing.price * feePct) / 100).toFixed(2))
    : 0;
  const sellerNet = Number((listing.price - platformFee).toFixed(2));
  const totalPayable = Number((listing.price + shippingInfo.cost).toFixed(2));

  const userCompletedOrderForListing = currentUser
    ? orders.find(
        (o) =>
          o.listingId === listing.id &&
          o.buyerId === currentUser.uid &&
          !reviews.some((r) => r.orderId === o.id)
      )
    : undefined;

  const isOwnListing = Boolean(
    currentUser &&
      (currentUser.uid === listing.sellerId || currentUser.uid === listing.userId)
  );
  const isListingAvailable =
    listing.status === 'active' || listing.status === 'available';

  const requestCheckoutConfirm = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    if (checkoutLoading) return;
    setConfirmOpen(true);
  };

  const handleCheckout = async () => {
    if (checkoutLoading) return;
    setCheckoutLoading(true);
    try {
      await placeOrder(listing.id, selectedShipping);
      setConfirmOpen(false);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleCopyIsbn = async () => {
    try {
      await navigator.clipboard.writeText(listing.isbn);
      setCopiedIsbn(true);
      showToast(`ISBN ${listing.isbn} copiato!`);
      window.setTimeout(() => setCopiedIsbn(false), 2000);
    } catch {
      showToast(`ISBN: ${listing.isbn}`);
    }
  };

  const handleShareListing = async () => {
    const shareText = `${listing.title} (€${listing.price.toFixed(2)}) - ISBN ${listing.isbn} su Rebook Market`;
    try {
      await navigator.clipboard.writeText(`${shareText} - ${window.location.href}`);
      showToast('Dettagli annuncio copiati negli appunti!');
    } catch {
      showToast(shareText);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <button
        type="button"
        onClick={() => setActivePage('listings')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" /> Torna agli annunci
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left & Center: Gallery + Bibliographic Details */}
        <div className="space-y-6 lg:col-span-2">
          {/* Subito-style High-Res Gallery */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/10] bg-slate-900">
              <img
                src={listing.images[activeImgIdx] || listing.images[0]}
                alt={listing.title}
                className="h-full w-full object-contain"
              />

              {listing.images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImgIdx(
                        (i) => (i - 1 + listing.images.length) % listing.images.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() =>
                      setActiveImgIdx((i) => (i + 1) % listing.images.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <div className="absolute left-4 top-4 flex gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold shadow ${
                    listing.condition === 'new'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900/90 text-white'
                  }`}
                >
                  {listing.condition === 'new' ? 'LIBRO NUOVO' : 'LIBRO USATO'}
                </span>
                {listing.status === 'sold' && (
                  <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow">
                    VENDUTO
                  </span>
                )}
              </div>

              <button
                onClick={() => toggleFavorite(listing.id)}
                className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow hover:bg-white"
              >
                <Heart
                  className={`h-4 w-4 ${isFav ? 'fill-brand-500 text-brand-500' : ''}`}
                />
                {isFav ? 'Salvato' : 'Salva'}
              </button>
            </div>

            {listing.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-slate-100 p-3 dark:border-slate-800">
                {listing.images.map((img, idx) => (
                  <button
                    type="button"
                    key={idx}
                    aria-label={`Visualizza foto ${idx + 1} di ${listing.title}`}
                    onClick={() => setActiveImgIdx(idx)}
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${
                      idx === activeImgIdx ? 'border-brand-500' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${listing.title} - foto ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Bibliographic Details */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
                {listing.category}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleShareListing}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Share2 className="h-3.5 w-3.5" /> Condividi
                </button>
                <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" /> {listing.city} ({listing.postalCode})
                </span>
              </div>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              {listing.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
              di <span className="text-slate-900 dark:text-white">{listing.author}</span> • Editore:{' '}
              {listing.publisher}
            </p>

            {/* Price Hero inside details for mobile + clarity */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                €{listing.price.toFixed(2)}
              </span>
              <span className="text-sm text-slate-400 line-through">
                Listino €{listing.listPrice.toFixed(2)}
              </span>
              {savingsPct > 0 && (
                <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white">
                  Risparmi {savingsPct}% rispetto al nuovo
                </span>
              )}
              {listing.previousPrice && listing.previousPrice > listing.price && (
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                  Ribassato da €{listing.previousPrice.toFixed(2)}!
                </span>
              )}
            </div>

            {/* Structured Specs Grid */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[11px] font-semibold uppercase text-slate-400">
                    Codice ISBN
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyIsbn}
                    aria-label="Copia codice ISBN"
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/20"
                  >
                    {copiedIsbn ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" /> Copiato
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copia
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {listing.isbn}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Edizione / Anno
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {listing.editionYear}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Condizione
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {listing.condition === 'new' ? 'Nuovo' : 'Usato'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:col-span-2">
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Qualità / Stato dichiarata
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {listing.quality}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Consegna
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {listing.deliveryMode === 'both'
                    ? 'A mano / Spedizione'
                    : listing.deliveryMode === 'hand'
                      ? 'Solo a mano'
                      : 'Solo spedizione'}
                </p>
              </div>
            </div>

            {/* Specific Features */}
            {listing.features.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Caratteristiche specifiche
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {listing.features.map((feat, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-slate-100 pt-5">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <BookOpen className="h-4 w-4 text-brand-500" /> Descrizione del venditore
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {listing.description}
              </p>
            </div>
          </div>

          {/* Seller Reviews Section */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900">
              Recensioni sul venditore ({sellerReviews.length})
            </h3>
            {userCompletedOrderForListing && (
              <div className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-bold text-emerald-900">
                  Hai acquistato questo libro! Lascia una recensione (1-5 stelle):
                </p>
                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Com'è andata la spedizione o lo scambio?"
                    className="flex-1 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      if (!reviewComment.trim()) return;
                      submitReview(
                        userCompletedOrderForListing.id,
                        reviewRating,
                        reviewComment
                      );
                      setReviewComment('');
                    }}
                    className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Invia
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-3">
              {sellerReviews.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Nessuna recensione ancora disponibile per questo venditore.
                </p>
              ) : (
                sellerReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        {rev.reviewerName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Seller Box + Contact + Checkout/Escrow */}
        <div className="space-y-5">
          {/* Seller Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                    listing.seller.role === 'company'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {listing.seller.role === 'company' ? (
                    <Store className="h-6 w-6" />
                  ) : (
                    <User className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {listing.seller.displayName}
                  </h2>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    {listing.seller.role === 'company' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                        {listing.seller.verifiedCompany
                          ? 'Azienda Verificata'
                          : 'Azienda'}
                        {listing.seller.verifiedCompany && (
                          <BadgeCheck className="h-3.5 w-3.5" />
                        )}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        Privato
                      </span>
                    )}
                    <span className="text-xs text-slate-500">• {listing.seller.city}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50/70 px-3 py-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= Math.round(listing.seller.ratingAvg)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-extrabold text-slate-900">
                {listing.seller.ratingAvg.toFixed(1)}
              </span>
              <span className="text-xs text-slate-500">
                ({listing.seller.ratingCount} recensioni)
              </span>
            </div>

            {/* Direct Contact Buttons (Chat, Call, Email) or Owner Manage Button */}
            <div className="mt-4 space-y-2.5">
              {isOwnListing ? (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setEditingListingId(listing.id)}
                    className="btn-tactile flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-brand-500 dark:hover:bg-brand-600"
                  >
                    <Edit3 className="h-4 w-4" />
                    Modifica / Gestisci annuncio
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('dashboard')}
                    className="btn-tactile flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Vai a I miei annunci
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startOrOpenChat(listing.id)}
                    className="btn-tactile flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-600"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Contatta in Chat
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${listing.seller.phone}`}
                      onClick={() => trackContactClick(listing.id)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-600" />
                      Chiama
                    </a>
                    <a
                      href={`mailto:${listing.seller.email}?subject=${encodeURIComponent(
                        `Rebook Market: ${listing.title} (ISBN ${listing.isbn})`
                      )}`}
                      onClick={() => trackContactClick(listing.id)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Mail className="h-3.5 w-3.5 text-sky-600" />
                      Email
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Online Checkout + Shipping + Admin Commission Box */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Truck className="h-5 w-5 text-brand-500" />
              Acquisto &amp; Consegna
            </h3>

            <div className="mt-3 space-y-2">
              {(Object.keys(platformSettings.shippingRates) as ShippingMethodId[]).map(
                (methodId) => {
                  const rate = platformSettings.shippingRates[methodId];
                  const disabled =
                    (listing.deliveryMode === 'hand' && methodId !== 'hand') ||
                    (listing.deliveryMode === 'shipping' && methodId === 'hand');

                  if (disabled) return null;

                  return (
                    <label
                      key={methodId}
                      className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl border p-3 text-xs transition ${
                        selectedShipping === methodId
                          ? 'border-brand-500 bg-brand-50/40'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <input
                          type="radio"
                          name="shipping"
                          checked={selectedShipping === methodId}
                          onChange={() => setSelectedShipping(methodId)}
                          className="mt-0.5 accent-brand-500"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{rate.label}</p>
                          <p className="text-[11px] text-slate-500">
                            {rate.eta} {rate.tracked ? '• Con tracking' : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-extrabold text-slate-900">
                        {rate.cost === 0 ? 'Gratis' : `€${rate.cost.toFixed(2)}`}
                      </span>
                    </label>
                  );
                }
              )}
            </div>

            {/* Financial Breakdown */}
            <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Prezzo libro</span>
                <span>€{listing.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Spedizione</span>
                <span>€{shippingInfo.cost.toFixed(2)}</span>
              </div>
              {isOnline && (
                <div className="flex justify-between text-slate-500">
                  <span>
                    Commissione Piattaforma ({feePct}% trattenuta al venditore)
                  </span>
                  <span>€{platformFee.toFixed(2)}</span>
                </div>
              )}
              {isOnline && (
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Netto stimato venditore</span>
                  <span>€{sellerNet.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-black text-slate-900">
                <span>Totale Acquirente</span>
                <span>€{totalPayable.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={!isListingAvailable || isOwnListing || checkoutLoading}
              onClick={requestCheckoutConfirm}
              className="btn-tactile mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-brand-500 dark:hover:bg-brand-600"
            >
              <Lock className="h-4 w-4 text-emerald-400 dark:text-white" />
              {!isListingAvailable
                ? listing.status === 'sold'
                  ? 'Articolo già venduto'
                  : 'Annuncio non disponibile'
                : isOnline
                  ? `Acquista con Escrow (€${totalPayable.toFixed(2)})`
                  : 'Prenota Scambio a Mano'}
            </button>

            <div className="mt-3 flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Pagamento protetto tramite <strong>Stripe Connect Escrow</strong>: il venditore
                riceve i fondi solo alla conferma di consegna.
              </span>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title={isOnline ? 'Conferma Acquisto Escrow' : 'Conferma Scambio a Mano'}
        description={
          isOnline
            ? `Stai per acquistare "${listing.title}" con ${shippingInfo.label} per un totale di €${totalPayable.toFixed(2)}. I fondi restano protetti fino alla consegna.`
            : `Stai prenotando "${listing.title}" per lo scambio a mano con ${listing.seller.displayName} (€${listing.price.toFixed(2)}).`
        }
        confirmLabel={isOnline ? `Paga €${totalPayable.toFixed(2)}` : 'Conferma prenotazione'}
        loading={checkoutLoading}
        onConfirm={handleCheckout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};
