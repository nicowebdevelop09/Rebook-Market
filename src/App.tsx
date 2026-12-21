import React, { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { ArrowUp, CheckCircle2, WifiOff } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HomeLanding } from './components/HomeLanding';
import { HomePage } from './components/HomePage';
import { ListingDetail } from './components/ListingDetail';
import { CreateListing } from './components/CreateListing';
import { EditListingModal } from './components/EditListingModal';
import { SellerDashboard } from './components/SellerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { LegalPrivacyPage } from './components/LegalPrivacyPage';
import { AuthModal } from './components/AuthModal';
import { ChatDrawer } from './components/ChatDrawer';
import { SubscriptionsModal } from './components/SubscriptionsModal';
import { NotFound } from './components/NotFound';
import { CookieBanner } from './components/CookieBanner';
import { SupportFaqDrawer } from './components/SupportFaqDrawer';
import { RebookStoryAnimation } from './components/RebookStoryAnimation';

const SPLASH_SESSION_KEY = 'rebook_intro_seen_v2';

const MainShell: React.FC = () => {
  const { activePage, setActivePage, toastMessage } = useApp();
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [introReplayKey, setIntroReplayKey] = useState(0);

  const handleSplashComplete = () => {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  };

  const handleReplayIntro = () => {
    setIntroReplayKey((k) => k + 1);
    setShowSplash(true);
  };
  const [isNotFound, setIsNotFound] = useState<boolean>(() => {
    const path = window.location.pathname.replace(/\/+$/, '');
    return path !== '' && path !== '/index.html';
  });

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [forceCookieModal, setForceCookieModal] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0);
      setShowScrollTop(scrollTop > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleGoHome = () => {
    window.history.replaceState({}, '', '/');
    setIsNotFound(false);
    setActivePage('home');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {showSplash && (
        <RebookStoryAnimation
          key={introReplayKey}
          isNative={Capacitor.isNativePlatform()}
          onComplete={handleSplashComplete}
        />
      )}
      {/* Skip to content link (WCAG 2.1 Accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
      >
        Vai al contenuto principale
      </a>

      {/* Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="no-print fixed left-0 top-0 z-50 h-0.5 bg-brand-500 transition-[width] duration-150"
        style={{ width: `${scrollProgress}%` }}
      />

      <Navbar
        onOpenLegal={() => {
          if (isNotFound) handleGoHome();
          setActivePage('legal');
        }}
      />

      {/* Offline / Connectivity Loss Resilience Banner */}
      {!isOnline && (
        <div
          role="status"
          className="no-print flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950"
        >
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Sei offline: le bozze restano salvate localmente, ma ricerca e pubblicazione richiedono
            connessione Internet.
          </span>
        </div>
      )}

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {isNotFound ? (
          <NotFound onGoHome={handleGoHome} />
        ) : (
          <>
            {activePage === 'home' && <HomeLanding />}
            {activePage === 'listings' && <HomePage />}
            {activePage === 'listing' && <ListingDetail />}
            {activePage === 'create' && <CreateListing />}
            {activePage === 'dashboard' && <SellerDashboard />}
            {activePage === 'admin' && <AdminDashboard />}
            {activePage === 'legal' && (
              <LegalPrivacyPage
                onOpenCookieSettings={() => setForceCookieModal(true)}
              />
            )}
          </>
        )}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white px-4 py-6 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} <strong>Rebook Market</strong> – Marketplace Libri Usati
          </p>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => {
                if (isNotFound) handleGoHome();
                setActivePage('legal');
              }}
              className="font-semibold hover:text-brand-600 dark:hover:text-brand-400"
            >
              Termini e Condizioni
            </button>
            <button
              type="button"
              onClick={() => {
                if (isNotFound) handleGoHome();
                setActivePage('legal');
              }}
              className="font-semibold hover:text-brand-600 dark:hover:text-brand-400"
            >
              Privacy, Rimborsi &amp; GDPR
            </button>
            <button
              type="button"
              onClick={() => setForceCookieModal(true)}
              className="font-semibold hover:text-brand-600 dark:hover:text-brand-400"
            >
              Preferenze Cookie
            </button>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="font-semibold hover:text-brand-600 dark:hover:text-brand-400"
            >
              Rivedi intro
            </button>
          </div>
        </div>
      </footer>

      <AuthModal />
      <EditListingModal />
      <ChatDrawer />
      <SubscriptionsModal />
      <SupportFaqDrawer />
      <CookieBanner
        forceOpen={forceCookieModal}
        onCloseForce={() => setForceCookieModal(false)}
      />

      {/* Scroll-to-Top Floating Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Torna in cima alla pagina"
          className="no-print btn-tactile fixed bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl hover:bg-slate-800 dark:bg-brand-500 dark:hover:bg-brand-600"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-24 left-4 right-4 z-50 mx-auto flex max-w-sm animate-pop-in items-center gap-2 sm:left-auto sm:right-5 sm:mx-0 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:bg-slate-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;
