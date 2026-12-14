import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Cookie,
  FileText,
  Lock,
  RefreshCcw,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LegalPrivacyPageProps {
  onOpenCookieSettings?: () => void;
}

export const LegalPrivacyPage: React.FC<LegalPrivacyPageProps> = ({
  onOpenCookieSettings,
}) => {
  const { setActivePage, platformSettings } = useApp();
  const [lastUpdated] = useState('07 Dicembre 2026');

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <button
        onClick={() => setActivePage('home')}
        className="no-print inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" /> Torna al marketplace
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
            <ShieldCheck className="h-6 w-6" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Compliance &amp; Normative Legali
            </span>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Ultimo aggiornamento: {lastUpdated}
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          Termini e Condizioni, Privacy (GDPR), Cookie Policy e Rimborsi
        </h1>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <Building2 className="h-4 w-4 text-indigo-600" />
              1. Titolare del Trattamento e Dati Societari
            </h2>
            <p className="mt-2">
              La piattaforma <strong>Rebook Market</strong> è gestita come marketplace digitale per
              la compravendita di libri nuovi e usati in Italia. Per richieste legali, esercizio
              dei diritti privacy o segnalazioni copyright scrivere a{' '}
              <a
                href="mailto:supporto@rebookmarket.it"
                className="font-semibold text-brand-600 underline"
              >
                supporto@rebookmarket.it
              </a>{' '}
              (DPO / Assistenza Legale).
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <Lock className="h-4 w-4 text-emerald-600" />
              2. Trattamento dei Dati Personali (Regolamento UE 2016/679 — GDPR)
            </h2>
            <p className="mt-2">
              Applichiamo il principio di <strong>minimizzazione dei dati</strong>: raccogliamo
              solo i dati strettamente necessari alla creazione dell’account, alla prevenzione
              frodi e all’emissione di documenti fiscali:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Utenti Privati:</strong> Nome, Cognome, Data di nascita (verifica requisito
                minimo 16 anni), Codice Fiscale, Email, Telefono, Città/CAP.
              </li>
              <li>
                <strong>Aziende / Librerie:</strong> Ragione Sociale, Partita IVA, Codice Fiscale /
                SDI, Sede fisica, Referente, Email aziendale, Telefono.
              </li>
            </ul>
            <p className="mt-2">
              Le <strong>Firestore Security Rules</strong> impediscono a terzi di leggere i dati
              fiscali sensibili. Puoi esercitare in ogni momento i diritti di accesso, rettifica,
              portabilità e cancellazione (artt. 15–22 GDPR) scrivendo all’indirizzo di supporto.
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <Cookie className="h-4 w-4 text-amber-500" />
              3. Cookie Policy &amp; Tracciamento Analitico
            </h2>
            <p className="mt-2">
              Utilizziamo <strong>cookie tecnici essenziali</strong> (Firebase Authentication,
              stato sessione, preferenze tema/bozze locali) indispensabili al funzionamento
              dell’app. I cookie analitici (<strong>Firebase Analytics</strong> e parametri UTM)
              vengono attivati <strong>esclusivamente previo consenso esplicito</strong> tramite il
              banner cookie.
            </p>
            {onOpenCookieSettings && (
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="no-print mt-3 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Modifica preferenze cookie
              </button>
            )}
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <FileText className="h-4 w-4 text-brand-500" />
              4. Termini del Marketplace, Escrow &amp; Commissioni
            </h2>
            <p className="mt-2">
              Sugli acquisti completati online con spedizione (Piego di Libri Ordinario/Raccomandato
              o Corriere Espresso), i fondi restano protetti in modalità <strong>Escrow</strong>{' '}
              fino alla conferma di ricezione del libro. La piattaforma trattiene una commissione
              del <strong>{platformSettings.commissionPercent}%</strong> sul prezzo dell’articolo.
              Gli scambi a mano in presenza non prevedono commissioni. Le recensioni sono
              consentite esclusivamente ad acquirenti con ordine registrato.
            </p>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <RefreshCcw className="h-4 w-4 text-sky-600" />
              5. Politica di Rimborso, Resi e Diritto di Recesso
            </h2>
            <p className="mt-2">
              Se un volume acquistato online arriva danneggiato, non conforme alla qualità
              dichiarata o non viene spedito, l’acquirente può aprire una contestazione entro 48 ore
              dalla consegna per ottenere il <strong>rimborso integrale</strong> dall’Escrow. Per
              gli acquisti effettuati presso <strong>Aziende Verificate</strong> (librerie e
              rivenditori professionali) si applica inoltre il diritto di recesso entro{' '}
              <strong>14 giorni</strong> ai sensi del Codice del Consumo (D.Lgs. 206/2005).
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              6. Proprietà Intellettuale &amp; Copertine Libri
            </h2>
            <p className="mt-2">
              I venditori dichiarano di caricare fotografie originali dei volumi in proprio possesso
              e di non violare diritti d’autore di terzi. I metadati bibliografici e le copertine
              recuperate tramite Google Books, Open Library, Apple Books e CrossRef restano di
              proprietà dei rispettivi editori e vengono mostrati a solo scopo informativo di
              identificazione ISBN.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
