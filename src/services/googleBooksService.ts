import { BookCatalogItem, BookCategory } from '../types';

export interface GoogleBookResult extends BookCatalogItem {
  source: 'google_books' | 'open_library' | 'apple_books' | 'crossref';
  hasListPrice: boolean;
}

const GOOGLE_BOOKS_API_KEY = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY || '';

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
    categories?: string[];
    language?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    industryIdentifiers?: Array<{
      type: string;
      identifier: string;
    }>;
  };
  saleInfo?: {
    listPrice?: { amount?: number; currencyCode?: string };
    retailPrice?: { amount?: number; currencyCode?: string };
  };
}

export function cleanIsbn(raw: string): string {
  return raw.replace(/[^0-9Xx]/g, '').toUpperCase();
}

export function isCompleteIsbn(raw: string): boolean {
  const cleaned = cleanIsbn(raw);
  return /^\d{13}$/.test(cleaned) || /^\d{9}[\dX]$/.test(cleaned);
}

export function isLikelyIsbnInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const cleaned = cleanIsbn(trimmed);
  return /^[0-9-\s]{9,17}[0-9Xx]?$/.test(trimmed) && cleaned.length >= 10;
}

function mapCategory(rawCategories?: string[], title?: string): BookCategory {
  const joined = `${(rawCategories || []).join(' ')} ${title || ''}`.toLowerCase();

  if (/(manga|comics|graphic novel|fumett|one piece|naruto)/.test(joined)) {
    return 'Fumetti & Manga';
  }
  if (/(juvenile|children|ragazzi|bambini|young adult)/.test(joined)) {
    return 'Bambini & Ragazzi';
  }
  if (/(liceo|scolast|matematic\.blu|zanichelli|grammatica|antologia|latino|greco|scuola)/.test(joined)) {
    return 'Scolastica';
  }
  if (/(universit|diritto|medicina|analisi matematica|ingegneria|economia|giurisprudenza|manuale)/.test(joined)) {
    return 'Università';
  }
  if (/(computer|programming|software|architecture|engineering|business|design|technology)/.test(joined)) {
    return 'Manuali Professionali';
  }
  if (/(fiction|romanzo|narrativa|literature|thriller|fantasy|poetry|letteratura)/.test(joined)) {
    return 'Narrativa';
  }
  if (/(history|philosophy|psychology|science|biography|saggistica|social|storia|filosofia)/.test(joined)) {
    return 'Saggistica';
  }
  return 'Saggistica';
}

function normalizeHttps(url?: string): string {
  if (!url) return '';
  return url.replace(/^http:\/\//i, 'https://');
}

function extractIsbn(
  identifiers?: Array<{ type: string; identifier: string }>,
  fallbackIsbn = ''
): string {
  if (!identifiers || identifiers.length === 0) return fallbackIsbn;
  const isbn13 = identifiers.find((i) => i.type === 'ISBN_13')?.identifier;
  if (isbn13) return cleanIsbn(isbn13);
  const isbn10 = identifiers.find((i) => i.type === 'ISBN_10')?.identifier;
  if (isbn10) return cleanIsbn(isbn10);
  return fallbackIsbn;
}

function mapGoogleVolume(vol: GoogleBooksVolume, fallbackIsbn = ''): GoogleBookResult | null {
  const info = vol.volumeInfo;
  if (!info?.title) return null;

  const fullTitle = info.subtitle ? `${info.title} — ${info.subtitle}` : info.title;
  const isbn = extractIsbn(info.industryIdentifiers, fallbackIsbn);
  const priceAmount =
    vol.saleInfo?.listPrice?.amount ?? vol.saleInfo?.retailPrice?.amount;

  return {
    isbn: isbn || vol.id,
    title: fullTitle,
    author: info.authors?.join(', ') || 'Autore non specificato',
    publisher: info.publisher || '',
    editionYear: info.publishedDate ? info.publishedDate.slice(0, 4) : '',
    category: mapCategory(info.categories, fullTitle),
    listPrice: typeof priceAmount === 'number' && priceAmount > 0 ? priceAmount : 0,
    hasListPrice: typeof priceAmount === 'number' && priceAmount > 0,
    coverUrl: normalizeHttps(info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail),
    pages: info.pageCount,
    language: info.language?.toUpperCase() || 'IT',
    description: info.description
      ? info.description.slice(0, 480) + (info.description.length > 480 ? '...' : '')
      : undefined,
    source: 'google_books',
  };
}

async function fetchGoogleVolumes(
  query: string,
  langRestrict?: string
): Promise<GoogleBooksVolume[]> {
  try {
    const langParam = langRestrict
      ? `&langRestrict=${encodeURIComponent(langRestrict)}`
      : '';
    const keyParam = GOOGLE_BOOKS_API_KEY
      ? `&key=${encodeURIComponent(GOOGLE_BOOKS_API_KEY)}`
      : '';
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(
      query
    )}${langParam}${keyParam}&maxResults=6`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: GoogleBooksVolume[] };
    return data.items || [];
  } catch {
    return [];
  }
}

async function fetchOpenLibraryByIsbn(isbn: string): Promise<GoogleBookResult[]> {
  const results: GoogleBookResult[] = [];
  try {
    const key = `ISBN:${isbn}`;
    const url = `https://openlibrary.org/api/books?bibkeys=${encodeURIComponent(
      key
    )}&format=json&jscmd=data`;
    const res = await fetch(url);
    if (res.ok) {
      const data = (await res.json()) as Record<
        string,
        {
          title?: string;
          authors?: Array<{ name: string }>;
          publishers?: Array<{ name: string }>;
          publish_date?: string;
          number_of_pages?: number;
          subjects?: Array<{ name: string }>;
          cover?: { medium?: string; large?: string; small?: string };
        }
      >;
      const book = data[key];
      if (book?.title) {
        const yearMatch = book.publish_date?.match(/\d{4}/);
        results.push({
          isbn,
          title: book.title,
          author: book.authors?.map((a) => a.name).join(', ') || 'Autore non specificato',
          publisher: book.publishers?.[0]?.name || '',
          editionYear: yearMatch ? yearMatch[0] : book.publish_date || '',
          category: mapCategory(
            book.subjects?.map((s) => s.name),
            book.title
          ),
          listPrice: 0,
          hasListPrice: false,
          coverUrl: normalizeHttps(
            book.cover?.large || book.cover?.medium || book.cover?.small || ''
          ),
          pages: book.number_of_pages,
          source: 'open_library',
        });
      }
    }
  } catch {
    // ignore
  }

  if (results.length > 0) return results;

  // Fallback sul motore Search di Open Library per ISBN (trova edizioni non mappate in api/books)
  try {
    const searchUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(
      isbn
    )}&fields=key,title,author_name,first_publish_year,publisher,isbn,cover_i,subject&limit=4`;
    const res = await fetch(searchUrl);
    if (res.ok) {
      const data = (await res.json()) as {
        docs?: Array<{
          title?: string;
          author_name?: string[];
          first_publish_year?: number;
          publisher?: string[];
          isbn?: string[];
          cover_i?: number;
          subject?: string[];
        }>;
      };
      for (const d of data.docs || []) {
        if (!d.title) continue;
        results.push({
          isbn,
          title: d.title,
          author: d.author_name?.join(', ') || 'Autore non specificato',
          publisher: d.publisher?.[0] || '',
          editionYear: d.first_publish_year ? String(d.first_publish_year) : '',
          category: mapCategory(d.subject, d.title),
          listPrice: 0,
          hasListPrice: false,
          coverUrl: d.cover_i
            ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
            : '',
          source: 'open_library',
        });
      }
    }
  } catch {
    // ignore
  }

  return results;
}

async function searchOpenLibraryByText(query: string): Promise<GoogleBookResult[]> {
  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(
      query
    )}&fields=key,title,author_name,first_publish_year,publisher,isbn,cover_i,subject&limit=6`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      docs?: Array<{
        key: string;
        title?: string;
        author_name?: string[];
        first_publish_year?: number;
        publisher?: string[];
        isbn?: string[];
        cover_i?: number;
        subject?: string[];
      }>;
    };

    return (data.docs || [])
      .filter((d) => Boolean(d.title))
      .map((d) => {
        const isbn13 = d.isbn?.find((code) => /^\d{13}$/.test(code));
        const isbnAny = isbn13 || d.isbn?.[0] || '';
        return {
          isbn: isbnAny,
          title: d.title || '',
          author: d.author_name?.join(', ') || 'Autore non specificato',
          publisher: d.publisher?.[0] || '',
          editionYear: d.first_publish_year ? String(d.first_publish_year) : '',
          category: mapCategory(d.subject, d.title),
          listPrice: 0,
          hasListPrice: false,
          coverUrl: d.cover_i
            ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`
            : '',
          source: 'open_library' as const,
        };
      });
  } catch {
    return [];
  }
}

interface AppleBookItem {
  trackName?: string;
  artistName?: string;
  price?: number;
  currency?: string;
  artworkUrl100?: string;
  releaseDate?: string;
  genres?: string[];
  description?: string;
}

async function searchAppleBooks(queryOrIsbn: string, isIsbn: boolean): Promise<GoogleBookResult[]> {
  try {
    const url = isIsbn
      ? `https://itunes.apple.com/lookup?isbn=${encodeURIComponent(queryOrIsbn)}&country=it`
      : `https://itunes.apple.com/search?term=${encodeURIComponent(
          queryOrIsbn
        )}&media=ebook&country=it&limit=5`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: AppleBookItem[] };
    return (data.results || [])
      .filter((item) => Boolean(item.trackName))
      .map((item) => {
        const cleanDesc = item.description
          ? item.description.replace(/<[^>]+>/g, '').slice(0, 480)
          : undefined;
        return {
          isbn: isIsbn ? queryOrIsbn : '',
          title: item.trackName || '',
          author: item.artistName || 'Autore non specificato',
          publisher: '',
          editionYear: item.releaseDate ? item.releaseDate.slice(0, 4) : '',
          category: mapCategory(item.genres, item.trackName),
          listPrice: typeof item.price === 'number' && item.price > 0 ? item.price : 0,
          hasListPrice: typeof item.price === 'number' && item.price > 0,
          coverUrl: normalizeHttps(item.artworkUrl100?.replace('100x100bb', '400x400bb')),
          description: cleanDesc,
          source: 'apple_books' as const,
        };
      });
  } catch {
    return [];
  }
}

async function searchCrossRefByIsbn(isbn: string): Promise<GoogleBookResult[]> {
  try {
    const url = `https://api.crossref.org/works?filter=isbn:${encodeURIComponent(
      isbn
    )}&rows=3`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      message?: {
        items?: Array<{
          title?: string[];
          author?: Array<{ given?: string; family?: string }>;
          publisher?: string;
          created?: { 'date-parts'?: number[][] };
        }>;
      };
    };
    return (data.message?.items || [])
      .filter((item) => Boolean(item.title?.[0]))
      .map((item) => {
        const authors =
          item.author
            ?.map((a) => [a.given, a.family].filter(Boolean).join(' '))
            .filter(Boolean)
            .join(', ') || 'Autore non specificato';
        const year = item.created?.['date-parts']?.[0]?.[0];
        return {
          isbn,
          title: item.title?.[0] || '',
          author: authors,
          publisher: item.publisher || '',
          editionYear: year ? String(year) : '',
          category: mapCategory(undefined, item.title?.[0]),
          listPrice: 0,
          hasListPrice: false,
          coverUrl: '',
          source: 'crossref' as const,
        };
      });
  } catch {
    return [];
  }
}

function deduplicateResults(items: GoogleBookResult[]): GoogleBookResult[] {
  const seen = new Set<string>();
  const out: GoogleBookResult[] = [];
  for (const item of items) {
    const key = `${item.title.toLowerCase().slice(0, 35)}::${item.author.toLowerCase().slice(0, 20)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/**
 * Ricerca multi-sorgente per ISBN-10, ISBN-13, Titolo o Autore:
 * 1) Google Books API
 * 2) Open Library (Editions API + Search API)
 * 3) Apple Books / iTunes Italia (con prezzi EUR reali e copertine)
 * 4) CrossRef Academic (testi universitari e monografie)
 */
export async function searchBooksOnline(rawInput: string): Promise<GoogleBookResult[]> {
  const trimmed = rawInput.trim();
  if (!trimmed) return [];

  if (isCompleteIsbn(trimmed)) {
    const cleaned = cleanIsbn(trimmed);

    const [gbIsbn, olResults, appleResults, crossRefResults] = await Promise.all([
      fetchGoogleVolumes(`isbn:${cleaned}`).then((vols) =>
        vols
          .map((v) => mapGoogleVolume(v, cleaned))
          .filter((item): item is GoogleBookResult => item !== null)
      ),
      fetchOpenLibraryByIsbn(cleaned),
      searchAppleBooks(cleaned, true),
      searchCrossRefByIsbn(cleaned),
    ]);

    let combined = deduplicateResults([
      ...gbIsbn,
      ...appleResults,
      ...olResults,
      ...crossRefResults,
    ]);

    if (combined.length === 0) {
      const gbBroad = (await fetchGoogleVolumes(cleaned))
        .map((v) => mapGoogleVolume(v, cleaned))
        .filter((item): item is GoogleBookResult => item !== null);
      combined = deduplicateResults(gbBroad);
    }

    return combined;
  }

  // Ricerca testuale per titolo o autore su tutte le sorgenti in parallelo
  const [gbIt, olText, appleText] = await Promise.all([
    fetchGoogleVolumes(trimmed, 'it').then((vols) =>
      vols
        .map((v) => mapGoogleVolume(v))
        .filter((item): item is GoogleBookResult => item !== null)
    ),
    searchOpenLibraryByText(trimmed),
    searchAppleBooks(trimmed, false),
  ]);

  let combined = deduplicateResults([...gbIt, ...appleText, ...olText]);

  if (combined.length === 0) {
    const gbGlobal = (await fetchGoogleVolumes(trimmed))
      .map((v) => mapGoogleVolume(v))
      .filter((item): item is GoogleBookResult => item !== null);
    combined = deduplicateResults(gbGlobal);
  }

  return combined;
}
