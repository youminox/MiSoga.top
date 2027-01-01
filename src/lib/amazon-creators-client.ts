import { AMAZON_TAG_ES, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  live: boolean;
  country: AmazonRegion;
  partnerTag: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
  partnerTag?: string;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_QUERIES_PER_BUNDLE = 6;
const MAX_ASINS_PER_BUNDLE = 10;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveItem>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inflightRequests = new Map<string, Promise<AmazonBundleResult>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function fetchSingleBundleChunk(
  country: AmazonRegion,
  partnerTag: string,
  asins: string[],
  searchQueries: string[],
  variationAsin: string
): Promise<AmazonBundleResult> {
  const key = JSON.stringify({
    c: country,
    t: partnerTag,
    a: [...asins].sort(),
    q: [...searchQueries].sort(),
    v: variationAsin,
  });

  const existing = inflightRequests.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResult> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country,
          partner_tag: partnerTag,
          asins,
          search_queries: searchQueries,
          variation_asin: variationAsin || undefined,
        }),
      });

      if (!res.ok) {
        return {
          live: false,
          country,
          partnerTag,
          items: {},
          searches: {},
          dimensions: [],
          variations: [],
          reason: `http_${res.status}`,
        };
      }

      const data = await res.json();
      const items: Record<string, AmazonLiveItem> =
        data?.items && typeof data.items === "object" ? data.items : {};
      const searches: Record<string, AmazonLiveItem[]> =
        data?.searches && typeof data.searches === "object" ? data.searches : {};
      const dimensions: string[] = Array.isArray(data?.dimensions) ? data.dimensions : [];
      const variations: AmazonLiveVariation[] = Array.isArray(data?.variations)
        ? data.variations
        : [];

      for (const [asin, item] of Object.entries(items)) {
        if (item?.asin) {
          setCached(itemCache, `${country}:${partnerTag}:${asin.toUpperCase()}`, item);
        }
      }
      for (const [q, results] of Object.entries(searches)) {
        if (Array.isArray(results)) {
          setCached(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`, results);
          for (const item of results) {
            if (item?.asin) {
              setCached(itemCache, `${country}:${partnerTag}:${item.asin.toUpperCase()}`, item);
            }
          }
        }
      }
      if (variationAsin && ASIN_RE.test(variationAsin)) {
        setCached(variationCache, `${country}:${partnerTag}:${variationAsin}`, {
          dimensions,
          variations,
        });
      }

      const hasAnyLive =
        Boolean(data?.live) &&
        (Object.keys(items).length > 0 ||
          Object.values(searches).some((arr) => Array.isArray(arr) && arr.length > 0) ||
          variations.length > 0);

      return {
        live: hasAnyLive,
        country,
        partnerTag,
        items,
        searches,
        dimensions,
        variations,
        reason: data?.reason,
      };
    } catch {
      return {
        live: false,
        country,
        partnerTag,
        items: {},
        searches: {},
        dimensions: [],
        variations: [],
        reason: "network_error",
      };
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}

/**
 * Fetches live Amazon Creators API data (ES only in Strict Hybrid Mode),
 * deduplicating concurrent requests, caching results in memory, and chunking
 * up to 6 search_queries and 10 asins per bundle call.
 */
export async function fetchAmazonCreatorsBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonRegion = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  // Strict Hybrid Mode: Creators API live feed is active for Amazon.es only.
  if (country !== "ES") {
    return {
      live: false,
      country,
      partnerTag,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
      reason: "region_non_es",
    };
  }

  const cleanAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const cleanQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );
  const cleanVarAsin = String(req.variationAsin || "")
    .trim()
    .toUpperCase();
  const validVarAsin = ASIN_RE.test(cleanVarAsin) ? cleanVarAsin : "";

  const mergedItems: Record<string, AmazonLiveItem> = {};
  const mergedSearches: Record<string, AmazonLiveItem[]> = {};
  let mergedDimensions: string[] = [];
  let mergedVariations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const hit = getCached(itemCache, `${country}:${partnerTag}:${asin}`);
    if (hit) mergedItems[asin] = hit;
    else missingAsins.push(asin);
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const hit = getCached(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`);
    if (hit) mergedSearches[q] = hit;
    else missingQueries.push(q);
  }

  let needVarAsin = "";
  if (validVarAsin) {
    const hit = getCached(variationCache, `${country}:${partnerTag}:${validVarAsin}`);
    if (hit) {
      mergedDimensions = hit.dimensions;
      mergedVariations = hit.variations;
    } else {
      needVarAsin = validVarAsin;
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVarAsin) {
    const hasAny =
      Object.keys(mergedItems).length > 0 ||
      Object.values(mergedSearches).some((arr) => arr.length > 0) ||
      mergedVariations.length > 0;
    return {
      live: hasAny,
      country,
      partnerTag,
      items: mergedItems,
      searches: mergedSearches,
      dimensions: mergedDimensions,
      variations: mergedVariations,
    };
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_BUNDLE);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_BUNDLE);
  const totalChunks = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

  const chunkPromises: Promise<AmazonBundleResult>[] = [];
  for (let i = 0; i < totalChunks; i++) {
    chunkPromises.push(
      fetchSingleBundleChunk(
        country,
        partnerTag,
        asinChunks[i] || [],
        queryChunks[i] || [],
        i === 0 ? needVarAsin : ""
      )
    );
  }

  const results = await Promise.all(chunkPromises);
  let reason: string | undefined;

  for (const r of results) {
    Object.assign(mergedItems, r.items);
    Object.assign(mergedSearches, r.searches);
    if (r.variations.length > 0) {
      mergedVariations = r.variations;
      mergedDimensions = r.dimensions;
    }
    if (!reason && r.reason) reason = r.reason;
  }

  const hasAnyLive =
    Object.keys(mergedItems).length > 0 ||
    Object.values(mergedSearches).some((arr) => arr.length > 0) ||
    mergedVariations.length > 0;

  return {
    live: hasAnyLive,
    country,
    partnerTag,
    items: mergedItems,
    searches: mergedSearches,
    dimensions: mergedDimensions,
    variations: mergedVariations,
    reason: hasAnyLive ? undefined : reason,
  };
}

export async function fetchAmazonVariationsForAsin(
  parentAsin: string,
  country: AmazonRegion = "ES"
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  if (country !== "ES") return { dimensions: [], variations: [] };
  const asin = String(parentAsin || "").trim().toUpperCase();
  if (!ASIN_RE.test(asin)) return { dimensions: [], variations: [] };

  const res = await fetchAmazonCreatorsBundle({
    variationAsin: asin,
    country: "ES",
    partnerTag: AMAZON_TAG_ES,
  });
  return { dimensions: res.dimensions, variations: res.variations };
}

export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}

export function pickPrimaryLiveItem(
  results: AmazonLiveItem[] | undefined
): AmazonLiveItem | null {
  if (!Array.isArray(results) || results.length === 0) return null;
  const inStockWithPrice = results.find(
    (item) => item.in_stock && !item.is_out_of_stock && Boolean(item.price_display)
  );
  if (inStockWithPrice) return inStockWithPrice;
  const inStock = results.find((item) => item.in_stock && !item.is_out_of_stock);
  return inStock || results[0];
}
