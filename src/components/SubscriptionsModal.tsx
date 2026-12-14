import React from 'react';
import { Check, Crown, Store, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SubscriptionsModal: React.FC = () => {
  const {
    currentUser,
    isSubModalOpen,
    setIsSubModalOpen,
    platformSettings,
    upgradeSubscription,
  } = useApp();

  if (!isSubModalOpen) return null;

  const activePlan = currentUser?.subscriptionPlan || 'free';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <button
          onClick={() => setIsSubModalOpen(false)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
            <Crown className="h-3.5 w-3.5 text-amber-600" />
            Abbonamenti Rebook Market
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
            Sblocca il Pricing Engine Pro e la Visibilità Prioritaria
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Accedi allo storico quotazioni ISBN, suggerimento dinamico stagionale e badge "In Evidenza".
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Base Free */}
          <div className="flex flex-col rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <User className="h-4 w-4" /> Base Gratuito
            </div>
            <p className="mt-3 text-3xl font-black text-slate-900">€0</p>
            <p className="text-xs text-slate-500">Per iniziare a vendere</p>
            <ul className="mt-4 flex-1 space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Pubblicazione annunci illimitati
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Prezzo consigliato base (-50%)
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Chat in tempo reale &amp; Escrow
              </li>
            </ul>
            <button
              disabled={activePlan === 'free'}
              onClick={() => upgradeSubscription('free')}
              className="mt-5 w-full rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700 disabled:bg-slate-100"
            >
              {activePlan === 'free' ? 'Piano Attuale' : 'Seleziona Base'}
            </button>
          </div>

          {/* Pro Privato */}
          <div className="flex flex-col rounded-2xl border-2 border-amber-400 bg-amber-50/40 p-5 shadow-md">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-amber-900">
                <Crown className="h-4 w-4 text-amber-600" /> Pro Privato
              </span>
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-900">
                POPOLARE
              </span>
            </div>
            <p className="mt-3 text-3xl font-black text-slate-900">
              €{platformSettings.proPrivateMonthlyPrice.toFixed(2)}
              <span className="text-xs font-medium text-slate-500">/mese</span>
            </p>
            <p className="text-xs text-slate-500">Ideale per studenti universitari</p>
            <ul className="mt-4 flex-1 space-y-2 text-xs text-slate-700">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Storico quotazioni ISBN 6 mesi
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Suggerimento prezzo dinamico
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> 3 annunci "In Evidenza" al mese
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Analytics avanzate visite/salvataggi
              </li>
            </ul>
            <button
              disabled={activePlan === 'pro_private'}
              onClick={() => upgradeSubscription('pro_private')}
              className="mt-5 w-full rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold text-slate-900 hover:bg-amber-300 disabled:opacity-60"
            >
              {activePlan === 'pro_private' ? 'Piano Attuale ✓' : 'Attiva Pro Privato'}
            </button>
          </div>

          {/* Pro Azienda */}
          <div className="flex flex-col rounded-2xl border-2 border-indigo-600 bg-indigo-50/30 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-indigo-900">
              <Store className="h-4 w-4 text-indigo-600" /> Azienda / Libreria Pro
            </div>
            <p className="mt-3 text-3xl font-black text-slate-900">
              €{platformSettings.proCompanyMonthlyPrice.toFixed(2)}
              <span className="text-xs font-medium text-slate-500">/mese</span>
            </p>
            <p className="text-xs text-slate-500">Per librerie e cartolibrerie</p>
            <ul className="mt-4 flex-1 space-y-2 text-xs text-slate-700">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Tutto il Pricing Engine Pro
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Posizionamento prioritario illimitato
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Badge "Azienda Verificata" + vetrina
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600" /> Spazi sponsorizzati nel feed
              </li>
            </ul>
            <button
              disabled={activePlan === 'pro_company'}
              onClick={() => upgradeSubscription('pro_company')}
              className="mt-5 w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {activePlan === 'pro_company' ? 'Piano Attuale ✓' : 'Attiva Libreria Pro'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
