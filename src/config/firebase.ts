import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported, Analytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, initializeFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyBBuucwc6KKbPA_wpRGldsVcL1JTpHQwlE',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    'rebook-market2027.firebaseapp.com',
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID || 'rebook-market2027',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'rebook-market2027.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '988563541301',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:988563541301:web:d0c6f5501ff27715b9d07c',
  measurementId:
    import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-P3H56H85E4',
};

export const isFirebaseConfigured = true;
export const COOKIE_CONSENT_KEY = 'rebook_cookie_consent_v1';

const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth: Auth = getAuth(app);
// Nella WebView Android il canale WebSocket di Firestore può bloccarsi:
// il rilevamento automatico del long polling evita che i dati non si carichino.
let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
} catch {
  dbInstance = getFirestore(app);
}
const db: Firestore = dbInstance;
const storage: FirebaseStorage = getStorage(app);
const googleProvider: GoogleAuthProvider = new GoogleAuthProvider();

let analytics: Analytics | null = null;

/**
 * GDPR-compliant analytics activation:
 * Inizializza Firebase Analytics solo dopo consenso esplicito ai cookie analitici.
 */
export function initConsentGatedAnalytics(): void {
  if (typeof window === 'undefined' || analytics) return;
  const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
  if (consent !== 'accepted') return;

  isSupported()
    .then((supported) => {
      if (supported && !analytics) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics non supportato in ambienti ristretti
    });
}

if (typeof window !== 'undefined') {
  initConsentGatedAnalytics();
}

export { app, auth, db, storage, googleProvider, analytics, firebaseConfig };

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  PUBLIC_PROFILES: 'public_profiles',
  BOOKS_CATALOG: 'books_catalog',
  LISTINGS: 'listings',
  CHATS: 'chats',
  ORDERS: 'orders',
  REVIEWS: 'reviews',
  SUBSCRIPTIONS: 'subscriptions',
  PLATFORM_SETTINGS: 'platform_settings',
  FAVORITES: 'favorites',
  NOTIFICATIONS: 'notifications',
} as const;
