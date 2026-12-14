import React, { useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Percent,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminDashboard: React.FC = () => {
  const {
    currentUser,
    users,
    listings,
    orders,
    platformSettings,
    updatePlatformSettings,
    toggleCompanyVerification,
    toggleListingStatus,
    toggleListingFeatured,
  } = useApp();

  const [commissionInput, setCommissionInput] = useState(
    String(platformSettings.commissionPercent)
  );
  const [proPrivateInput, setProPrivateInput] = useState(
    String(platformSettings.proPrivateMonthlyPrice)
  );
  const [proCompanyInput, setProCompanyInput] = useState(
    String(platformSettings.proCompanyMonthlyPrice)
  );

  if (!currentUser?.isAdmin) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-500" />
        <h2 className="mt-2 text-lg font-extrabold text-slate-900">
          Accesso riservato all’Amministratore
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Questa sezione è visibile esclusivamente agli account con flag <code>isAdmin: true</code>{' '}
          su Firestore.
        </p>
      </div>
    );
  }

  const totalGross = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const totalCommissionEarned = orders.reduce((acc, o) => acc + o.platformFeeAmount, 0);
  const companies = users.filter((u) => u.role === 'company' && !u.isAdmin);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const comm = Math.max(0, Math.min(30, parseFloat(commissionInput) || 0));
    const pPriv = Math.max(1, parseFloat(proPrivateInput) || 4.99);
    const pComp = Math.max(1, parseFloat(proCompanyInput) || 19.99);
    updatePlatformSettings({
      commissionPercent: comm,
      proPrivateMonthlyPrice: pPriv,
      proCompanyMonthlyPrice: pComp,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <ShieldCheck className="h-6 w-6 text-slate-900" />
            Pannello Admin — Rebook Market
          </h1>
          <p className="text-sm text-slate-500">
            Controllo commissione vendite (`platform_settings`), verifica aziende, abbonamenti e
            moderazione annunci.
          </p>
        </div>
      </div>

      {/* Revenue KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            Commissione Attiva
            <Percent className="h-4 w-4 text-brand-500" />
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {platformSettings.commissionPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Applicata automaticamente su ordini Stripe Connect
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            Guadagno Fee Piattaforma
            <Wallet className="h-4 w-4 text-emerald-600" />
          </p>
          <p className="mt-2 text-3xl font-black text-emerald-600">
            €{totalCommissionEarned.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Su €{totalGross.toFixed(2)} di volume transato ({orders.length} ordini)
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="flex items-center justify-between text-xs font-bold uppercase text-slate-500">
            Utenti PRO Attivi
            <Sparkles className="h-4 w-4 text-amber-500" />
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900">
            {users.filter((u) => u.subscriptionPlan !== 'free').length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Su {users.length} account registrati
          </p>
        </div>
      </div>

      {/* Commission & Subscription Pricing Config */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-base font-extrabold text-slate-900">
          Parametri Economici Piattaforma (`platform_settings/global`)
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Percentuale Commissione (%)
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="30"
              value={commissionInput}
              onChange={(e) => setCommissionInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Piano Pro Privato (€/mese)
            </label>
            <input
              type="number"
              step="0.01"
              value={proPrivateInput}
              onChange={(e) => setProPrivateInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Piano Pro Azienda (€/mese)
            </label>
            <input
              type="number"
              step="0.01"
              value={proCompanyInput}
              onChange={(e) => setProCompanyInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <CheckCircle2 className="h-4 w-4" />
              Aggiorna Parametri
            </button>
          </div>
        </div>
      </form>

      {/* Company Verification */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
          <Store className="h-5 w-5 text-indigo-600" />
          Verifica Aziende &amp; Librerie (Badge "Azienda Verificata")
        </h2>
        <div className="space-y-2.5">
          {companies.map((c) => {
            if (c.role !== 'company') return null;
            return (
              <div
                key={c.uid}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3.5 text-xs"
              >
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    {c.companyName}
                    {c.verifiedCompany && (
                      <BadgeCheck className="h-4 w-4 text-indigo-600" />
                    )}
                  </p>
                  <p className="text-slate-500">
                    P.IVA: {c.vatNumber} • SDI: {c.sdiCode} • Referente: {c.referentName} •
                    Piano: {c.subscriptionPlan.toUpperCase()}
                  </p>
                </div>
                <button
                  onClick={() => toggleCompanyVerification(c.uid)}
                  className={`rounded-xl px-3 py-1.5 font-bold ${
                    c.verifiedCompany
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-900 text-white'
                  }`}
                >
                  {c.verifiedCompany ? 'Verificata (Revoca)' : 'Approva Verifica'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Listing Moderation */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-base font-extrabold text-slate-900">
          Moderazione Annunci ({listings.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">Libro / ISBN</th>
                <th className="py-2 pr-3">Venditore</th>
                <th className="py-2 pr-3">Prezzo</th>
                <th className="py-2 pr-3">Stato</th>
                <th className="py-2">Azioni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listings.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-bold text-slate-900">{l.title}</p>
                    <p className="font-mono text-[11px] text-slate-400">{l.isbn}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-700">{l.seller.displayName}</td>
                  <td className="py-2.5 pr-3 font-bold">€{l.price.toFixed(2)}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        l.status === 'active' || l.status === 'available'
                          ? 'bg-emerald-100 text-emerald-700'
                          : l.status === 'sold'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {l.status}
                    </span>
                  </td>
                  <td className="flex flex-wrap gap-1.5 py-2.5">
                    <button
                      onClick={() => toggleListingFeatured(l.id)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold ${
                        l.featured
                          ? 'bg-amber-400 text-slate-900'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {l.featured ? 'In Evidenza ✓' : 'Metti in Evidenza'}
                    </button>
                    {l.status !== 'suspended' ? (
                      <button
                        onClick={() => toggleListingStatus(l.id, 'suspended')}
                        className="rounded-lg bg-red-50 px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100"
                      >
                        Sospendi
                      </button>
                    ) : (
                      <button
                        onClick={() => toggleListingStatus(l.id, 'available')}
                        className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700"
                      >
                        Riattiva
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
