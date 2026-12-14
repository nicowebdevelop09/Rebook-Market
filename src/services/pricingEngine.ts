import { Listing, ListingCondition, ListingQuality } from '../types';

export interface PriceRecommendationResult {
  listPrice: number;
  base50PercentPrice: number;
  marketAveragePrice: number | null;
  activeListingsCount: number;
  soldListingsCount: number;
  recommendedPrice: number;
  savingsPercentVsNew: number;
  // Pro / Subscription gated analytics
  proAnalytics: {
    minMarketPrice: number;
    maxMarketPrice: number;
    medianMarketPrice: number;
    demandScore: number; // 0..100
    avgDaysToSell: number;
    seasonalTrendLabel: string;
    monthlyHistory: Array<{ month: string; avgPrice: number; volume: number }>;
    dynamicSuggestionTip: string;
  };
}

const QUALITY_MULTIPLIER: Record<ListingQuality, number> = {
  'Nuovo sigillato': 0.92,
  'Come nuovo': 0.62,
  'Ottimo - senza scritte': 0.55,
  'Buono - con appunti/sottolineature': 0.5, // Exact 50% baseline for used good condition
  Accettabile: 0.36,
};

/**
 * Pricing Engine di Rebook Market:
 * 1) Regola base: 50% sul prezzo di listino del nuovo per usato in buone condizioni
 *    (modulata in base alla qualità dichiarata o al 92% per il nuovo).
 * 2) Incrocio con la media dei prezzi degli annunci attivi e venduti per lo stesso ISBN.
 * 3) Se sono presenti dati storici/mercato, media pesata 60% regola editoriale + 40% mercato ISBN.
 */
export function calculateRecommendedPrice(params: {
  isbn: string;
  listPrice: number;
  condition: ListingCondition;
  quality: ListingQuality;
  allListings: Listing[];
}): PriceRecommendationResult {
  const { isbn, listPrice, condition, quality, allListings } = params;
  const safeList = Math.max(1, Number(listPrice) || 20);

  const normalizedQuality: ListingQuality =
    condition === 'new' ? 'Nuovo sigillato' : quality;

  const multiplier = QUALITY_MULTIPLIER[normalizedQuality] ?? 0.5;
  const base50PercentPrice = Number((safeList * 0.5).toFixed(2));
  const editorialBaseline = Number((safeList * multiplier).toFixed(2));

  const cleanIsbn = isbn.replace(/[^0-9Xx]/g, '');
  const matchingListings = allListings.filter(
    (l) => l.isbn.replace(/[^0-9Xx]/g, '') === cleanIsbn && l.condition === condition
  );

  const activeMatching = matchingListings.filter(
    (l) => l.status === 'active' || l.status === 'available'
  );
  const soldMatching = matchingListings.filter((l) => l.status === 'sold');

  const prices = matchingListings.map((l) => l.price).sort((a, b) => a - b);
  const marketAveragePrice =
    prices.length > 0
      ? Number((prices.reduce((acc, p) => acc + p, 0) / prices.length).toFixed(2))
      : null;

  const blended =
    marketAveragePrice !== null
      ? editorialBaseline * 0.6 + marketAveragePrice * 0.4
      : editorialBaseline;

  const recommendedPrice = Math.max(1, Math.round(blended * 2) / 2); // Round to nearest €0.50
  const savingsPercentVsNew = Math.max(
    0,
    Math.round(((safeList - recommendedPrice) / safeList) * 100)
  );

  const minMarketPrice = prices.length > 0 ? prices[0] : Number((recommendedPrice * 0.8).toFixed(2));
  const maxMarketPrice =
    prices.length > 0 ? prices[prices.length - 1] : Number((recommendedPrice * 1.25).toFixed(2));
  const medianMarketPrice =
    prices.length > 0
      ? prices[Math.floor(prices.length / 2)]
      : recommendedPrice;

  const demandScore = Math.min(
    98,
    54 + matchingListings.length * 9 + (condition === 'used' ? 12 : 4)
  );
  const avgDaysToSell = Math.max(2, 14 - matchingListings.length * 2);

  const monthlyHistory = [
    { month: 'Lug', avgPrice: Number((recommendedPrice * 0.94).toFixed(2)), volume: 8 },
    { month: 'Ago', avgPrice: Number((recommendedPrice * 1.05).toFixed(2)), volume: 19 },
    { month: 'Set', avgPrice: Number((recommendedPrice * 1.14).toFixed(2)), volume: 42 },
    { month: 'Ott', avgPrice: Number((recommendedPrice * 1.04).toFixed(2)), volume: 27 },
    { month: 'Nov', avgPrice: Number((recommendedPrice * 0.98).toFixed(2)), volume: 15 },
    { month: 'Dic', avgPrice: recommendedPrice, volume: 12 + matchingListings.length },
  ];

  const dynamicSuggestionTip =
    condition === 'used'
      ? `Impostando €${recommendedPrice.toFixed(2)} (-${savingsPercentVsNew}% dal listino) rientri nella fascia con velocità di vendita stimata in ${avgDaysToSell} giorni.`
      : `Per il Nuovo, uno sconto dell'8-10% rispetto al listino (€${recommendedPrice.toFixed(2)}) massimizza la conversione rispetto alle librerie fisiche.`;

  return {
    listPrice: safeList,
    base50PercentPrice,
    marketAveragePrice,
    activeListingsCount: activeMatching.length,
    soldListingsCount: soldMatching.length,
    recommendedPrice,
    savingsPercentVsNew,
    proAnalytics: {
      minMarketPrice,
      maxMarketPrice,
      medianMarketPrice,
      demandScore,
      avgDaysToSell,
      seasonalTrendLabel: 'Alta richiesta scolastica/universitaria',
      monthlyHistory,
      dynamicSuggestionTip,
    },
  };
}
