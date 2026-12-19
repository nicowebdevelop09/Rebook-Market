import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Heart,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Sun,
  TrendingUp,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface NavbarProps {
  onOpenLegal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLegal }) => {
  const {
    currentUser,
    favorites,
    chats,
    notifications,
    activePage,
    isDarkMode,
    toggleDarkMode,
    setActivePage,
    setIsAuthModalOpen,
    setIsChatOpen,
    setIsSubModalOpen,
    logout,
    markAllNotificationsRead,
  } = useApp();

  const [showNotif, setShowNotif] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const userChatsCount = currentUser
    ? chats.filter((c) => c.participants.includes(currentUser.uid)).length
    : 0;

  const displayName = currentUser
    ? currentUser.role === 'company'
      ? currentUser.companyName
      : `${currentUser.firstName} ${currentUser.lastName}`
    : 'Accedi';

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-all duration-300 ${
        isScrolled
          ? 'border-stone-200/90 bg-[#FAF8F5]/90 py-2 shadow-sm dark:border-zinc-800/90 dark:bg-[#0B0B0D]/90'
          : 'border-stone-200/60 bg-[#FAF8F5]/75 py-3.5 dark:border-zinc-800/60 dark:bg-[#0B0B0D]/75'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            setActivePage('home');
            setMobileMenuOpen(false);
          }}
          className="group flex min-w-0 shrink items-center gap-2 text-left sm:gap-2.5"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white transition-transform sm:h-9 sm:w-9 duration-300 group-hover:-rotate-6 dark:bg-brand-500">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-xl leading-none sm:text-2xl tracking-tight text-stone-900 dark:text-white">
                Rebook<span className="italic text-brand-500">Market</span>
              </span>
            </div>
          </div>
        </button>

        {/* Primary Nav */}
        <nav aria-label="Navigazione principale" className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-1 rounded-full border border-stone-200/90 bg-white/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/80 md:flex">
            <button
              type="button"
              onClick={() => setActivePage('home')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activePage === 'home'
                  ? 'bg-stone-900 text-white shadow-sm dark:bg-white dark:text-stone-900'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setActivePage('listings')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activePage === 'listings'
                  ? 'bg-stone-900 text-white shadow-sm dark:bg-white dark:text-stone-900'
                  : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
              }`}
            >
              Annunci
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => setActivePage('dashboard')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activePage === 'dashboard'
                    ? 'bg-stone-900 text-white shadow-sm dark:bg-white dark:text-stone-900'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white'
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                I miei annunci
              </button>
            )}
          </div>

          {currentUser?.isAdmin && (
            <button
              type="button"
              onClick={() => setActivePage('admin')}
              className={`hidden items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition md:inline-flex ${
                activePage === 'admin'
                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900'
                  : 'bg-stone-100 text-stone-800 hover:bg-stone-200 dark:bg-zinc-800 dark:text-stone-200'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden lg:inline">Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSubModalOpen(true)}
            className="hidden items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-600/40 dark:bg-amber-500/15 dark:text-amber-300 sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span>
              {currentUser?.subscriptionPlan && currentUser.subscriptionPlan !== 'free'
                ? 'PRO'
                : 'Passa a PRO'}
            </span>
          </button>

          {/* Dark Mode Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'Attiva tema chiaro' : 'Attiva tema scuro'}
            className="btn-tactile hidden h-9 w-9 items-center justify-center rounded-full text-stone-600 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-zinc-800 sm:flex"
          >
            {isDarkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Favorites */}
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            aria-label="Annunci salvati nei preferiti"
            className="relative hidden h-9 w-9 items-center justify-center rounded-full text-stone-600 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-zinc-800 sm:flex"
          >
            <Heart className="h-4 w-4" />
            {favorites.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
                {favorites.length}
              </span>
            )}
          </button>

          {/* Real-time Chat */}
          <button
            type="button"
            onClick={() => {
              if (!currentUser) setIsAuthModalOpen(true);
              else setIsChatOpen(true);
            }}
            aria-label="Messaggi e trattative"
            className="relative flex h-8 w-8 items-center justify-center rounded-full text-stone-600 sm:h-9 sm:w-9 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-zinc-800"
          >
            <MessageCircle className="h-4 w-4" />
            {userChatsCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-stone-900 px-1 text-[10px] font-bold text-white dark:bg-brand-500">
                {userChatsCount}
              </span>
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotif((v) => !v);
                setShowAccountMenu(false);
              }}
              aria-label="Notifiche e avvisi ribasso prezzo"
              className="relative flex h-8 w-8 items-center justify-center rounded-full text-stone-600 sm:h-9 sm:w-9 hover:bg-stone-200/60 dark:text-stone-300 dark:hover:bg-zinc-800"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotif && (
              <div className="fixed inset-x-4 top-full mt-2 animate-pop-in sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:w-80 rounded-2xl border border-stone-200 bg-white p-3 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Notifiche &amp; Avvisi
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Segna lette
                  </button>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-stone-500 dark:text-stone-400">
                      Nessuna notifica al momento.
                    </p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-2.5 text-xs ${
                          n.read
                            ? 'border-stone-100 bg-paper-50 dark:border-zinc-800 dark:bg-zinc-800/60'
                            : 'border-brand-100 bg-brand-50/50 dark:border-brand-500/30 dark:bg-brand-500/10'
                        }`}
                      >
                        <span className="font-semibold text-stone-900 dark:text-white">
                          {n.title}
                        </span>
                        <p className="mt-1 text-stone-600 dark:text-stone-300">{n.body}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* CTA Publish Listing */}
          <button
            type="button"
            onClick={() => {
              if (!currentUser) setIsAuthModalOpen(true);
              else setActivePage('create');
            }}
            className="btn-tactile hidden min-h-[38px] items-center gap-1.5 rounded-full bg-brand-500 px-4 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-600 sm:inline-flex"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Vendi</span>
          </button>

          {/* Account Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                if (!currentUser) setIsAuthModalOpen(true);
                else {
                  setShowAccountMenu((v) => !v);
                  setShowNotif(false);
                }
              }}
              aria-label={currentUser ? `Menu account ${displayName}` : 'Accedi o registrati'}
              className="btn-tactile flex min-h-[38px] items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-800 hover:border-stone-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-stone-100"
            >
              {currentUser?.role === 'company' ? (
                <Store className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <UserIcon className="h-3.5 w-3.5 text-stone-600 dark:text-stone-300" />
              )}
              <span className="hidden max-w-[100px] truncate md:inline">{displayName}</span>
            </button>

            {showAccountMenu && currentUser && (
              <div className="fixed inset-x-4 top-full mt-2 animate-pop-in sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:w-72 rounded-2xl border border-stone-200 bg-white p-3 shadow-xl dark:border-zinc-700 dark:bg-zinc-900">
                <div className="border-b border-stone-100 pb-2.5 dark:border-zinc-800">
                  <p className="text-sm font-bold text-stone-900 dark:text-white">
                    {displayName}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {currentUser.email}
                  </p>
                </div>

                <div className="space-y-1 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      setActivePage('dashboard');
                    }}
                    className="w-full rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-paper-100 dark:text-stone-200 dark:hover:bg-zinc-800"
                  >
                    I miei annunci &amp; Analytics
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      onOpenLegal();
                    }}
                    className="w-full rounded-xl px-2.5 py-2 text-left text-xs text-stone-600 hover:bg-paper-100 dark:text-stone-300 dark:hover:bg-zinc-800"
                  >
                    Privacy, GDPR &amp; Termini Legali
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccountMenu(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-1.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Esci
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Chiudi menu mobile' : 'Apri menu mobile'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-stone-200 dark:hover:bg-zinc-800 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="animate-fade-slide-up border-t border-stone-200 bg-[#FAF8F5] px-4 py-3 dark:border-zinc-800 dark:bg-[#0B0B0D] md:hidden">
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setActivePage('home');
                setMobileMenuOpen(false);
              }}
              className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-white dark:text-stone-100 dark:hover:bg-zinc-800"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePage('listings');
                setMobileMenuOpen(false);
              }}
              className="flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-white dark:text-stone-100 dark:hover:bg-zinc-800"
            >
              Tutti gli Annunci
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (!currentUser) setIsAuthModalOpen(true);
                else setActivePage('create');
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-500 px-3 py-2 text-sm font-bold text-white"
            >
              <PlusCircle className="h-4 w-4" /> Vendi un libro
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setActivePage('dashboard');
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-white dark:text-stone-100 dark:hover:bg-zinc-800"
              >
                <TrendingUp className="h-4 w-4 text-brand-500" /> I miei annunci &amp; Analytics
              </button>
            )}
            {currentUser?.isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActivePage('admin');
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-white dark:text-stone-100 dark:hover:bg-zinc-800"
              >
                <ShieldCheck className="h-4 w-4" /> Pannello Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setActivePage('dashboard');
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-white dark:text-stone-100 dark:hover:bg-zinc-800"
            >
              <Heart className="h-4 w-4 text-brand-500" /> Preferiti
              {favorites.length > 0 && (
                <span className="ml-auto rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {favorites.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-white dark:text-stone-100 dark:hover:bg-zinc-800"
            >
              {isDarkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
              {isDarkMode ? 'Tema chiaro' : 'Tema scuro'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsSubModalOpen(true);
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <Sparkles className="h-4 w-4 text-amber-500" /> Abbonamenti PRO
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLegal();
              }}
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-white dark:text-stone-300 dark:hover:bg-zinc-800"
            >
              Privacy, Cookie &amp; Termini Legali
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
