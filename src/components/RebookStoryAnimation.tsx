import React, { useEffect, useState } from 'react';
import { BadgeCheck, BookOpen, ShieldCheck } from 'lucide-react';

export interface RebookStoryAnimationProps {
  /** Durata compatta per APK (~2.8s) o leggermente più distesa sul web (~3.2s) */
  isNative?: boolean;
  /** Chiamato alla chiusura automatica o quando l'utente clicca "Salta" */
  onComplete: () => void;
}

const ACTS = [
  { label: 'Imballiamo il tuo libro' },
  { label: 'In viaggio con Piego di Libri' },
  { label: 'Arrivato a destinazione' },
  { label: 'Benvenuto su Rebook Market' },
];

export const RebookStoryAnimation: React.FC<RebookStoryAnimationProps> = ({
  isNative = false,
  onComplete,
}) => {
  const durationMs = isNative ? 2800 : 3200;
  const [actIndex, setActIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setActIndex(3);
      const tReduced = window.setTimeout(() => setExiting(true), 600);
      const tDone = window.setTimeout(() => onComplete(), 900);
      return () => {
        window.clearTimeout(tReduced);
        window.clearTimeout(tDone);
      };
    }

    const t1 = window.setTimeout(() => setActIndex(1), durationMs * 0.27);
    const t2 = window.setTimeout(() => setActIndex(2), durationMs * 0.58);
    const t3 = window.setTimeout(() => setActIndex(3), durationMs * 0.77);
    const tExit = window.setTimeout(() => setExiting(true), durationMs + 120);
    const tDone = window.setTimeout(() => onComplete(), durationMs + 520);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [durationMs, onComplete]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(() => onComplete(), 220);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Introduzione animata Rebook Market"
      style={{ ['--rbi-dur' as string]: `${durationMs}ms` }}
      className={`no-print fixed inset-0 z-[100] flex flex-col justify-between bg-[#FAF8F5] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-stone-900 transition-all duration-500 dark:bg-[#0B0B0D] dark:text-stone-100 ${
        exiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Top Bar: Wordmark + Discreet Skip Button */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-white dark:bg-[#ff4f38]">
            <BookOpen className="h-4 w-4" />
          </div>
          <span className="font-serif text-xl tracking-tight text-stone-900 dark:text-white">
            Rebook<span className="italic text-[#ff4f38]">Market</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="btn-tactile rounded-full border border-stone-300/90 bg-white/90 px-4 py-1.5 text-xs font-semibold text-stone-700 backdrop-blur transition hover:border-stone-900 hover:text-stone-900 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-stone-200 dark:hover:border-stone-400"
        >
          Salta
        </button>
      </div>

      {/* Center Stage: Crafted 3/4 Vector Scenes (Acts 1-3) + Crisp HTML Book Spread UI (Act 4) */}
      <div className="relative mx-auto flex w-full max-w-2xl flex-1 items-center justify-center">
        {/* Vector Stage for Acts 1, 2, 3 */}
        <svg
          viewBox="0 0 560 300"
          aria-hidden="true"
          className="rbi-svg-stage h-auto w-full overflow-visible"
        >
          <defs>
            {/* Kraft Cardboard Dimensional Gradients */}
            <linearGradient id="kraftFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6D5BE" />
              <stop offset="100%" stopColor="#D3BC9E" />
            </linearGradient>
            <linearGradient id="kraftSide" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C9AE8B" />
              <stop offset="100%" stopColor="#B0936E" />
            </linearGradient>
            <linearGradient id="kraftInner" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6D573E" />
              <stop offset="100%" stopColor="#9A7E5B" />
            </linearGradient>
            <linearGradient id="kraftFlap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EFE3D1" />
              <stop offset="100%" stopColor="#DFCBB0" />
            </linearGradient>

            {/* Hardcover Book Gradient */}
            <linearGradient id="bookCover" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF604A" />
              <stop offset="100%" stopColor="#E03B24" />
            </linearGradient>
            <linearGradient id="bookSpine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B82C19" />
              <stop offset="100%" stopColor="#E03B24" />
            </linearGradient>

            {/* Studio Ground Shadow */}
            <radialGradient id="studioShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1C1917" stopOpacity="0.18" />
              <stop offset="70%" stopColor="#1C1917" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#1C1917" stopOpacity="0" />
            </radialGradient>

            {/* Modern Van Body Gradient */}
            <linearGradient id="vanBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#292524" />
              <stop offset="100%" stopColor="#141210" />
            </linearGradient>
            <linearGradient id="vanGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#57534E" />
              <stop offset="45%" stopColor="#292524" />
              <stop offset="100%" stopColor="#1C1917" />
            </linearGradient>
          </defs>

          {/* Editorial Ground Route Track */}
          <g className="rbi-track">
            <line
              x1="72"
              y1="232"
              x2="488"
              y2="232"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="72"
              y1="232"
              x2="488"
              y2="232"
              className="rbi-route-line"
              stroke="#ff4f38"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="72" cy="232" r="4.5" fill="#1C1917" />
            <circle cx="488" cy="232" r="4.5" fill="#ff4f38" />
          </g>

          {/* ====== ACT 1: Hardcover Book descends into 3/4 Kraft Box & closes ====== */}
          <g className="rbi-act1">
            {/* Soft Studio Shadow */}
            <ellipse cx="280" cy="232" rx="92" ry="13" fill="url(#studioShadow)" />

            {/* Box Back Wall + Dark Interior Cavity */}
            <polygon points="214,142 320,126 364,146 258,164" fill="url(#kraftInner)" />

            {/* Hardcover Book sliding straight into the cavity */}
            <g className="rbi-book-drop">
              {/* Soft inner shadow behind book */}
              <rect x="242" y="54" width="76" height="96" rx="5" fill="rgba(0,0,0,0.08)" transform="translate(4,6)" />
              {/* Cream paper block right edge */}
              <path d="M312 58 L322 64 L322 148 L312 142 Z" fill="#F4EFE6" stroke="#D6CCC2" strokeWidth="0.8" />
              <line x1="316" y1="66" x2="316" y2="142" stroke="#D6CCC2" strokeWidth="0.7" />
              <line x1="319" y1="67" x2="319" y2="144" stroke="#D6CCC2" strokeWidth="0.7" />
              {/* Spine */}
              <rect x="242" y="54" width="12" height="96" rx="3" fill="url(#bookSpine)" />
              {/* Front Cover */}
              <rect x="250" y="54" width="66" height="96" rx="4" fill="url(#bookCover)" />
              {/* Editorial debossed frame & emblem */}
              <rect
                x="258"
                y="64"
                width="50"
                height="76"
                rx="2.5"
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1.2"
              />
              <rect x="266" y="80" width="34" height="3" rx="1.5" fill="rgba(255,255,255,0.9)" />
              <rect x="271" y="88" width="24" height="2" rx="1" fill="rgba(255,255,255,0.65)" />
              <circle cx="283" cy="116" r="10" fill="rgba(255,255,255,0.18)" />
              <path
                d="M279 116 L283 112 L287 116 M283 112 L283 120"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>

            {/* Box Front Face (3/4 Perspective) */}
            <polygon points="214,142 296,160 296,228 214,208" fill="url(#kraftFront)" stroke="#1C1917" strokeWidth="1.5" strokeLinejoin="round" />
            {/* Box Side Face (Shaded Right Plane) */}
            <polygon points="296,160 364,146 364,212 296,228" fill="url(#kraftSide)" stroke="#1C1917" strokeWidth="1.5" strokeLinejoin="round" />

            {/* Crisp Printed Brand Badge on Front Face */}
            <g transform="translate(226, 174) skewY(12)">
              <rect x="0" y="0" width="16" height="16" rx="3.5" fill="#1C1917" />
              <path
                d="M4.5 9.5 L8 6 L11.5 9.5 M8 6 L8 12"
                stroke="#FAF8F5"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <text
                x="21"
                y="11"
                fontSize="8.5"
                fontWeight="800"
                fill="#1C1917"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                letterSpacing="0.5"
              >
                REBOOK
              </text>
            </g>

            {/* Folding Top Flaps (smoothly close over cavity) */}
            <g className="rbi-flap-a">
              <polygon
                points="214,142 296,160 318,136 238,118"
                fill="url(#kraftFlap)"
                stroke="#1C1917"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
            <g className="rbi-flap-b">
              <polygon
                points="296,160 364,146 340,122 274,136"
                fill="#DFCBB0"
                stroke="#1C1917"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>

            {/* Crisp Orange Tape Seal */}
            <g className="rbi-seal">
              <polygon
                points="250,150 264,153 332,139 318,136"
                fill="#ff4f38"
              />
              <polygon
                points="250,150 264,153 264,173 250,170"
                fill="#E03B24"
              />
            </g>
          </g>

          {/* ====== ACT 2: Sleek Modern Electric Delivery Van ====== */}
          <g className="rbi-act2">
            {/* Moving ground shadow */}
            <ellipse cx="145" cy="232" rx="88" ry="10" fill="url(#studioShadow)" />

            {/* Subtle editorial speed dashes */}
            <line x1="22" y1="184" x2="52" y2="184" stroke="#ff4f38" strokeWidth="2.5" strokeLinecap="round" className="rbi-speed-1" />
            <line x1="10" y1="196" x2="46" y2="196" stroke="#1C1917" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" className="rbi-speed-2" />

            {/* Van Chassis + Smooth Aerodynamic Cab */}
            <path
              d="M66 150 C66 142, 72 136, 80 136 L176 136 C183 136, 189 140, 193 146 L216 172 C222 178, 224 185, 224 193 L224 212 C224 217, 220 220, 215 220 L74 220 C69 220, 66 216, 66 211 Z"
              fill="url(#vanBody)"
            />
            {/* Crisp Cargo Door Panel Seam */}
            <line x1="164" y1="138" x2="164" y2="218" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />

            {/* Panoramic Windshield with subtle diagonal reflection */}
            <path
              d="M172 146 L186 146 C190 146, 193 148, 196 152 L210 170 L172 170 Z"
              fill="url(#vanGlass)"
            />
            <polygon points="178,146 184,146 178,170 173,170" fill="rgba(255,255,255,0.16)" />

            {/* Brand Beltline + Cargo Wordmark */}
            <rect x="66" y="196" width="158" height="4.5" fill="#ff4f38" />
            <text
              x="82"
              y="174"
              fontSize="13"
              fontWeight="800"
              fill="#FAF8F5"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              letterSpacing="1.6"
            >
              REBOOK
            </text>
            <text
              x="82"
              y="186"
              fontSize="7"
              fontWeight="600"
              fill="rgba(250,248,245,0.58)"
              fontFamily="'JetBrains Mono', monospace"
              letterSpacing="1.1"
            >
              PIEGO DI LIBRI
            </text>

            {/* Headlight Accent */}
            <rect x="218" y="186" width="6" height="5" rx="2" fill="#FEF3C7" />

            {/* Recessed Wheel Arches */}
            <circle cx="104" cy="218" r="19" fill="#0B0B0D" />
            <circle cx="192" cy="218" r="19" fill="#0B0B0D" />

            {/* Back Wheel */}
            <g className="rbi-wheel-l">
              <circle cx="104" cy="218" r="14.5" fill="#292524" stroke="#FAF8F5" strokeWidth="2.5" />
              <circle cx="104" cy="218" r="5" fill="#ff4f38" />
              <line x1="104" y1="205" x2="104" y2="231" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              <line x1="91" y1="218" x2="117" y2="218" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            </g>

            {/* Front Wheel */}
            <g className="rbi-wheel-r">
              <circle cx="192" cy="218" r="14.5" fill="#292524" stroke="#FAF8F5" strokeWidth="2.5" />
              <circle cx="192" cy="218" r="5" fill="#ff4f38" />
              <line x1="192" y1="205" x2="192" y2="231" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              <line x1="179" y1="218" x2="205" y2="218" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
            </g>
          </g>

          {/* ====== ACT 3: Box arrives at destination, opens & book lifts out ====== */}
          <g className="rbi-act3">
            <ellipse cx="280" cy="232" rx="92" ry="13" fill="url(#studioShadow)" />

            {/* Cavity */}
            <polygon points="214,142 320,126 364,146 258,164" fill="url(#kraftInner)" />

            {/* Hardcover Book rising upward smoothly */}
            <g className="rbi-book-rise">
              <path d="M312 58 L322 64 L322 148 L312 142 Z" fill="#F4EFE6" stroke="#D6CCC2" strokeWidth="0.8" />
              <rect x="242" y="54" width="12" height="96" rx="3" fill="url(#bookSpine)" />
              <rect x="250" y="54" width="66" height="96" rx="4" fill="url(#bookCover)" />
              <rect
                x="258"
                y="64"
                width="50"
                height="76"
                rx="2.5"
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="1.2"
              />
              <rect x="266" y="80" width="34" height="3" rx="1.5" fill="rgba(255,255,255,0.9)" />
              <rect x="271" y="88" width="24" height="2" rx="1" fill="rgba(255,255,255,0.65)" />
            </g>

            {/* Box Front & Side */}
            <polygon points="214,142 296,160 296,228 214,208" fill="url(#kraftFront)" stroke="#1C1917" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="296,160 364,146 364,212 296,228" fill="url(#kraftSide)" stroke="#1C1917" strokeWidth="1.5" strokeLinejoin="round" />

            <g transform="translate(226, 174) skewY(12)">
              <rect x="0" y="0" width="16" height="16" rx="3.5" fill="#1C1917" />
              <path
                d="M4.5 9.5 L8 6 L11.5 9.5 M8 6 L8 12"
                stroke="#FAF8F5"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <text
                x="21"
                y="11"
                fontSize="8.5"
                fontWeight="800"
                fill="#1C1917"
                fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
                letterSpacing="0.5"
              >
                REBOOK
              </text>
            </g>

            {/* Opening Flaps */}
            <g className="rbi-act3-flap-l">
              <polygon points="214,142 296,160 274,116 196,104" fill="url(#kraftFlap)" stroke="#1C1917" strokeWidth="1.4" strokeLinejoin="round" />
            </g>
            <g className="rbi-act3-flap-r">
              <polygon points="296,160 364,146 382,106 314,116" fill="#DFCBB0" stroke="#1C1917" strokeWidth="1.4" strokeLinejoin="round" />
            </g>
          </g>
        </svg>

        {/* ====== ACT 4: Crisp High-DPI Open Book Spread revealing the REAL App UI ====== */}
        <div className="rbi-act4-card absolute inset-x-0 mx-auto w-full max-w-xl px-1">
          <div className="overflow-hidden rounded-2xl border border-stone-300/90 bg-white shadow-[0_24px_60px_-20px_rgba(28,25,23,0.28)] dark:border-zinc-700 dark:bg-zinc-900">
            <div className="grid grid-cols-1 sm:grid-cols-2">
              {/* Left Book Page */}
              <div className="border-b border-stone-200/80 bg-[#FAF8F5] p-4 dark:border-zinc-800 dark:bg-zinc-900/90 sm:border-b-0 sm:border-r">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-stone-900 text-white dark:bg-[#ff4f38]">
                      <BookOpen className="h-3 w-3" />
                    </span>
                    <span className="font-serif text-base text-stone-900 dark:text-white">
                      Rebook<span className="italic text-[#ff4f38]">Market</span>
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                    -50%
                  </span>
                </div>

                <div className="mt-3 flex gap-1.5">
                  <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-[10px] font-bold text-white dark:bg-[#ff4f38]">
                    Tutti
                  </span>
                  <span className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-stone-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-stone-300">
                    Scolastica
                  </span>
                  <span className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-stone-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-stone-300">
                    Università
                  </span>
                </div>

                <div className="mt-3 rounded-xl border border-stone-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-800">
                  <div className="flex items-start gap-2.5">
                    <div className="h-14 w-10 shrink-0 rounded bg-stone-900 p-1.5">
                      <div className="h-1 w-full rounded bg-[#ff4f38]" />
                      <div className="mt-1.5 h-1 w-3/4 rounded bg-stone-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-base leading-tight text-stone-900 dark:text-white">
                        Analisi Matematica 1
                      </p>
                      <p className="text-[10px] text-stone-500 dark:text-stone-400">
                        Zanichelli · Ottimo stato
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-stone-900 dark:text-white">
                        €22,00{' '}
                        <span className="text-[10px] font-normal text-stone-400 line-through">
                          €44,00
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Book Page */}
              <div className="hidden flex-col justify-between bg-white p-4 dark:bg-zinc-950/60 sm:flex">
                <div className="flex items-center gap-2 rounded-xl border border-stone-200/80 bg-[#FAF8F5] px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 text-[11px] font-bold text-stone-900 dark:text-white">
                      Privati &amp; Librerie
                      <BadgeCheck className="h-3 w-3 text-indigo-600" />
                    </p>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400">
                      Piego di Libri · Scambio a mano
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 space-y-2">
                  <div className="flex items-center justify-between rounded-xl border border-stone-100 bg-[#FAF8F5] px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-stone-900 dark:text-white">
                        Matematica.blu 2.0
                      </p>
                      <p className="font-mono text-[10px] text-stone-400">ISBN verificato</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      €18,50
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-stone-100 bg-[#FAF8F5] px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-stone-900 dark:text-white">
                        Il nome della rosa
                      </p>
                      <p className="text-[10px] text-stone-400">Come nuovo · Bompiani</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-stone-900 dark:text-white">
                      €9,00
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Minimal Progress & Step Label */}
      <div className="mx-auto w-full max-w-sm text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
          {ACTS[actIndex].label}
        </p>
        <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-stone-200 dark:bg-zinc-800">
          <div className="rbi-progress-fill h-full bg-[#ff4f38]" />
        </div>
      </div>
    </div>
  );
};
