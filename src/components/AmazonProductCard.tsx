"use client";

import { useEffect, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import {
  AMAZON_TAG_ES,
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonCreatorsBundle,
  fetchAmazonVariationsForAsin,
  formatAmazonFetchedAt,
  pickPrimaryLiveItem,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/types";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  regionOverride?: AmazonRegion;
  liveItem?: AmazonLiveItem | null;
  liveAlternatives?: AmazonLiveItem[];
  liveVariations?: AmazonLiveVariation[];
  liveDimensions?: string[];
  loadingLive?: boolean;
  managedLive?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  regionOverride,
  liveItem: externalLiveItem,
  liveAlternatives: externalAlternatives,
  liveVariations: externalVariations,
  liveDimensions: externalDimensions,
  loadingLive: externalLoading = false,
  managedLive = false,
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveItem | null>(null);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveItem[]>([]);
  const [selfVariations, setSelfVariations] = useState<AmazonLiveVariation[]>([]);
  const [selfDimensions, setSelfDimensions] = useState<string[]>([]);
  const [selfLoading, setSelfLoading] = useState(false);
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const region = regionOverride || detectedRegion;

  useEffect(() => {
    if (regionOverride) return;
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionOverride]);

  useEffect(() => {
    if (managedLive || region !== "ES") return;
    let active = true;
    setSelfLoading(true);
    fetchAmazonCreatorsBundle({
      asins: product.asinES ? [product.asinES] : [],
      searchQueries: product.queryES ? [product.queryES] : [],
      variationAsin: product.asinES,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    })
      .then(async (res) => {
        if (!active) return;
        const matched =
          (product.asinES ? res.items[product.asinES.toUpperCase()] : null) ||
          pickPrimaryLiveItem(res.searches[product.queryES]);
        setSelfLiveItem(matched);
        const rawAlts = res.searches[product.queryES] || [];
        setSelfAlternatives(
          rawAlts.filter(
            (item) => item.in_stock && !item.is_out_of_stock && item.asin !== matched?.asin
          )
        );
        if (res.variations.length > 0) {
          setSelfVariations(res.variations);
          setSelfDimensions(res.dimensions);
        } else if (matched?.asin) {
          const vRes = await fetchAmazonVariationsForAsin(matched.asin, "ES");
          if (active && vRes.variations.length > 1) {
            setSelfVariations(vRes.variations);
            setSelfDimensions(vRes.dimensions);
          }
        }
      })
      .finally(() => {
        if (active) setSelfLoading(false);
      });
    return () => {
      active = false;
    };
  }, [managedLive, region, product.asinES, product.queryES]);

  const liveItem = managedLive ? externalLiveItem ?? null : selfLiveItem;
  const alternatives = managedLive ? externalAlternatives || [] : selfAlternatives;
  const variations = managedLive ? externalVariations || [] : selfVariations;
  const dimensions = managedLive ? externalDimensions || [] : selfDimensions;
  const loadingLive = managedLive ? externalLoading : selfLoading;

  const activeVariation =
    region === "ES" && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  const isLiveES = region === "ES" && Boolean(liveItem);

  const activeImageUrl =
    region === "ES"
      ? activeVariation?.image_url ||
        liveItem?.image_large_url ||
        liveItem?.image_medium_url ||
        null
      : null;

  const activePriceDisplay = isLiveES
    ? activeVariation
      ? activeVariation.price_display
      : liveItem?.price_display || null
    : null;

  const activeListPriceDisplay = isLiveES
    ? activeVariation
      ? activeVariation.list_price_display
      : liveItem?.list_price_display || null
    : null;

  const activeSavingsPct = isLiveES
    ? activeVariation
      ? activeVariation.savings_percentage
      : liveItem?.savings_percentage ?? null
    : null;

  const activeInStock = isLiveES
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;

  const activeOutOfStock = isLiveES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const activeDirectUrl = isLiveES
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  const activeAsinES = isLiveES
    ? activeVariation?.asin || liveItem?.asin || product.asinES
    : product.asinES;

  const showLivePriceBlock = isLiveES && Boolean(activePriceDisplay);
  const formattedTimestamp = showLivePriceBlock
    ? formatAmazonFetchedAt(liveItem?.fetched_at)
    : "";

  const inStockAlternatives = alternatives
    .filter((alt) => alt.in_stock && !alt.is_out_of_stock && alt.asin !== activeAsinES)
    .slice(0, 3);

  useEffect(() => {
    setImgFailed(false);
  }, [activeImageUrl]);

  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/35 hover:shadow-lg sm:p-7">
      {/* Top Row: Image Frame (when ES live photo available) + Title/Badges + Region Switcher */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {activeImageUrl && !imgFailed && (
          <a
            href={activeDirectUrl || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="mx-auto flex h-44 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-xs transition-transform duration-300 group-hover:scale-[1.02] sm:mx-0 sm:h-40 sm:w-40"
          >
            <img
              src={activeImageUrl}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {typeof index === "number" && (
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#100d0c] font-mono text-xs font-bold text-[#ece0d8]">
                  #{index + 1}
                </span>
              )}
              {product.badge && (
                <span className="inline-flex rounded-full bg-[#c8101a]/10 px-3 py-1 text-xs font-bold text-[#c8101a]">
                  {product.badge}
                </span>
              )}
              {product.category && (
                <span className="inline-flex rounded-full bg-[#ece0d8]/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#100d0c]/80">
                  {product.category}
                </span>
              )}
            </div>

            {!regionOverride && (
              <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-[#ece0d8]/70 p-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setUserAmazonRegion("ES")}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    region === "ES"
                      ? "bg-[#100d0c] text-[#ece0d8]"
                      : "text-[#100d0c]/70 hover:text-[#100d0c]"
                  }`}
                >
                  🇪🇸 ES
                </button>
                <button
                  type="button"
                  onClick={() => setUserAmazonRegion("US")}
                  className={`rounded-full px-2.5 py-1 transition-colors ${
                    region === "US"
                      ? "bg-[#100d0c] text-[#ece0d8]"
                      : "text-[#100d0c]/70 hover:text-[#100d0c]"
                  }`}
                >
                  🌎 US·LATAM
                </button>
              </div>
            )}
          </div>

          <h3 className="text-xl font-black tracking-tight text-[#100d0c] sm:text-2xl">
            {product.name}
          </h3>
          <p className="text-sm font-semibold text-[#0a2a9c]">
            Ideal para:{" "}
            <span className="font-semibold text-[#100d0c]/80">{product.bestFor}</span>
          </p>

          {/* Strict Hybrid Mode: Live Amazon.es Price, Discount & Stock */}
          {region === "ES" && loadingLive && !liveItem && (
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-block h-5 w-24 animate-pulse rounded-full bg-[#ece0d8]" />
              <span className="font-mono text-[11px] text-[#100d0c]/55">
                Consultando disponibilidad en Amazon.es...
              </span>
            </div>
          )}

          {showLivePriceBlock && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="font-mono text-2xl font-black tracking-tight text-[#100d0c]">
                {activePriceDisplay}
              </span>
              {activeListPriceDisplay && activeListPriceDisplay !== activePriceDisplay && (
                <span className="font-mono text-sm text-[#100d0c]/50 line-through">
                  {activeListPriceDisplay}
                </span>
              )}
              {typeof activeSavingsPct === "number" && activeSavingsPct > 0 && (
                <span className="inline-flex rounded-full bg-emerald-600 px-2.5 py-0.5 font-mono text-xs font-black text-white">
                  -{activeSavingsPct}%
                </span>
              )}
              {activeInStock && !activeOutOfStock && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-600/20">
                  ✓ En stock
                </span>
              )}
            </div>
          )}

          {isLiveES && activeOutOfStock && (
            <div className="mt-2 rounded-2xl border border-amber-400/60 bg-amber-50 p-3.5 text-amber-950">
              <p className="text-xs font-black uppercase tracking-wide text-amber-900">
                ⚠ Temporalmente sin stock en Amazon.es
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/85">
                Esta variante no tiene disponibilidad inmediata ahora mismo.
                {inStockAlternatives.length > 0
                  ? " Aquí tienes alternativas verificadas en stock:"
                  : " Puedes comprobar si hay reposición o vendedores externos en Amazon.es."}
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {inStockAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={
                        alt.detail_page_url ||
                        `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`
                      }
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="flex items-center gap-2.5 rounded-xl border border-amber-300/60 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                    >
                      {(alt.image_medium_url || alt.image_large_url) && (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#100d0c]/10 bg-white p-1">
                          <img
                            src={alt.image_medium_url || alt.image_large_url || ""}
                            alt={alt.title || "Alternativa en stock"}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-bold leading-snug text-[#100d0c]">
                          {alt.title || alt.asin}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          {alt.price_display && (
                            <span className="font-mono text-xs font-black text-[#100d0c]">
                              {alt.price_display}
                            </span>
                          )}
                          <span className="text-[10px] font-bold text-emerald-700">
                            ✓ En stock
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Interactive GetVariations Selector */}
          {region === "ES" && variations.length > 1 && (
            <div className="pt-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/65">
                {dimensions.length > 0
                  ? `Variantes (${dimensions.join(" / ")})`
                  : "Elige variante en Amazon.es"}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const isSelected = activeAsinES === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-all ${
                        isSelected
                          ? "border-[#100d0c] bg-[#100d0c] text-[#ece0d8]"
                          : "border-[#100d0c]/15 bg-[#faf5f2] text-[#100d0c] hover:border-[#c8101a]"
                      } ${v.is_out_of_stock ? "opacity-60" : ""}`}
                    >
                      <span className="max-w-[160px] truncate">{v.label}</span>
                      {v.price_display && (
                        <span
                          className={`font-mono text-[11px] ${
                            isSelected ? "text-[#ece0d8]/85" : "text-[#100d0c]/65"
                          }`}
                        >
                          {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec, idx) => (
            <span
              key={idx}
              className="rounded-lg border border-[#100d0c]/10 bg-[#faf5f2] px-2.5 py-1 font-mono text-xs text-[#100d0c]/85"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      <p className="mt-4 text-[15px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-900/10 bg-emerald-50/60 p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-900">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.pros || []).map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-emerald-700">+</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#c8101a]/15 bg-[#c8101a]/[0.04] p-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
            {(product.cons || []).map((con, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 font-black text-[#c8101a]">−</span>
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <div className="space-y-0.5">
          <span className="block text-xs font-semibold text-[#100d0c]/60">
            Enlace verificado de afiliado Amazon · Sin coste extra para ti
          </span>
          {showLivePriceBlock && formattedTimestamp && (
            <span className="block font-mono text-[10px] text-[#100d0c]/50">
              Precio y disponibilidad en Amazon.es a {formattedTimestamp} (pueden variar).
            </span>
          )}
        </div>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeAsinES}
          asinUS={product.asinUS}
          directUrl={activeDirectUrl}
          regionOverride={region}
          label={showLivePriceBlock ? "Ver oferta en Amazon" : "Consultar precio en Amazon"}
        />
      </div>
    </article>
  );
}
