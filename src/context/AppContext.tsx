import React, { createContext, useContext, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { deleteListingImagesFromStorage } from '../services/imageService';
import {
  auth,
  db,
  FIRESTORE_COLLECTIONS,
  googleProvider,
} from '../config/firebase';
import {
  INITIAL_BOOKS_CATALOG,
  INITIAL_PLATFORM_SETTINGS,
} from '../data/seedData';
import {
  BookCatalogItem,
  BookCategory,
  ChatMessage,
  ChatThread,
  CompanyUserProfile,
  Listing,
  NotificationItem,
  Order,
  PlatformSettings,
  PrivateUserProfile,
  Review,
  ShippingMethodId,
  SubscriptionPlan,
  UserProfile,
} from '../types';

export type ActivePage =
  | 'home'
  | 'listings'
  | 'listing'
  | 'create'
  | 'dashboard'
  | 'admin'
  | 'legal';

export type RegisterPayload =
  | {
      role: 'private';
      email: string;
      password?: string;
      phone: string;
      city: string;
      postalCode: string;
      firstName: string;
      lastName: string;
      birthDate: string;
      taxCode: string;
      termsAccepted: boolean;
      gdprAccepted: boolean;
      marketingEmailConsent: boolean;
      marketingThirdPartyConsent: boolean;
    }
  | {
      role: 'company';
      email: string;
      password?: string;
      phone: string;
      city: string;
      postalCode: string;
      companyName: string;
      vatNumber: string;
      sdiCode: string;
      legalAddress: string;
      website?: string;
      referentName: string;
      termsAccepted: boolean;
      gdprAccepted: boolean;
      marketingEmailConsent: boolean;
      marketingThirdPartyConsent: boolean;
    };

interface AppContextValue {
  currentUser: UserProfile | null;
  pendingGoogleUser: FirebaseUser | null;
  authLoading: boolean;
  users: UserProfile[];
  catalog: BookCatalogItem[];
  listings: Listing[];
  favorites: string[];
  chats: ChatThread[];
  orders: Order[];
  reviews: Review[];
  notifications: NotificationItem[];
  platformSettings: PlatformSettings;
  activePage: ActivePage;
  selectedListingId: string | null;
  editingListingId: string | null;
  catalogPreset: { query?: string; category?: BookCategory | 'Tutte' } | null;
  activeChatId: string | null;
  isAuthModalOpen: boolean;
  isChatOpen: boolean;
  isSubModalOpen: boolean;
  listingsLoading: boolean;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  toastMessage: string | null;
  setActivePage: (page: ActivePage) => void;
  openListingsWithFilter: (preset?: {
    query?: string;
    category?: BookCategory | 'Tutte';
  }) => void;
  clearCatalogPreset: () => void;
  openListingDetail: (listingId: string) => void;
  setEditingListingId: (listingId: string | null) => void;
  setIsAuthModalOpen: (open: boolean) => void;
  setIsChatOpen: (open: boolean) => void;
  setIsSubModalOpen: (open: boolean) => void;
  setActiveChatId: (chatId: string | null) => void;
  showToast: (msg: string) => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  registerUser: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  toggleFavorite: (listingId: string) => Promise<void>;
  createListing: (
    data: Omit<
      Listing,
      | 'id'
      | 'userId'
      | 'sellerId'
      | 'seller'
      | 'status'
      | 'viewsCount'
      | 'favoritesCount'
      | 'contactClicks'
      | 'createdAt'
      | 'updatedAt'
    >
  ) => Promise<Listing>;
  updateListing: (
    listingId: string,
    patch: Partial<
      Pick<
        Listing,
        | 'title'
        | 'author'
        | 'publisher'
        | 'editionYear'
        | 'isbn'
        | 'category'
        | 'condition'
        | 'quality'
        | 'listPrice'
        | 'price'
        | 'description'
        | 'features'
        | 'deliveryMode'
        | 'featured'
        | 'images'
      >
    >
  ) => Promise<void>;
  deleteListing: (listingId: string) => Promise<void>;
  updateListingPrice: (listingId: string, newPrice: number) => Promise<void>;
  toggleListingStatus: (listingId: string, status: Listing['status']) => Promise<void>;
  toggleListingFeatured: (listingId: string) => Promise<void>;
  trackContactClick: (listingId: string) => void;
  startOrOpenChat: (listingId: string) => Promise<void>;
  sendChatMessage: (chatId: string, text: string, offerAmount?: number) => Promise<void>;
  placeOrder: (listingId: string, shippingMethod: ShippingMethodId) => Promise<Order>;
  submitReview: (orderId: string, rating: number, comment: string) => Promise<void>;
  upgradeSubscription: (plan: SubscriptionPlan) => Promise<void>;
  updatePlatformSettings: (patch: Partial<PlatformSettings>) => Promise<void>;
  toggleCompanyVerification: (uid: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [pendingGoogleUser, setPendingGoogleUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [catalog, setCatalog] = useState<BookCatalogItem[]>(INITIAL_BOOKS_CATALOG);
  const [listings, setListings] = useState<Listing[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readLocalNotifIds, setReadLocalNotifIds] = useState<string[]>([]);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(
    INITIAL_PLATFORM_SETTINGS
  );

  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [catalogPreset, setCatalogPreset] = useState<{
    query?: string;
    category?: BookCategory | 'Tutte';
  } | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('rebook_theme_v1');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('rebook_theme_v1', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Capture UTM tracking parameters for attribution (sessionStorage)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
      const captured: Record<string, string> = {};
      utmKeys.forEach((k) => {
        const val = params.get(k);
        if (val) captured[k] = val;
      });
      if (Object.keys(captured).length > 0) {
        sessionStorage.setItem('rebook_utm_v1', JSON.stringify(captured));
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const toggleDarkMode = () => setIsDarkMode((v) => !v);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // 1. Firebase Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setPendingGoogleUser(null);
        setFavorites([]);
        setChats([]);
        setOrders([]);
        setNotifications([]);
        setAuthLoading(false);
        return;
      }

      try {
        const userSnap = await getDoc(
          doc(db, FIRESTORE_COLLECTIONS.USERS, fbUser.uid)
        );
        if (userSnap.exists()) {
          setCurrentUser(userSnap.data() as UserProfile);
          setPendingGoogleUser(null);
        } else {
          // Authenticated via Google, needs profile completion (Privato/Azienda + GDPR)
          setCurrentUser(null);
          setPendingGoogleUser(fbUser);
          setIsAuthModalOpen(true);
        }
      } catch (err) {
        console.warn('Errore lettura profilo Firestore:', err);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // 2. Public Firestore realtime listeners (listings, catalog, settings, reviews)
  useEffect(() => {
    const listingsQuery = query(
      collection(db, FIRESTORE_COLLECTIONS.LISTINGS),
      where('status', 'in', ['active', 'available'])
    );

    const unsubListings = onSnapshot(
      listingsQuery,
      (snap) => {
        const available = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Listing, 'id'>),
        }));
        setListings((prev) => {
          // Preserve seller's own sold/suspended listings if already loaded
          const ownNonAvailable = prev.filter(
            (l) =>
              l.status !== 'active' &&
              l.status !== 'available' &&
              (l.sellerId === currentUser?.uid || l.userId === currentUser?.uid)
          );
          const merged = [...available];
          for (const item of ownNonAvailable) {
            if (!merged.some((m) => m.id === item.id)) merged.push(item);
          }
          return merged;
        });
        setListingsLoading(false);
      },
      (err) => {
        console.warn('Firestore listings listener:', err.message);
        setListingsLoading(false);
      }
    );

    const unsubCatalog = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.BOOKS_CATALOG),
      (snap) => {
        if (!snap.empty) {
          const remote = snap.docs.map((d) => d.data() as BookCatalogItem);
          setCatalog((prev) => {
            const byIsbn = new Map(prev.map((b) => [b.isbn, b]));
            remote.forEach((b) => byIsbn.set(b.isbn, b));
            return Array.from(byIsbn.values());
          });
        }
      },
      () => {}
    );

    const unsubSettings = onSnapshot(
      doc(db, FIRESTORE_COLLECTIONS.PLATFORM_SETTINGS, 'global'),
      (snap) => {
        if (snap.exists()) {
          setPlatformSettings((prev) => ({
            ...prev,
            ...(snap.data() as Partial<PlatformSettings>),
          }));
        }
      },
      () => {}
    );

    const unsubReviews = onSnapshot(
      collection(db, FIRESTORE_COLLECTIONS.REVIEWS),
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Review, 'id'>),
          }))
        );
      },
      () => {}
    );

    return () => {
      unsubListings();
      unsubCatalog();
      unsubSettings();
      unsubReviews();
    };
  }, [currentUser?.uid]);

  // 3. Authenticated user listeners (own listings, favorites, chats, orders, notifications, admin users)
  useEffect(() => {
    if (!currentUser) return;

    const unsubMyListings = onSnapshot(
      query(
        collection(db, FIRESTORE_COLLECTIONS.LISTINGS),
        where('sellerId', '==', currentUser.uid)
      ),
      (snap) => {
        const mine = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Listing, 'id'>),
        }));
        setListings((prev) => {
          const byId = new Map(prev.map((l) => [l.id, l]));
          mine.forEach((l) => byId.set(l.id, l));
          return Array.from(byId.values());
        });
      },
      () => {}
    );

    const unsubFavs = onSnapshot(
      query(
        collection(db, FIRESTORE_COLLECTIONS.FAVORITES),
        where('userId', '==', currentUser.uid)
      ),
      (snap) => {
        setFavorites(
          snap.docs.map((d) => (d.data() as { listingId: string }).listingId)
        );
      },
      () => {}
    );

    const unsubChats = onSnapshot(
      query(
        collection(db, FIRESTORE_COLLECTIONS.CHATS),
        where('participants', 'array-contains', currentUser.uid)
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatThread, 'id'>),
          messages: (d.data() as { messages?: ChatMessage[] }).messages || [],
        }));
        setChats(list);
      },
      () => {}
    );

    const unsubBuyerOrders = onSnapshot(
      query(
        collection(db, FIRESTORE_COLLECTIONS.ORDERS),
        where('buyerId', '==', currentUser.uid)
      ),
      (snap) => {
        const buyerOrds = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        setOrders((prev) => {
          const byId = new Map(prev.map((o) => [o.id, o]));
          buyerOrds.forEach((o) => byId.set(o.id, o));
          return Array.from(byId.values());
        });
      },
      () => {}
    );

    const unsubSellerOrders = onSnapshot(
      query(
        collection(db, FIRESTORE_COLLECTIONS.ORDERS),
        where('sellerId', '==', currentUser.uid)
      ),
      (snap) => {
        const sellerOrds = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        setOrders((prev) => {
          const byId = new Map(prev.map((o) => [o.id, o]));
          sellerOrds.forEach((o) => byId.set(o.id, o));
          return Array.from(byId.values());
        });
      },
      () => {}
    );

    const unsubNotifs = onSnapshot(
      query(
        collection(db, FIRESTORE_COLLECTIONS.NOTIFICATIONS),
        where('userId', '==', currentUser.uid)
      ),
      (snap) => {
        setNotifications(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<NotificationItem, 'id'>),
          }))
        );
      },
      () => {}
    );

    let unsubUsers = () => {};
    if (currentUser.isAdmin) {
      unsubUsers = onSnapshot(
        collection(db, FIRESTORE_COLLECTIONS.USERS),
        (snap) => {
          setUsers(snap.docs.map((d) => d.data() as UserProfile));
        },
        () => {}
      );
    }

    return () => {
      unsubMyListings();
      unsubFavs();
      unsubChats();
      unsubBuyerOrders();
      unsubSellerOrders();
      unsubNotifs();
      unsubUsers();
    };
  }, [currentUser]);

  const openListingsWithFilter = (preset?: {
    query?: string;
    category?: BookCategory | 'Tutte';
  }) => {
    if (preset) setCatalogPreset(preset);
    setActivePage('listings');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearCatalogPreset = () => setCatalogPreset(null);

  const openListingDetail = (listingId: string) => {
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, viewsCount: l.viewsCount + 1 } : l))
    );
    const current = listings.find((l) => l.id === listingId);
    if (current) {
      updateDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId), {
        viewsCount: current.viewsCount + 1,
      }).catch(() => {});
    }
    setSelectedListingId(listingId);
    setActivePage('listing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, cred.user.uid));
    if (snap.exists()) {
      setCurrentUser(snap.data() as UserProfile);
    }
    setIsAuthModalOpen(false);
    showToast('Accesso effettuato!');
  };

  const loginWithGoogle = async () => {
    let googleUser: FirebaseUser;
    if (Capacitor.isNativePlatform()) {
      // App Android: selettore account nativo, poi credenziale per l'SDK web
      const result = await FirebaseAuthentication.signInWithGoogle();
      const idToken = result.credential?.idToken;
      if (!idToken) throw new Error('Accesso Google non riuscito: token mancante.');
      const credential = GoogleAuthProvider.credential(
        idToken,
        result.credential?.accessToken ?? undefined
      );
      googleUser = (await signInWithCredential(auth, credential)).user;
    } else {
      googleUser = (await signInWithPopup(auth, googleProvider)).user;
    }
    const snap = await getDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, googleUser.uid));
    if (snap.exists()) {
      setCurrentUser(snap.data() as UserProfile);
      setPendingGoogleUser(null);
      setIsAuthModalOpen(false);
      showToast('Accesso Google completato!');
    } else {
      setPendingGoogleUser(googleUser);
      showToast('Completa il tuo profilo Privato o Azienda per continuare.');
    }
  };

  const registerUser = async (payload: RegisterPayload) => {
    if (!payload.termsAccepted || !payload.gdprAccepted) {
      throw new Error('Devi accettare Termini e Condizioni e Informativa Privacy (GDPR).');
    }

    let uid: string;
    if (pendingGoogleUser) {
      uid = pendingGoogleUser.uid;
    } else {
      const cred = await createUserWithEmailAndPassword(
        auth,
        payload.email.trim(),
        payload.password || 'TempPass123!'
      );
      uid = cred.user.uid;
    }

    const base = {
      uid,
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      city: payload.city.trim(),
      postalCode: payload.postalCode.trim(),
      ratingAvg: 5.0,
      ratingCount: 0,
      subscriptionPlan: 'free' as SubscriptionPlan,
      verifiedCompany: false,
      isAdmin: false,
      termsAccepted: payload.termsAccepted,
      gdprAccepted: payload.gdprAccepted,
      marketingEmailConsent: payload.marketingEmailConsent,
      marketingThirdPartyConsent: payload.marketingThirdPartyConsent,
      createdAt: new Date().toISOString(),
      savedIsbns: [],
      preferredCategories: ['Scolastica', 'Università'] as UserProfile['preferredCategories'],
    };

    const newProfile: UserProfile =
      payload.role === 'private'
        ? ({
            ...base,
            role: 'private',
            firstName: payload.firstName.trim(),
            lastName: payload.lastName.trim(),
            birthDate: payload.birthDate,
            taxCode: payload.taxCode.toUpperCase().trim(),
          } satisfies PrivateUserProfile)
        : ({
            ...base,
            role: 'company',
            companyName: payload.companyName.trim(),
            vatNumber: payload.vatNumber.trim(),
            sdiCode: payload.sdiCode.toUpperCase().trim(),
            legalAddress: payload.legalAddress.trim(),
            website: payload.website?.trim() || '',
            referentName: payload.referentName.trim(),
          } satisfies CompanyUserProfile);

    await setDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid), newProfile);
    await setDoc(doc(db, FIRESTORE_COLLECTIONS.PUBLIC_PROFILES, uid), {
      uid,
      role: newProfile.role,
      displayName:
        newProfile.role === 'company'
          ? newProfile.companyName
          : `${newProfile.firstName} ${newProfile.lastName}`,
      verifiedCompany: false,
      city: newProfile.city,
      ratingAvg: 5.0,
      ratingCount: 0,
    });

    setCurrentUser(newProfile);
    setPendingGoogleUser(null);
    setIsAuthModalOpen(false);
    showToast('Profilo registrato su Firebase!');
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setPendingGoogleUser(null);
    setActivePage('home');
    showToast('Disconnesso');
  };

  const toggleFavorite = async (listingId: string) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const favId = `${currentUser.uid}_${listingId}`;
    const exists = favorites.includes(listingId);

    if (exists) {
      await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.FAVORITES, favId));
      setFavorites((prev) => prev.filter((id) => id !== listingId));
      showToast('Rimosso dai preferiti');
    } else {
      await setDoc(doc(db, FIRESTORE_COLLECTIONS.FAVORITES, favId), {
        userId: currentUser.uid,
        listingId,
        notifyPriceDrop: true,
        createdAt: new Date().toISOString(),
      });
      setFavorites((prev) => [...prev, listingId]);
      showToast('Salvato nei preferiti! Riceverai avvisi se il prezzo scende.');
    }
  };

  const createListing: AppContextValue['createListing'] = async (data) => {
    if (!currentUser) {
      throw new Error('Devi accedere per pubblicare un annuncio.');
    }

    const displayName =
      currentUser.role === 'company'
        ? currentUser.companyName
        : `${currentUser.firstName} ${currentUser.lastName}`;

    const isPro = currentUser.subscriptionPlan !== 'free';
    const listingRef = doc(collection(db, FIRESTORE_COLLECTIONS.LISTINGS));

    const newListing: Listing = {
      ...data,
      id: listingRef.id,
      images: data.images,
      userId: currentUser.uid,
      sellerId: currentUser.uid,
      seller: {
        uid: currentUser.uid,
        displayName,
        role: currentUser.role,
        verifiedCompany: currentUser.verifiedCompany,
        ratingAvg: currentUser.ratingAvg,
        ratingCount: currentUser.ratingCount,
        city: currentUser.city,
        phone: currentUser.phone,
        email: currentUser.email,
        isPro,
      },
      featured: data.featured && isPro,
      status: 'available',
      viewsCount: 0,
      favoritesCount: 0,
      contactClicks: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await setDoc(listingRef, newListing);
    setListings((prev) => [newListing, ...prev.filter((l) => l.id !== newListing.id)]);
    showToast('Annuncio pubblicato su Rebook Market!');
    return newListing;
  };

  const updateListing: AppContextValue['updateListing'] = async (listingId, patch) => {
    const target = listings.find((l) => l.id === listingId);
    if (!target || !currentUser) return;

    const isOwner =
      target.userId === currentUser.uid ||
      target.sellerId === currentUser.uid ||
      currentUser.isAdmin;
    if (!isOwner) {
      throw new Error('Non hai i permessi per modificare questo annuncio.');
    }

    const oldPrice = target.price;
    const nextPrice = typeof patch.price === 'number' ? patch.price : oldPrice;
    const isPriceDrop = nextPrice > 0 && nextPrice < oldPrice;
    const isPriceIncrease = nextPrice > oldPrice;
    const nowIso = new Date().toISOString();

    const firestorePayload: Record<string, unknown> = {
      ...patch,
      updatedAt: nowIso,
    };

    if (isPriceDrop) {
      firestorePayload.previousPrice = oldPrice;
    } else if (isPriceIncrease) {
      firestorePayload.previousPrice = deleteField();
    }

    // Rimuovi da Storage eventuali immagini eliminate durante l'editing
    if (patch.images) {
      const removedImages = target.images.filter(
        (oldImg) => !patch.images?.includes(oldImg)
      );
      if (removedImages.length > 0) {
        await deleteListingImagesFromStorage(removedImages);
      }
    }

    await updateDoc(
      doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId),
      firestorePayload
    );

    setListings((prev) =>
      prev.map((l) => {
        if (l.id !== listingId) return l;
        const updated: Listing = {
          ...l,
          ...patch,
          updatedAt: nowIso,
        };
        if (isPriceDrop) updated.previousPrice = oldPrice;
        else if (isPriceIncrease) delete updated.previousPrice;
        return updated;
      })
    );

    showToast(
      isPriceDrop
        ? 'Annuncio aggiornato con ribasso di prezzo!'
        : 'Modifiche annuncio salvate!'
    );
  };

  const deleteListing = async (listingId: string) => {
    const target = listings.find((l) => l.id === listingId);
    if (!target || !currentUser) return;

    const isOwner =
      target.userId === currentUser.uid ||
      target.sellerId === currentUser.uid ||
      currentUser.isAdmin;
    if (!isOwner) {
      throw new Error('Non hai i permessi per eliminare questo annuncio.');
    }

    await deleteListingImagesFromStorage(target.images);
    await deleteDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId));

    setListings((prev) => prev.filter((l) => l.id !== listingId));
    if (selectedListingId === listingId) {
      setSelectedListingId(null);
      setActivePage('dashboard');
    }
    showToast('Annuncio eliminato definitivamente.');
  };

  const updateListingPrice = async (listingId: string, newPrice: number) => {
    const target = listings.find((l) => l.id === listingId);
    if (!target || newPrice <= 0) return;

    const oldPrice = target.price;
    const isPriceDrop = newPrice < oldPrice;
    const isPriceIncrease = newPrice > oldPrice;
    const nowIso = new Date().toISOString();

    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId), {
      ...(isPriceDrop
        ? { previousPrice: oldPrice }
        : isPriceIncrease
          ? { previousPrice: deleteField() }
          : {}),
      price: newPrice,
      updatedAt: nowIso,
    });

    setListings((prev) =>
      prev.map((l) => {
        if (l.id !== listingId) return l;
        const next: Listing = { ...l, price: newPrice, updatedAt: nowIso };
        if (isPriceDrop) next.previousPrice = oldPrice;
        else if (isPriceIncrease) delete next.previousPrice;
        return next;
      })
    );

    if (isPriceDrop) {
      const dropPct = Math.round(((oldPrice - newPrice) / oldPrice) * 100);
      showToast(
        `Prezzo ribassato (-${dropPct}%): gli utenti interessati riceveranno l'avviso!`
      );
    } else {
      showToast('Prezzo aggiornato.');
    }
  };

  const toggleListingStatus = async (listingId: string, status: Listing['status']) => {
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId), {
      status,
      updatedAt: new Date().toISOString(),
    });
    setListings((prev) => prev.map((l) => (l.id === listingId ? { ...l, status } : l)));
    showToast(
      status === 'sold'
        ? 'Annuncio segnato come VENDUTO.'
        : status === 'available' || status === 'active'
          ? 'Annuncio rimesso in vendita!'
          : `Stato annuncio aggiornato a "${status}".`
    );
  };

  const toggleListingFeatured = async (listingId: string) => {
    const target = listings.find((l) => l.id === listingId);
    if (!target) return;
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId), {
      featured: !target.featured,
    });
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, featured: !l.featured } : l))
    );
  };

  const trackContactClick = (listingId: string) => {
    const target = listings.find((l) => l.id === listingId);
    if (!target) return;
    updateDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId), {
      contactClicks: target.contactClicks + 1,
    }).catch(() => {});
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, contactClicks: l.contactClicks + 1 } : l))
    );
  };

  const startOrOpenChat = async (listingId: string) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const listing = listings.find((l) => l.id === listingId);
    if (!listing) return;

    trackContactClick(listingId);

    const existing = chats.find(
      (c) =>
        c.listingId === listingId &&
        c.participants.includes(currentUser.uid) &&
        c.participants.includes(listing.sellerId)
    );
    if (existing) {
      setActiveChatId(existing.id);
      setIsChatOpen(true);
      return;
    }

    const buyerName =
      currentUser.role === 'company'
        ? currentUser.companyName
        : `${currentUser.firstName} ${currentUser.lastName}`;

    const chatRef = doc(collection(db, FIRESTORE_COLLECTIONS.CHATS));
    const newChat: ChatThread = {
      id: chatRef.id,
      listingId: listing.id,
      listingTitle: listing.title,
      listingImage: listing.images[0] || '',
      listingPrice: listing.price,
      participants: [currentUser.uid, listing.sellerId],
      buyerId: currentUser.uid,
      buyerName,
      sellerId: listing.sellerId,
      sellerName: listing.seller.displayName,
      lastMessage: 'Nuova chat avviata',
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    await setDoc(chatRef, newChat);
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setIsChatOpen(true);
  };

  const sendChatMessage = async (chatId: string, text: string, offerAmount?: number) => {
    if (!currentUser || !text.trim()) return;
    const senderName =
      currentUser.role === 'company'
        ? currentUser.companyName
        : `${currentUser.firstName} ${currentUser.lastName}`;

    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      chatId,
      senderId: currentUser.uid,
      senderName,
      text: text.trim(),
      ...(offerAmount ? { offerAmount } : {}),
      createdAt: new Date().toISOString(),
    };

    await addDoc(
      collection(db, FIRESTORE_COLLECTIONS.CHATS, chatId, 'messages'),
      msg
    );

    const targetChat = chats.find((c) => c.id === chatId);
    const updatedMessages = [...(targetChat?.messages || []), msg];
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.CHATS, chatId), {
      lastMessage: msg.text,
      updatedAt: msg.createdAt,
      messages: updatedMessages,
    });

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessage: msg.text,
              updatedAt: msg.createdAt,
              messages: updatedMessages,
            }
          : c
      )
    );
  };

  const placeOrder = async (
    listingId: string,
    shippingMethod: ShippingMethodId
  ): Promise<Order> => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      throw new Error('Effettua il login per completare l’acquisto.');
    }
    const listing = listings.find((l) => l.id === listingId);
    if (!listing) throw new Error('Annuncio non trovato');

    const shippingCost = platformSettings.shippingRates[shippingMethod].cost;
    const commissionPct = platformSettings.commissionPercent;
    const isOnlineOrder = shippingMethod !== 'hand';
    const platformFeeAmount = isOnlineOrder
      ? Number(((listing.price * commissionPct) / 100).toFixed(2))
      : 0;
    const sellerPayout = Number((listing.price - platformFeeAmount).toFixed(2));
    const totalAmount = Number((listing.price + shippingCost).toFixed(2));

    const buyerName =
      currentUser.role === 'company'
        ? currentUser.companyName
        : `${currentUser.firstName} ${currentUser.lastName}`;

    const orderRef = doc(collection(db, FIRESTORE_COLLECTIONS.ORDERS));
    const newOrder: Order = {
      id: orderRef.id,
      listingId: listing.id,
      listingTitle: listing.title,
      isbn: listing.isbn,
      buyerId: currentUser.uid,
      buyerName,
      sellerId: listing.sellerId,
      sellerName: listing.seller.displayName,
      itemPrice: listing.price,
      shippingMethod,
      shippingCost,
      platformFeePercent: isOnlineOrder ? commissionPct : 0,
      platformFeeAmount,
      sellerPayout,
      totalAmount,
      trackingCode: platformSettings.shippingRates[shippingMethod].tracked
        ? `RBK-${Math.floor(1000000 + Math.random() * 9000000)}IT`
        : undefined,
      escrowStatus: isOnlineOrder ? 'held_in_escrow' : 'hand_completed',
      paymentProvider: 'stripe_connect',
      createdAt: new Date().toISOString(),
    };

    await setDoc(orderRef, newOrder);
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.LISTINGS, listingId), {
      status: 'sold',
    }).catch(() => {});

    setOrders((prev) => [newOrder, ...prev]);
    setListings((prev) =>
      prev.map((l) => (l.id === listingId ? { ...l, status: 'sold' } : l))
    );

    showToast(
      isOnlineOrder
        ? `Ordine confermato! €${totalAmount.toFixed(2)} protetti in Escrow.`
        : 'Scambio a mano prenotato!'
    );

    return newOrder;
  };

  const submitReview = async (orderId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    const reviewerName =
      currentUser.role === 'company'
        ? currentUser.companyName
        : `${currentUser.firstName} ${currentUser.lastName}`;

    const reviewRef = doc(collection(db, FIRESTORE_COLLECTIONS.REVIEWS));
    const newReview: Review = {
      id: reviewRef.id,
      orderId,
      listingId: order.listingId,
      sellerId: order.sellerId,
      reviewerId: currentUser.uid,
      reviewerName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    await setDoc(reviewRef, newReview);
    setReviews((prev) => [newReview, ...prev]);
    showToast('Recensione pubblicata!');
  };

  const upgradeSubscription = async (plan: SubscriptionPlan) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, currentUser.uid), {
      subscriptionPlan: plan,
    });
    setCurrentUser((prev) => (prev ? { ...prev, subscriptionPlan: plan } : null));
    setIsSubModalOpen(false);
    showToast(
      plan === 'free'
        ? 'Piano aggiornato a Base Gratuito.'
        : 'Abbonamento Pro attivato!'
    );
  };

  const updatePlatformSettings = async (patch: Partial<PlatformSettings>) => {
    const next = { ...platformSettings, ...patch };
    await setDoc(
      doc(db, FIRESTORE_COLLECTIONS.PLATFORM_SETTINGS, 'global'),
      next,
      { merge: true }
    );
    setPlatformSettings(next);
    showToast('Impostazioni piattaforma salvate su Firestore!');
  };

  const toggleCompanyVerification = async (uid: string) => {
    const target = users.find((u) => u.uid === uid);
    if (!target) return;
    await updateDoc(doc(db, FIRESTORE_COLLECTIONS.USERS, uid), {
      verifiedCompany: !target.verifiedCompany,
    });
    setUsers((prev) =>
      prev.map((u) =>
        u.uid === uid ? { ...u, verifiedCompany: !u.verifiedCompany } : u
      )
    );
    showToast('Stato verifica azienda aggiornato.');
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setReadLocalNotifIds(combinedNotifications.map((n) => n.id));
    for (const n of notifications.filter((item) => !item.read)) {
      updateDoc(doc(db, FIRESTORE_COLLECTIONS.NOTIFICATIONS, n.id), {
        read: true,
      }).catch(() => {});
    }
  };

  // Su piano gratuito Spark (senza Cloud Functions Blaze), genera in tempo reale
  // avvisi in-app per ogni annuncio salvato tra i preferiti che ha subito un ribasso.
  const derivedPriceDropNotifs: NotificationItem[] = currentUser
    ? listings
        .filter(
          (l) =>
            favorites.includes(l.id) &&
            typeof l.previousPrice === 'number' &&
            l.previousPrice > l.price
        )
        .map((l) => {
          const dropPct = Math.round(
            (((l.previousPrice as number) - l.price) / (l.previousPrice as number)) * 100
          );
          const id = `spark-drop-${l.id}-${l.price}`;
          return {
            id,
            userId: currentUser.uid,
            type: 'price_drop' as const,
            title: `Ribasso -${dropPct}% su "${l.title}"`,
            body: `Prezzo sceso da €${(l.previousPrice as number).toFixed(2)} a €${l.price.toFixed(2)}.`,
            listingId: l.id,
            read: readLocalNotifIds.includes(id),
            emailSent: false,
            createdAt: l.updatedAt,
          };
        })
    : [];

  const combinedNotifications = [
    ...notifications,
    ...derivedPriceDropNotifs.filter(
      (d) => !notifications.some((n) => n.listingId === d.listingId && n.type === 'price_drop')
    ),
  ];

  return (
    <AppContext.Provider
      value={{
        currentUser,
        pendingGoogleUser,
        authLoading,
        users,
        catalog,
        listings,
        favorites,
        chats,
        orders,
        reviews,
        notifications: combinedNotifications,
        platformSettings,
        activePage,
        selectedListingId,
        editingListingId,
        catalogPreset,
        activeChatId,
        isAuthModalOpen,
        isChatOpen,
        isSubModalOpen,
        listingsLoading,
        isDarkMode,
        toggleDarkMode,
        toastMessage,
        setActivePage,
        openListingsWithFilter,
        clearCatalogPreset,
        openListingDetail,
        setEditingListingId,
        setIsAuthModalOpen,
        setIsChatOpen,
        setIsSubModalOpen,
        setActiveChatId,
        showToast,
        loginWithEmail,
        loginWithGoogle,
        registerUser,
        logout,
        toggleFavorite,
        createListing,
        updateListing,
        deleteListing,
        updateListingPrice,
        toggleListingStatus,
        toggleListingFeatured,
        trackContactClick,
        startOrOpenChat,
        sendChatMessage,
        placeOrder,
        submitReview,
        upgradeSubscription,
        updatePlatformSettings,
        toggleCompanyVerification,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
