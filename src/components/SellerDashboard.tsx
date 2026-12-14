import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  Heart,
  Minus,
  MousePointerClick,
  PackageCheck,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfirmModal } from './ConfirmModal';

export const SellerDashboard: React.FC = () => {
  const {
    currentUser,
    listings,
    favorites,
    orders,
    updateListingPrice,
    toggleListingStatus,
    deleteListing,
    openListingDetail,
    setEditingListingId,
    setActivePage,
    setIsAuthModalOpen,
    setIsSubModalOpen,
  } = useApp();

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [newPriceInput, setNewPriceInput] = useState<string>('');
  const [confirmSoldTarget, setConfirmSoldTarget] = useState<{
    id: string;
    nextStatus: 'sold' | 'available';
    title: string;
  } | null>(null);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-base font-bold text-slate-800 dark:text-white">
          Accedi per gestire i tuoi annunci e visualizzare le statistiche.
        </p>
        <button
          type="button"
          onClick={() => setIsAuthModalOpen(true)}
          className="btn-tactile mt-4 rounded-xl bg-brand-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-600"
        >
          Accedi o Registrati
        </button>
      </div>
    );
  }

  const myListings = listings.filter(
    (l) => l.sellerId === currentUser.uid || l.userId === currentUser.uid
  );
  const myFavoriteListings = listings.filter((l) => favorites.includes(l.id));
  const myOrders = orders.filter(
    (o) => o.buyerId === currentUser.uid || o.sellerId === currentUser.uid
  );

  const totalViews = myListings.reduce((a, l) => a + l.viewsCount, 0);
  const totalFavs = myListings.reduce((a, l) => a + l.favoritesCount, 0);
  const totalClicks = myListings.reduce((a, l) => a + l.contactClicks, 0);
  const soldCount = myListings.filter((l) => l.status === 'sold').length;
  const conversionRate =
    totalViews > 0 ? ((soldCount / Math.max(1, myListings.length)) * 100).toFixed(1) : '0.0';

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <TrendingUp className="h-6 w-6 text-brand-500" />
            I Miei Annunci &amp; Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gestisci prezzi, stato (venduto/disponibile), foto, dettagli e monitora le prestazioni.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsSubModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 dark:border-amber-600/50 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            Piano: {currentUser.subscriptionPlan.toUpperCase()}
          </button>
          <button
            type="button"
            onClick={() => setActivePage('create')}
            className="btn-tactile rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
          >
            + Nuovo Annuncio
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            Visualizzazioni Totali
            <Eye className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {totalViews}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            Salvataggi nei Preferiti
            <Heart className="h-4 w-4 text-brand-500" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {totalFavs}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            Clic su Contatto
            <MousePointerClick className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {totalClicks}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            Venduti / Conversione
            <PackageCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
            {soldCount}{' '}
            <span className="text-xs font-bold text-emerald-600">({conversionRate}%)</span>
          </p>
        </div>
      </div>

      {/* My Listings Management */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              I tuoi Annunci Pubblicati ({myListings.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cambia prezzo al volo (se ribassi viene salvato il prezzo precedente), segna come
              venduto, modifica foto e dati o elimina definitivamente.
            </p>
          </div>
        </div>

        {myListings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              Non hai ancora pubblicato annunci.
            </p>
            <button
              type="button"
              onClick={() => setActivePage('create')}
              className="btn-tactile mt-3 rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600"
            >
              Pubblica il tuo primo libro
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myListings.map((l) => {
              const isSold = l.status === 'sold';
              const isSuspended = l.status === 'suspended';
              return (
                <div
                  key={l.id}
                  className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 transition ${
                    isSold
                      ? 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  } lg:flex-row lg:items-center`}
                >
                  {/* Left: Cover + Meta */}
                  <div className="flex items-start gap-3.5">
                    <img
                      src={l.images[0]}
                      alt={`Copertina di ${l.title}`}
                      onClick={() => openListingDetail(l.id)}
                      className="h-20 w-16 shrink-0 cursor-pointer rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                            isSold
                              ? 'bg-red-600 text-white'
                              : isSuspended
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isSold ? 'VENDUTO' : isSuspended ? 'SOSPESO' : 'IN VENDITA'}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          ISBN {l.isbn}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openListingDetail(l.id)}
                        className="mt-1 text-left text-sm font-extrabold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                      >
                        {l.title}
                      </button>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {l.author} • {l.condition === 'new' ? 'Nuovo' : l.quality}
                      </p>

                      <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{l.viewsCount} visite</span>
                        <span>{l.favoritesCount} preferiti</span>
                        <span>{l.contactClicks} contatti</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Price Quick Controls + Full Actions */}
                  <div className="flex flex-col items-start gap-2.5 sm:items-end">
                    {/* Quick Price Control */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {editingPriceId === l.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="0.5"
                            min="0.5"
                            aria-label="Nuovo prezzo"
                            value={newPriceInput}
                            onChange={(e) => setNewPriceInput(e.target.value)}
                            className="w-24 rounded-xl border-2 border-brand-500 bg-white px-2.5 py-1 text-xs font-bold text-slate-900 dark:bg-slate-800 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const p = parseFloat(newPriceInput);
                              if (!isNaN(p) && p > 0) {
                                await updateListingPrice(l.id, p);
                              }
                              setEditingPriceId(null);
                            }}
                            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            Salva
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPriceId(null)}
                            className="rounded-xl border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                          >
                            Annulla
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="mr-1 flex items-baseline gap-1.5">
                            <span className="text-lg font-black text-slate-900 dark:text-white">
                              €{l.price.toFixed(2)}
                            </span>
                            {l.previousPrice && l.previousPrice > l.price && (
                              <span className="text-xs text-slate-400 line-through">
                                €{l.previousPrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label="Abbassa prezzo di 1 euro"
                            onClick={() =>
                              updateListingPrice(l.id, Math.max(0.5, Number((l.price - 1).toFixed(2))))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            title="Abbassa di €1 (attiva ribasso)"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Aumenta prezzo di 1 euro"
                            onClick={() =>
                              updateListingPrice(l.id, Number((l.price + 1).toFixed(2)))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            title="Aumenta di €1"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPriceId(l.id);
                              setNewPriceInput(l.price.toFixed(2));
                            }}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Tag className="h-3.5 w-3.5 text-brand-500" />
                            Prezzo
                          </button>
                        </>
                      )}
                    </div>

                    {/* Status + Full Edit + Delete Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      {!isSold ? (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmSoldTarget({
                              id: l.id,
                              nextStatus: 'sold',
                              title: l.title,
                            })
                          }
                          className="btn-tactile inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Segna venduto
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmSoldTarget({
                              id: l.id,
                              nextStatus: 'available',
                              title: l.title,
                            })
                          }
                          className="btn-tactile inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Rimetti in vendita
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setEditingListingId(l.id)}
                        className="btn-tactile inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Modifica completa
                      </button>

                      <button
                        type="button"
                        aria-label={`Elimina ${l.title}`}
                        onClick={() =>
                          setConfirmDeleteTarget({ id: l.id, title: l.title })
                        }
                        className="btn-tactile inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Elimina
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Favorites & Orders */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <Heart className="h-4 w-4 text-brand-500" />
            Preferiti con Avviso Ribasso ({myFavoriteListings.length})
          </h2>
          <div className="space-y-2.5">
            {myFavoriteListings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nessun annuncio salvato.
              </p>
            ) : (
              myFavoriteListings.map((f) => (
                <div
                  key={f.id}
                  onClick={() => openListingDetail(f.id)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-2.5 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={f.images[0]}
                      alt={`Copertina di ${f.title}`}
                      className="h-12 w-9 rounded object-cover"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {f.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {f.seller.displayName}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-brand-600 dark:text-brand-400">
                    €{f.price.toFixed(2)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <ShoppingBag className="h-4 w-4 text-emerald-600" />
            Ordini &amp; Transazioni Escrow ({myOrders.length})
          </h2>
          <div className="space-y-2.5">
            {myOrders.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Nessun ordine registrato.
              </p>
            ) : (
              myOrders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/60"
                >
                  <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                    <span>{o.listingTitle}</span>
                    <span>€{o.totalAmount.toFixed(2)}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    Stato: <strong>{o.escrowStatus}</strong>
                    {o.trackingCode ? ` • Tracking: ${o.trackingCode}` : ''}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Fee piattaforma: €{o.platformFeeAmount.toFixed(2)} ({o.platformFeePercent}%)
                    • Netto venditore: €{o.sellerPayout.toFixed(2)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Confirm Sold / Relist Modal */}
      <ConfirmModal
        open={Boolean(confirmSoldTarget)}
        title={
          confirmSoldTarget?.nextStatus === 'sold'
            ? 'Segnare il libro come venduto?'
            : 'Rimettere in vendita questo libro?'
        }
        description={
          confirmSoldTarget?.nextStatus === 'sold'
            ? `"${confirmSoldTarget?.title}" mostrerà il badge VENDUTO e non sarà più acquistabile nel catalogo pubblico.`
            : `"${confirmSoldTarget?.title}" tornerà visibile e acquistabile nel catalogo pubblico.`
        }
        confirmLabel={
          confirmSoldTarget?.nextStatus === 'sold'
            ? 'Sì, segna venduto'
            : 'Rimetti in vendita'
        }
        onConfirm={async () => {
          if (confirmSoldTarget) {
            await toggleListingStatus(
              confirmSoldTarget.id,
              confirmSoldTarget.nextStatus
            );
          }
          setConfirmSoldTarget(null);
        }}
        onCancel={() => setConfirmSoldTarget(null)}
      />

      {/* Confirm Permanent Delete Modal */}
      <ConfirmModal
        open={Boolean(confirmDeleteTarget)}
        danger
        title="Eliminare definitivamente l'annuncio?"
        description={`Questa azione è irreversibile: "${confirmDeleteTarget?.title}" e le eventuali immagini associate su Firebase Storage verranno rimosse definitivamente.`}
        confirmLabel="Elimina definitivamente"
        loading={deleting}
        onConfirm={async () => {
          if (!confirmDeleteTarget || deleting) return;
          setDeleting(true);
          try {
            await deleteListing(confirmDeleteTarget.id);
            setConfirmDeleteTarget(null);
          } finally {
            setDeleting(false);
          }
        }}
        onCancel={() => setConfirmDeleteTarget(null)}
      />
    </div>
  );
};
