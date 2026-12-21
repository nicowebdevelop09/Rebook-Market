import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';

export interface RebookStoryAnimationProps {
  /** 'splash' = apertura APK Capacitor (~2.3s, safe-area, tasto Salta); 'hero' = header sito web (~3.0s, compatto e non bloccante) */
  variant: 'splash' | 'hero';
  /** Chiamato alla fine dell'animazione o al clic su "Salta" (solo per 'splash') */
  onComplete?: () => void;
}

const STEP_LABELS = [
  '1 · Imballaggio del libro',
  '2 · Viaggio con Piego di Libri',
  '3 · Arrivo e apertura',
  '4 · Ecco Rebook Market',
];

export const RebookStoryAnimation: React.FC<RebookStoryAnimationProps> = ({
  variant,
  onComplete,
}) => {
  const isSplash = variant === 'splash';
  const durationMs = isSplash ? 2300 : 3000;

  const [replayKey, setReplayKey] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [finished, setFinished] = useState(false);

  // Sincronizzazione discreta degli indicatori dei 4 momenti
  useEffect(() => {
    setFinished(false);
    setActiveStep(0);

    const t1 = window.setTimeout(() => setActiveStep(1), durationMs * 0.25);
    const t2 = window.setTimeout(() => setActiveStep(2), durationMs * 0.56);
    const t3 = window.setTimeout(() => setActiveStep(3), durationMs * 0.77);
    const tEnd = window.setTimeout(() => setFinished(true), durationMs);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tEnd);
    };
  }, [durationMs, replayKey]);

  // Chiusura automatica e sicura per la variante APK splash (non blocca mai l'app)
  useEffect(() => {
    if (!isSplash || !onComplete) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const exitDelay = prefersReduced ? 450 : durationMs;
    const exitTimer = window.setTimeout(() => setExiting(true), exitDelay);
    const doneTimer = window.setTimeout(() => onComplete(), exitDelay + 280);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isSplash, durationMs, onComplete]);

  const handleSkip = () => {
    if (!onComplete) return;
    setExiting(true);
    window.setTimeout(() => onComplete(), 180);
  };

  const handleReplay = () => {
    setReplayKey((k) => k + 1);
  };

  const stageSvg = (
    <svg
      key={replayKey}
      viewBox="0 0 420 240"
      role="img"
      aria-label="Animazione Rebook Market: un libro viene imballato, spedito con furgone, estratto e aperto nell'app"
      className={`rbs-stage h-auto w-full ${
        isSplash ? 'rbs-duration-splash' : 'rbs-duration-hero'
      }`}
    >
      {/* Linea di percorso pulita */}
      <line
        x1="44"
        y1="194"
        x2="376"
        y2="194"
        className="rbs-route-base stroke-stone-300 dark:stroke-zinc-700"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 6"
      />
      <line
        x1="44"
        y1="194"
        x2="376"
        y2="194"
        className="rbs-route-progress stroke-[#ff4f38]"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle
        cx="44"
        cy="194"
        r="4"
        className="fill-stone-900 dark:fill-stone-100"
      />
      <circle
        cx="376"
        cy="194"
        r="4"
        className="fill-[#ff4f38]"
      />

      {/* ATTO 1: Persona essenziale che ripone il libro nella scatola */}
      <g className="rbs-act1-person">
        {/* Testa */}
        <circle
          cx="74"
          cy="112"
          r="10"
          className="fill-stone-900 dark:fill-stone-100"
        />
        {/* Busto */}
        <path
          d="M60 156 C60 134, 88 134, 88 156 L86 192 L62 192 Z"
          className="fill-stone-800 dark:fill-stone-200"
        />
        {/* Braccio che ripone il libro */}
        <path
          d="M82 138 L108 132"
          className="rbs-act1-arm stroke-stone-900 dark:stroke-stone-100"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Libro dell'atto 1 che scende nella scatola */}
      <g className="rbs-act1-book">
        <rect
          x="102"
          y="100"
          width="32"
          height="42"
          rx="3"
          fill="#ff4f38"
        />
        <rect
          x="106"
          y="104"
          width="24"
          height="34"
          rx="1.5"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.2"
        />
        <rect x="131" y="102" width="3" height="38" fill="#FAF8F5" />
      </g>

      {/* Scatola Rebook Market (Atto 1: chiusura -> carica sul furgone) */}
      <g className="rbs-act1-box">
        {/* Corpo scatola */}
        <rect
          x="98"
          y="144"
          width="66"
          height="48"
          rx="4"
          fill="#E7DDD0"
          stroke="#1C1917"
          strokeWidth="1.8"
        />
        {/* Alette superiori che si chiudono */}
        <path
          d="M98 144 L116 126 L131 144 Z"
          fill="#D7C7B2"
          stroke="#1C1917"
          strokeWidth="1.5"
          className="rbs-flap-left"
        />
        <path
          d="M164 144 L146 126 L131 144 Z"
          fill="#DECFAF"
          stroke="#1C1917"
          strokeWidth="1.5"
          className="rbs-flap-right"
        />
        {/* Nastro / Sigillo arancione */}
        <rect
          x="126"
          y="142"
          width="10"
          height="20"
          rx="1"
          fill="#ff4f38"
          className="rbs-tape"
        />
        {/* Mini logo Rebook Market sulla scatola */}
        <circle cx="111" cy="171" r="6" fill="#1C1917" />
        <path
          d="M108.5 171 L111 168.5 L113.5 171 M111 168.5 L111 173.5"
          stroke="#FAF8F5"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <text
          x="121"
          y="174"
          fontSize="7.5"
          fontWeight="700"
          fill="#1C1917"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          letterSpacing="0.3"
        >
          REBOOK
        </text>
      </g>

      {/* ATTO 2: Furgone essenziale che percorre la linea */}
      <g className="rbs-act2-van">
        {/* Scatola sul pianale */}
        <rect
          x="74"
          y="138"
          width="52"
          height="36"
          rx="3"
          fill="#E7DDD0"
          stroke="#1C1917"
          strokeWidth="1.6"
        />
        <rect x="97" y="138" width="6" height="14" fill="#ff4f38" />
        <text
          x="83"
          y="163"
          fontSize="6.5"
          fontWeight="700"
          fill="#1C1917"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        >
          REBOOK
        </text>

        {/* Cassone + Cabina */}
        <path
          d="M66 174 L132 174 L132 132 L152 132 C158 132, 162 136, 165 144 L172 158 C174 162, 174 174, 174 174 L174 182 L66 182 Z"
          className="fill-stone-900 dark:fill-stone-100"
        />
        {/* Finestrino cabina */}
        <path
          d="M138 140 L151 140 C155 140, 158 143, 160 148 L163 155 L138 155 Z"
          className="fill-[#FAF8F5] dark:fill-zinc-900"
        />
        {/* Banda accento */}
        <rect x="66" y="172" width="108" height="4" fill="#ff4f38" />

        {/* Ruote */}
        <g className="rbs-wheel-back">
          <circle cx="92" cy="184" r="9.5" fill="#1C1917" stroke="#FAF8F5" strokeWidth="2.5" />
          <circle cx="92" cy="184" r="2.5" fill="#ff4f38" />
        </g>
        <g className="rbs-wheel-front">
          <circle cx="152" cy="184" r="9.5" fill="#1C1917" stroke="#FAF8F5" strokeWidth="2.5" />
          <circle cx="152" cy="184" r="2.5" fill="#ff4f38" />
        </g>
      </g>

      {/* ATTO 3: Scatola arrivata a destinazione che si apre */}
      <g className="rbs-act3-box">
        <rect
          x="177"
          y="144"
          width="66"
          height="48"
          rx="4"
          fill="#E7DDD0"
          stroke="#1C1917"
          strokeWidth="1.8"
        />
        <path
          d="M177 144 L162 126 L195 144 Z"
          fill="#D7C7B2"
          stroke="#1C1917"
          strokeWidth="1.5"
          className="rbs-act3-flap-l"
        />
        <path
          d="M243 144 L258 126 L225 144 Z"
          fill="#DECFAF"
          stroke="#1C1917"
          strokeWidth="1.5"
          className="rbs-act3-flap-r"
        />
        <text
          x="192"
          y="174"
          fontSize="7.5"
          fontWeight="700"
          fill="#1C1917"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          letterSpacing="0.3"
        >
          REBOOK
        </text>
      </g>

      {/* Libro estratto al centro (Atto 3 -> transizione Atto 4) */}
      <g className="rbs-act3-book">
        <rect x="190" y="90" width="40" height="54" rx="3.5" fill="#ff4f38" />
        <rect
          x="195"
          y="96"
          width="30"
          height="42"
          rx="1.5"
          fill="none"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1.3"
        />
        <rect x="226" y="93" width="3.5" height="48" fill="#FAF8F5" />
      </g>

      {/* ATTO 4: Il libro si apre e rivela l'interfaccia Rebook Market */}
      <g className="rbs-act4-reveal">
        {/* Copertina posteriore / rilegatura */}
        <rect
          x="92"
          y="28"
          width="236"
          height="154"
          rx="12"
          fill="#1C1917"
        />
        {/* Pagina sinistra */}
        <path
          d="M100 34 H208 V174 H100 C97 174, 96 172, 96 170 V38 C96 36, 97 34, 100 34 Z"
          fill="#FAF8F5"
          className="rbs-page-left"
        />
        {/* Pagina destra */}
        <path
          d="M212 34 H320 C323 34, 324 36, 324 38 V170 C324 172, 323 174, 320 174 H212 V34 Z"
          fill="#FFFFFF"
          className="rbs-page-right"
        />
        {/* Piega centrale */}
        <line x1="210" y1="34" x2="210" y2="174" stroke="#E7E0D5" strokeWidth="1.5" />

        {/* UI Rebook Market che si dispiega sulle pagine */}
        <g className="rbs-ui-content">
          {/* Barra header app */}
          <rect x="108" y="44" width="12" height="12" rx="3" fill="#ff4f38" />
          <text
            x="125"
            y="53.5"
            fontSize="9"
            fontWeight="800"
            fill="#1C1917"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Rebook
            <tspan fill="#ff4f38">Market</tspan>
          </text>

          {/* Filtri rapidi */}
          <rect x="108" y="64" width="30" height="13" rx="6.5" fill="#1C1917" />
          <text
            x="123"
            y="73"
            textAnchor="middle"
            fontSize="6"
            fontWeight="700"
            fill="#FFFFFF"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Tutti
          </text>
          <rect x="142" y="64" width="44" height="13" rx="6.5" fill="#F3EFE8" stroke="#E7E0D5" strokeWidth="0.8" />
          <text
            x="164"
            y="73"
            textAnchor="middle"
            fontSize="6"
            fontWeight="600"
            fill="#44403C"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Scolastica
          </text>

          {/* Card Annuncio 1 (pagina sinistra) */}
          <rect
            x="108"
            y="84"
            width="92"
            height="78"
            rx="7"
            fill="#FFFFFF"
            stroke="#E7E0D5"
            strokeWidth="1"
          />
          <rect x="114" y="90" width="28" height="38" rx="3" fill="#1C1917" />
          <rect x="117" y="95" width="22" height="3" rx="1" fill="#ff4f38" />
          <text
            x="147"
            y="102"
            fontSize="7"
            fontWeight="700"
            fill="#1C1917"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Analisi 1
          </text>
          <text
            x="147"
            y="112"
            fontSize="5.8"
            fill="#78716C"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Usato · Ottimo
          </text>
          <text
            x="147"
            y="126"
            fontSize="9"
            fontWeight="800"
            fill="#1C1917"
            fontFamily="'JetBrains Mono', monospace"
          >
            €22,00
          </text>
          <rect x="114" y="138" width="80" height="17" rx="4.5" fill="#ff4f38" />
          <text
            x="154"
            y="149"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="700"
            fill="#FFFFFF"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            -50% · Vedi annuncio
          </text>

          {/* Lista Annunci + Badge (pagina destra) */}
          <rect x="220" y="44" width="92" height="24" rx="6" fill="#FAF8F5" stroke="#E7E0D5" strokeWidth="1" />
          <circle cx="231" cy="56" r="5" fill="#16A34A" />
          <path
            d="M228.8 56 L230.3 57.5 L233.3 54.5"
            stroke="#FFFFFF"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="241"
            y="54.5"
            fontSize="6.3"
            fontWeight="700"
            fill="#1C1917"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Privati &amp; Librerie
          </text>
          <text
            x="241"
            y="62.5"
            fontSize="5.4"
            fill="#78716C"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Escrow &amp; Piego di Libri
          </text>

          {/* Card Annuncio 2 */}
          <rect
            x="220"
            y="75"
            width="92"
            height="40"
            rx="6"
            fill="#FAF8F5"
            stroke="#E7E0D5"
            strokeWidth="1"
          />
          <rect x="226" y="81" width="20" height="28" rx="2.5" fill="#ff4f38" />
          <text
            x="252"
            y="91"
            fontSize="6.8"
            fontWeight="700"
            fill="#1C1917"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Matematica.blu
          </text>
          <text
            x="252"
            y="100"
            fontSize="5.5"
            fill="#78716C"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Zanichelli · ISBN OK
          </text>
          <text
            x="252"
            y="110"
            fontSize="7.5"
            fontWeight="800"
            fill="#16A34A"
            fontFamily="'JetBrains Mono', monospace"
          >
            €18,50
          </text>

          {/* Card Annuncio 3 */}
          <rect
            x="220"
            y="122"
            width="92"
            height="40"
            rx="6"
            fill="#FAF8F5"
            stroke="#E7E0D5"
            strokeWidth="1"
          />
          <rect x="226" y="128" width="20" height="28" rx="2.5" fill="#44403C" />
          <text
            x="252"
            y="138"
            fontSize="6.8"
            fontWeight="700"
            fill="#1C1917"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Il nome della rosa
          </text>
          <text
            x="252"
            y="147"
            fontSize="5.5"
            fill="#78716C"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          >
            Come nuovo · Bompiani
          </text>
          <text
            x="252"
            y="157"
            fontSize="7.5"
            fontWeight="800"
            fill="#1C1917"
            fontFamily="'JetBrains Mono', monospace"
          >
            €9,00
          </text>
        </g>
      </g>
    </svg>
  );

  if (isSplash) {
    return (
      <div
        role="dialog"
        aria-label="Apertura Rebook Market"
        className={`no-print fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#FAF8F5] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-stone-900 transition-opacity duration-300 dark:bg-[#0B0B0D] dark:text-stone-100 ${
          exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex w-full max-w-md items-center justify-between">
          <span className="font-serif text-xl tracking-tight text-stone-900 dark:text-white">
            Rebook<span className="italic text-[#ff4f38]">Market</span>
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="btn-tactile rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-bold text-stone-700 hover:border-stone-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-stone-200"
          >
            Salta
          </button>
        </div>

        <div className="w-full max-w-md">
          {stageSvg}
          <p className="mt-3 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            {STEP_LABELS[activeStep]}
          </p>
        </div>

        <div className="flex w-full max-w-xs gap-1.5">
          {STEP_LABELS.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                idx <= activeStep
                  ? 'bg-[#ff4f38]'
                  : 'bg-stone-200 dark:bg-zinc-800'
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-3xl border border-stone-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400">
          {STEP_LABELS[activeStep]}
        </span>
        <button
          type="button"
          onClick={handleReplay}
          aria-label="Rivedi animazione"
          className={`inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 text-[11px] font-semibold text-stone-600 transition hover:border-stone-400 hover:text-stone-900 dark:border-zinc-700 dark:text-stone-300 dark:hover:text-white ${
            finished ? 'opacity-100' : 'opacity-70'
          }`}
        >
          <RotateCcw className="h-3 w-3" />
          Rivedi
        </button>
      </div>

      {stageSvg}

      <div className="mt-3 flex gap-1.5">
        {STEP_LABELS.map((label, idx) => (
          <div
            key={label}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              idx <= activeStep
                ? 'bg-[#ff4f38]'
                : 'bg-stone-200 dark:bg-zinc-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
