import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  HelpCircle,
  LifeBuoy,
  Mail,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const FAQ_ITEMS = [
  {
    q: 'Come funziona l’autocompilazione tramite codice ISBN?',
    a: 'Inserendo il codice ISBN-10 o ISBN-13 (anche con trattini), Rebook Market interroga in automatico Google Books, Apple Books, Open Library e CrossRef per compilare titolo, autore, editore, anno, categoria e copertina.',
  },
  {
    q: 'Come viene calcolato il Prezzo Consigliato?',
    a: 'Per i libri usati applichiamo una riduzione base del 50% sul prezzo di listino del nuovo, modulata in base allo stato dichiarato e incrociata con la media reale degli annunci per lo stesso ISBN. Puoi sempre impostare un prezzo manuale libero.',
  },
  {
    q: 'Come sono protetti i pagamenti e le spedizioni?',
    a: 'Gli acquisti online utilizzano il sistema Escrow con spedizioni tracciate (Piego di Libri Raccomandato o Corriere Espresso). Per gli scambi a mano in presenza non ci sono commissioni.',
  },
  {
    q: 'Posso chiedere il rimborso se il libro non corrisponde alla descrizione?',
    a: 'Sì: i fondi in Escrow non vengono rilasciati finché non confermi la ricezione conforme, e per gli acquisti da Aziende Verificate vale inoltre il diritto di recesso entro 14 giorni (D.Lgs. 206/2005).',
  },
];

export const SupportFaqDrawer: React.FC = () => {
  const { setActivePage, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const supportEmail = 'supporto@rebookmarket.it';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(supportEmail);
      setCopiedEmail(true);
      showToast('Email supporto copiata negli appunti!');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast(supportEmail);
    }
  };

  return (
    <>
      {/* Floating Support Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Apri supporto e domande frequenti"
        className="no-print btn-tactile fixed bottom-5 left-5 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-lg hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <LifeBuoy className="h-4 w-4 text-brand-500" />
        <span className="hidden sm:inline">Aiuto &amp; FAQ</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Centro assistenza e domande frequenti"
          className="no-print fixed inset-0 z-50 flex items-end justify-start bg-slate-900/50 p-4 backdrop-blur-sm sm:items-center sm:justify-center"
        >
          <div className="w-full max-w-lg animate-pop-in rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <HelpCircle className="h-5 w-5 text-brand-500" />
                Centro Assistenza &amp; FAQ
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Chiudi assistenza"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Expandable FAQ Accordion */}
            <div className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
              {FAQ_ITEMS.map((item, idx) => {
                const isExpanded = expandedIdx === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/60"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                      className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-bold text-slate-900 dark:text-white"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isExpanded && (
                      <p className="border-t border-slate-200/70 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-slate-700 dark:text-slate-300">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Direct Support Actions */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-100 p-3.5 dark:bg-slate-800">
              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-white">
                  Hai bisogno di supporto diretto?
                </p>
                <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {supportEmail}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="btn-tactile inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copiata
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copia
                    </>
                  )}
                </button>
                <a
                  href={`mailto:${supportEmail}?subject=Supporto%20Rebook%20Market`}
                  className="btn-tactile inline-flex items-center gap-1 rounded-xl bg-brand-500 px-3 py-2 text-xs font-bold text-white hover:bg-brand-600"
                >
                  <Mail className="h-3.5 w-3.5" /> Scrivi
                </a>
              </div>
            </div>

            <div className="mt-3 text-right">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setActivePage('legal');
                }}
                className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
              >
                Consulta Privacy, Cookie Policy e Rimborsi →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
