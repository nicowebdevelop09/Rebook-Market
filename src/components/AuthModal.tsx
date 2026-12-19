import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';


const friendlyAuthError = (err: unknown): string => {
  const code = (err as { code?: string })?.code || '';
  const raw = err instanceof Error ? err.message : '';
  if (/cancel/i.test(raw)) return 'Accesso annullato.';
  if (/DEVELOPER_ERROR|SHA-?1|\b10:/i.test(raw))
    return 'Google non riconosce questa app: manca l\'impronta SHA-1 in Firebase.';
  const map: Record<string, string> = {
    'auth/invalid-credential': 'Email o password non corretti.',
    'auth/wrong-password': 'Email o password non corretti.',
    'auth/user-not-found': 'Nessun account con questa email.',
    'auth/email-already-in-use': 'Esiste già un account con questa email.',
    'auth/weak-password': 'Password troppo debole (minimo 6 caratteri).',
    'auth/invalid-email': 'Email non valida.',
    'auth/network-request-failed': 'Connessione assente o bloccata. Controlla internet e riprova.',
    'auth/too-many-requests': 'Troppi tentativi. Riprova tra qualche minuto.',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      'Chiave API Firebase non valida o con restrizioni errate (codice: api-key).',
    'auth/invalid-api-key': 'Chiave API Firebase non valida (codice: invalid-api-key).',
    'auth/requests-from-referer-https://localhost-are-blocked.':
      'La chiave API blocca le richieste dall\'app: aggiungi https://localhost/* tra i referrer consentiti.',
    'auth/operation-not-allowed': 'Metodo di accesso non abilitato nella console Firebase.',
    'auth/operation-not-supported-in-this-environment':
      'Accesso con Google non supportato in questa app: usa email e password.',
    'auth/popup-closed-by-user': 'Accesso annullato.',
    'auth/unauthorized-domain': 'Dominio non autorizzato in Firebase Authentication.',
    'permission-denied': 'Permessi Firestore insufficienti (controlla le regole).',
  };
  if (map[code]) return map[code];
  const msg = err instanceof Error ? err.message : 'Errore imprevisto';
  return code ? `${msg} [${code}]` : msg;
};

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    pendingGoogleUser,
    loginWithEmail,
    loginWithGoogle,
    registerUser,
    setActivePage,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('private');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Common
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // Private fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [taxCode, setTaxCode] = useState('');

  // Company fields
  const [companyName, setCompanyName] = useState('');
  const [vatNumber, setVatNumber] = useState('');
  const [sdiCode, setSdiCode] = useState('');
  const [legalAddress, setLegalAddress] = useState('');
  const [website, setWebsite] = useState('');
  const [referentName, setReferentName] = useState('');

  // GDPR & Legal
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [gdprAccepted, setGdprAccepted] = useState(false);
  const [marketingEmailConsent, setMarketingEmailConsent] = useState(false);
  const [marketingThirdPartyConsent, setMarketingThirdPartyConsent] = useState(false);

  useEffect(() => {
    if (pendingGoogleUser) {
      setMode('register');
      if (pendingGoogleUser.email) setEmail(pendingGoogleUser.email);
    }
  }, [pendingGoogleUser]);

  if (!isAuthModalOpen) return null;

  const validateAge = (isoDate: string): boolean => {
    if (!isoDate) return false;
    const dob = new Date(isoDate);
    const diffMs = Date.now() - dob.getTime();
    const age = diffMs / (1000 * 60 * 60 * 24 * 365.25);
    return age >= 16;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        return;
      }

      if (!termsAccepted || !gdprAccepted) {
        throw new Error(
          'Per completare la registrazione devi accettare Termini e Condizioni e Informativa Privacy (GDPR).'
        );
      }

      if (role === 'private') {
        if (!firstName || !lastName || !birthDate || !taxCode) {
          throw new Error('Compila tutti i campi obbligatori del profilo Privato.');
        }
        if (!validateAge(birthDate)) {
          throw new Error(
            'Età minima richiesta: 16 anni per operare su Rebook Market.'
          );
        }
        if (!/^[A-Za-z0-9]{11,16}$/.test(taxCode.trim())) {
          throw new Error('Inserisci un Codice Fiscale valido (16 caratteri alfanumerici).');
        }

        await registerUser({
          role: 'private',
          email,
          password,
          phone,
          city,
          postalCode,
          firstName,
          lastName,
          birthDate,
          taxCode,
          termsAccepted,
          gdprAccepted,
          marketingEmailConsent,
          marketingThirdPartyConsent,
        });
      } else {
        if (!companyName || !vatNumber || !sdiCode || !legalAddress || !referentName) {
          throw new Error('Compila tutti i campi obbligatori del profilo Azienda.');
        }
        if (!/^\d{11}$/.test(vatNumber.trim())) {
          throw new Error('La Partita IVA deve contenere 11 cifre numeriche.');
        }

        await registerUser({
          role: 'company',
          email,
          password,
          phone,
          city,
          postalCode,
          companyName,
          vatNumber,
          sdiCode,
          legalAddress,
          website,
          referentName,
          termsAccepted,
          gdprAccepted,
          marketingEmailConsent,
          marketingThirdPartyConsent,
        });
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Autenticazione Rebook Market"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[92dvh] w-full max-w-2xl animate-pop-in overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <button
          type="button"
          aria-label="Chiudi finestra"
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Tabs Login / Register */}
        <div className="mb-5 grid grid-cols-2 gap-2 border-b border-slate-200 pb-3 pr-9 dark:border-slate-700">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-bold transition ${
              mode === 'login'
                ? 'bg-brand-500 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Accedi
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-bold transition ${
              mode === 'register'
                ? 'bg-brand-500 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Registrati
          </button>
        </div>

        {/* Accesso con Google (web: popup, app Android: selettore account nativo) */}
        {(
          <button
            type="button"
            onClick={async () => {
              setError(null);
              try {
                await loginWithGoogle();
              } catch (err) {
                setError(friendlyAuthError(err));
              }
            }}
            className="mb-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold text-brand-600">
              G
            </span>
            Continua con Google
          </button>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Tipologia Account (Firestore role)
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('private')}
                  className={`flex items-center gap-2.5 rounded-xl border-2 p-3 text-left transition ${
                    role === 'private'
                      ? 'border-brand-500 bg-brand-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <User className="h-5 w-5 text-brand-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Privato</p>
                    <p className="text-[11px] text-slate-500">Studenti e lettori</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('company')}
                  className={`flex items-center gap-2.5 rounded-xl border-2 p-3 text-left transition ${
                    role === 'company'
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Building2 className="h-5 w-5 text-indigo-600" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">Azienda / Libreria</p>
                    <p className="text-[11px] text-slate-500">Librerie, cartolibrerie</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Role Specific Fields */}
          {mode === 'register' && role === 'private' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nome *
                </label>
                <input
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Es. Luca"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Cognome *
                </label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Es. Bianchi"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Data di nascita (min 16 anni) *
                </label>
                <input
                  required
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Codice Fiscale *
                </label>
                <input
                  required
                  value={taxCode}
                  onChange={(e) => setTaxCode(e.target.value.toUpperCase())}
                  placeholder="BNCLCU00A01F205Z"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'register' && role === 'company' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Ragione Sociale *
                </label>
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Es. Cartolibreria Dante S.r.l."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Partita IVA (11 cifre) *
                </label>
                <input
                  required
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  placeholder="10482930158"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Codice Fiscale / Codice SDI *
                </label>
                <input
                  required
                  value={sdiCode}
                  onChange={(e) => setSdiCode(e.target.value.toUpperCase())}
                  placeholder="M5UXCR1"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Indirizzo sede fisica *
                </label>
                <input
                  required
                  value={legalAddress}
                  onChange={(e) => setLegalAddress(e.target.value)}
                  placeholder="Via Roma 12, 20121 Milano"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nome Referente *
                </label>
                <input
                  required
                  value={referentName}
                  onChange={(e) => setReferentName(e.target.value)}
                  placeholder="Es. Elena Conti"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Sito Web (opzionale)
                </label>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://www.libreria.it"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Email & Password */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {role === 'company' && mode === 'register' ? 'Email aziendale *' : 'Email *'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  type="email"
                  disabled={Boolean(pendingGoogleUser && mode === 'register')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nome@esempio.it"
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none disabled:bg-slate-100"
                />
              </div>
            </div>
            {!(pendingGoogleUser && mode === 'register') && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimo 6 caratteri"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-10 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Nascondi password' : 'Mostra password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Telefono *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+39 340 1234567"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Città *
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Milano"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    CAP *
                  </label>
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="20121"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Compliance & GDPR Checkboxes */}
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Shield className="h-4 w-4 text-emerald-600" />
                  Compliance GDPR &amp; Consensi
                </div>

                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500"
                  />
                  <span className="text-slate-700">
                    <strong>(Obbligatorio)</strong> Accetto i{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setIsAuthModalOpen(false);
                        setActivePage('legal');
                      }}
                      className="font-semibold text-brand-600 underline"
                    >
                      Termini e Condizioni
                    </button>{' '}
                    di Rebook Market.
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    checked={gdprAccepted}
                    onChange={(e) => setGdprAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500"
                  />
                  <span className="text-slate-700">
                    <strong>(Obbligatorio)</strong> Dichiaro di aver letto l’
                    <button
                      type="button"
                      onClick={() => {
                        setIsAuthModalOpen(false);
                        setActivePage('legal');
                      }}
                      className="font-semibold text-brand-600 underline"
                    >
                      Informativa Privacy (GDPR UE 2016/679)
                    </button>
                    .
                  </span>
                </label>

                <div className="border-t border-slate-200 pt-2">
                  <label className="flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={marketingEmailConsent}
                      onChange={(e) => setMarketingEmailConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500"
                    />
                    <span className="text-slate-600">
                      (Facoltativo) Acconsento a ricevere suggerimenti libri e promozioni via email.
                    </span>
                  </label>
                  <label className="mt-1.5 flex cursor-pointer items-start gap-2">
                    <input
                      type="checkbox"
                      checked={marketingThirdPartyConsent}
                      onChange={(e) => setMarketingThirdPartyConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-500"
                    />
                    <span className="text-slate-600">
                      (Facoltativo) Acconsento a comunicazioni commerciali da librerie partner.
                    </span>
                  </label>
                </div>
              </div>
            </>
          )}

          <button
            disabled={loading}
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600 disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {loading
              ? 'Elaborazione...'
              : mode === 'login'
                ? 'Accedi a Rebook Market'
                : 'Crea Profilo Verificato'}
          </button>
        </form>
      </div>
    </div>
  );
};
