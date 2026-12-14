import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck } from 'lucide-react';
import {
  COOKIE_CONSENT_KEY,
  initConsentGatedAnalytics,
} from '../config/firebase';
import { useApp } from '../context/AppContext';

interface CookieBannerProps {
  forceOpen?: boolean;
  onCloseForce?: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({
  forceOpen = false,
  onCloseForce,
}) => {
  const { setActivePage, showToast } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!stored || forceOpen) {
      setVisible(true);
    }
  }, [forceOpen]);

  if (!visible) return null;

  const handleChoice = (choice: 'accepted' | 'essential') => {
    localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    if (choice === 'accepted') {
      initConsentGatedAnalytics();
      showToast('Preferenze cookie salvate (inclusi cookie analitici).');
    } else {
      showToast('Solo cookie tecnici essenziali attivi.');
    }
    setVisible(false);
    onCloseForce?.();
  };

  return (
    <div
      role="dialog"
      aria-label="Gestione consenso cookie"
      className="no-print fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl animate-fade-slide-up rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400">
            <Cookie className="h-5 w-5" />
          </div>
          <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Rispettiamo la tua privacy (GDPR)
            </p>
            <p className="mt-1">
              Usiamo cookie tecnici essenziali per autenticazione e sicurezza, e (solo con il tuo
              consenso) cookie analitici anonimizzati per migliorare Rebook Market.{' '}
              <button
                type="button"
                onClick={() => setActivePage('legal')}
                className="font-semibold text-brand-600 underline hover:text-brand-700 dark:text-brand-400"
              >
                Leggi la Cookie Policy
              </button>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="btn-tactile min-h-[40px] rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Solo essenziali
          </button>
          <button
            type="button"
            onClick={() => handleChoice('accepted')}
            className="btn-tactile min-h-[40px] rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-600"
          >
            Accetta tutti
          </button>
        </div>
      </div>
    </div>
  );
};
