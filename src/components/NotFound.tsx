import React from 'react';

interface NotFoundProps {
  onGoHome: () => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onGoHome }) => {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-pop-in rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 text-5xl" aria-hidden="true">
          📚
        </div>
        <span className="mb-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold tracking-wide text-amber-700">
          ERRORE 404
        </span>
        <h1 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white">
          Ops, questo capitolo non esiste!
        </h1>
        <p className="mb-7 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          La pagina o il libro che stai cercando potrebbe essere stato già venduto,
          spostato oppure l&apos;indirizzo non è corretto.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="btn-tactile w-full rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Torna ai libri su Rebook Market
        </button>
      </div>
    </div>
  );
};
