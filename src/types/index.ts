export type UserRole = 'private' | 'company';

export type SubscriptionPlan = 'free' | 'pro_private' | 'pro_company';

export type BookCategory =
  | 'Scolastica'
  | 'Università'
  | 'Narrativa'
  | 'Saggistica'
  | 'Fumetti & Manga'
  | 'Manuali Professionali'
  | 'Bambini & Ragazzi';

export type ListingCondition = 'new' | 'used';

export type ListingQuality =
  | 'Nuovo sigillato'
  | 'Come nuovo'
  | 'Ottimo - senza scritte'
  | 'Buono - con appunti/sottolineature'
  | 'Accettabile';

export type DeliveryMode = 'hand' | 'shipping' | 'both';

export type ShippingMethodId = 'hand' | 'piego_ordinario' | 'piego_raccomandato' | 'corriere_espresso';

export interface BaseUserProfile {
  uid: string;
  role: UserRole;
  email: string;
  phone: string;
  city: string;
  postalCode: string;
  avatarUrl?: string;
  ratingAvg: number;
  ratingCount: number;
  subscriptionPlan: SubscriptionPlan;
  verifiedCompany: boolean;
  isAdmin: boolean;
  termsAccepted: boolean;
  gdprAccepted: boolean;
  marketingEmailConsent: boolean;
  marketingThirdPartyConsent: boolean;
  createdAt: string;
  savedIsbns: string[];
  preferredCategories: BookCategory[];
}

export interface PrivateUserProfile extends BaseUserProfile {
  role: 'private';
  firstName: string;
  lastName: string;
  birthDate: string; // YYYY-MM-DD
  taxCode: string; // Codice Fiscale
}

export interface CompanyUserProfile extends BaseUserProfile {
  role: 'company';
  companyName: string; // Ragione Sociale
  vatNumber: string; // Partita IVA
  sdiCode: string; // Codice Fiscale / SDI
  legalAddress: string; // Indirizzo sede fisica
  website?: string;
  referentName: string; // Nome referente
}

export type UserProfile = PrivateUserProfile | CompanyUserProfile;

export interface BookCatalogItem {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  editionYear: string;
  category: BookCategory;
  listPrice: number; // Prezzo di listino del nuovo
  coverUrl: string;
  pages?: number;
  language?: string;
  description?: string;
}

export interface ListingSellerSnapshot {
  uid: string;
  displayName: string;
  role: UserRole;
  verifiedCompany: boolean;
  ratingAvg: number;
  ratingCount: number;
  city: string;
  phone: string;
  email: string;
  isPro: boolean;
}

export interface Listing {
  id: string;
  userId: string;
  sellerId: string;
  seller: ListingSellerSnapshot;
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  editionYear: string;
  category: BookCategory;
  condition: ListingCondition;
  quality: ListingQuality;
  listPrice: number;
  price: number;
  previousPrice?: number;
  recommendedPrice: number;
  description: string;
  features: string[]; // e.g., ["Copertina rigida", "Codice digitale intatto", "Senza sottolineature"]
  images: string[];
  city: string;
  postalCode: string;
  distanceKm?: number;
  deliveryMode: DeliveryMode;
  featured: boolean;
  sponsored?: boolean;
  status: 'active' | 'available' | 'sold' | 'suspended';
  viewsCount: number;
  favoritesCount: number;
  contactClicks: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  text: string;
  offerAmount?: number;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingPrice: number;
  participants: [string, string]; // [buyerId, sellerId]
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  lastMessage: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface Order {
  id: string;
  listingId: string;
  listingTitle: string;
  isbn: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  itemPrice: number;
  shippingMethod: ShippingMethodId;
  shippingCost: number;
  platformFeePercent: number;
  platformFeeAmount: number;
  sellerPayout: number;
  totalAmount: number;
  trackingCode?: string;
  escrowStatus: 'held_in_escrow' | 'shipped' | 'delivered_released' | 'hand_completed';
  paymentProvider: 'stripe_connect';
  createdAt: string;
}

export interface Review {
  id: string;
  orderId: string;
  listingId: string;
  sellerId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export interface PlatformSettings {
  commissionPercent: number; // Configurable by Admin (e.g., 7.5%)
  featuredListingPrice: number;
  proPrivateMonthlyPrice: number;
  proCompanyMonthlyPrice: number;
  shippingRates: Record<
    ShippingMethodId,
    { label: string; cost: number; eta: string; tracked: boolean }
  >;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'price_drop' | 'chat' | 'order' | 'suggestion' | 'review';
  title: string;
  body: string;
  listingId?: string;
  read: boolean;
  emailSent: boolean;
  createdAt: string;
}

export interface FilterState {
  query: string;
  category: BookCategory | 'Tutte';
  condition: 'all' | 'new' | 'used';
  sellerRole: 'all' | 'private' | 'company';
  quality: ListingQuality | 'Tutte';
  minPrice: string;
  maxPrice: string;
  city: string;
  maxDistanceKm: number;
  deliveryMode: 'all' | 'hand' | 'shipping';
  sortBy: 'featured' | 'newest' | 'price_asc' | 'price_desc';
}
