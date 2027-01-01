"use client";

import { useEffect, useMemo, useState } from "react";
import AmazonButton from "@/components/AmazonButton";
import AmazonProductCard from "@/components/AmazonProductCard";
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

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  heading: string;
}

type ViewMode = "cards" | "table";

export default function AmazonLiveComparisonBlock({
  products,
  heading,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [loading, setLoading] = useState(false);
  const [itemsMap, setItemsMap] = useState<Record<string, AmazonLiveItem>>({});
  const [searchesMap, setSearchesMap] = useState<Record<string, AmazonLiveItem[]>>({});
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, { dimensions: string[]; variations: AmazonLiveVariation[] }>
  >({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  const asinsKey = useMemo(
    () =>
      products
        .map((p) => (p.asinES || "").trim().toUpperCase())
        .filter(Boolean)
        .join(","),
    [products]
  );

  const queriesKey = useMemo(
    () =>
      products
        .map((p) => (p.queryES || "").trim())
        .filter(Boolean)
        .join("||"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) return;
    let active = true;
    const asins = asinsKey ? asinsKey.split(",") : [];
    const searchQueries = queriesKey ? queriesKey.split("||") : [];
    const initialVarAsin = products[0]?.asinES?.trim().toUpperCase() || "";

    setLoading(true);
    fetchAmazonCreatorsBundle({
      asins,
      searchQueries,
      variationAsin: initialVarAsin || undefined,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    })
      .then(async (res) => {
        if (!active) return;
        setItemsMap(res.items);
        setSearchesMap(res.searches);

        const nextVarMap: Record<
          string,
          { dimensions: string[]; variations: AmazonLiveVariation[] }
        > = {};
        if (initialVarAsin && res.variations.length > 0) {
          nextVarMap[initialVarAsin] = {
            dimensions: res.dimensions,
            variations: res.variations,
          };
          setVariationsByAsin(nextVarMap);
          return;
        }

        // If the primary product had no static ASIN, fetch GetVariations for its live resolved ASIN
        const firstProduct = products[0];
        const firstMatched =
          (firstProduct?.asinES ? res.items[firstProduct.asinES.toUpperCase()] : null) ||
          pickPrimaryLiveItem(firstProduct?.queryES ? res.searches[firstProduct.queryES] : []);
        if (firstMatched?.asin) {
          const vRes = await fetchAmazonVariationsForAsin(firstMatched.asin, "ES");
          if (active && vRes.variations.length > 1) {
            setVariationsByAsin({
              [firstMatched.asin]: {
                dimensions: vRes.dimensions,
                variations: vRes.variations,
              },
            });
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [region, asinsKey, queriesKey, products]);

  const resolvedRows = useMemo(() => {
    return products.map((product) => {
      const asinKey = (product.asinES || "").trim().toUpperCase();
      const searchHits = product.queryES ? searchesMap[product.queryES] || [] : [];
      const liveItem =
        region === "ES"
          ? (asinKey ? itemsMap[asinKey] : null) || pickPrimaryLiveItem(searchHits)
          : null;
      const alternatives =
        region === "ES"
          ? searchHits.filter(
              (item) => item.in_stock && !item.is_out_of_stock && item.asin !== liveItem?.asin
            )
          : [];
      const varEntry =
        region === "ES" && liveItem?.asin ? variationsByAsin[liveItem.asin] : undefined;

      return {
        product,
        liveItem,
        alternatives,
        variations: varEntry?.variations || [],
        dimensions: varEntry?.dimensions || [],
      };
    });
  }, [products, itemsMap, searchesMap, variationsByAsin, region]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return "";
    const withPrice = resolvedRows.find((r) => r.liveItem?.price_display && r.liveItem?.fetched_at);
    return withPrice?.liveItem?.fetched_at
      ? formatAmazonFetchedAt(withPrice.liveItem.fetched_at)
      : "";
  }, [resolvedRows, region]);

  if (!products || products.length === 0) return null;

  return (
    <section id="modelos-analizados" className="scroll-mt-28 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
            {heading}
          </h2>
          <p className="text-xs font-semibold text-[#100d0c]/65">
            {region === "ES"
              ? "Datos verificados con Amazon España · Alterna entre tarjetas detalladas o tabla comparativa"
              : "Enlaces directos a Amazon.com (USA y Latinoamérica) · Consulta el precio actualizado en tienda"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Region Selector */}
          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-white p-1 text-[11px] font-bold shadow-xs">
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

          {/* Cards vs Comparison Table Toggle */}
          {products.length > 1 && (
            <div
              role="tablist"
              aria-label="Modo de visualización de modelos"
              className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/12 bg-white p-1 text-xs font-bold shadow-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`rounded-full px-3 py-1.5 transition-colors ${
                  viewMode === "cards"
                    ? "bg-[#c8101a] text-white"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`rounded-full px-3 py-1.5 transition-colors ${
                  viewMode === "table"
                    ? "bg-[#c8101a] text-white"
                    : "text-[#100d0c]/75 hover:text-[#100d0c]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}
        </div>
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {resolvedRows.map((row, idx) => (
            <AmazonProductCard
              key={`${row.product.name}-${idx}`}
              product={row.product}
              index={idx}
              regionOverride={region}
              liveItem={row.liveItem}
              liveAlternatives={row.alternatives}
              liveVariations={row.variations}
              liveDimensions={row.dimensions}
              loadingLive={loading}
              managedLive
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Specs clave</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                    {region === "ES" ? "Amazon.es" : "Amazon.com"}
                  </th>
                  <th className="px-4 py-3.5 text-right font-mono text-xs font-bold uppercase">
                    Oferta
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {resolvedRows.map(({ product, liveItem }, idx) => {
                  const isLiveES = region === "ES" && Boolean(liveItem);
                  const imgUrl = isLiveES
                    ? liveItem?.image_medium_url || liveItem?.image_large_url || null
                    : null;
                  const showPrice = isLiveES && Boolean(liveItem?.price_display);

                  return (
                    <tr key={`${product.name}-${idx}`} className="align-middle hover:bg-[#faf5f2]">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {imgUrl && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                              <img
                                src={imgUrl}
                                alt={liveItem?.title || product.name}
                                loading="lazy"
                                className="h-full w-full object-contain"
                              />
                            </div>
                          )}
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold text-[#100d0c]/55">
                                #{idx + 1}
                              </span>
                              {product.badge && (
                                <span className="rounded-full bg-[#c8101a]/10 px-2 py-0.5 text-[10px] font-bold text-[#c8101a]">
                                  {product.badge}
                                </span>
                              )}
                            </div>
                            <p className="font-black text-[#100d0c]">{product.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[200px] px-4 py-4 text-xs leading-relaxed text-[#100d0c]/80">
                        {product.bestFor}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1">
                          {(product.keySpecs || []).slice(0, 3).map((spec, sIdx) => (
                            <span
                              key={sIdx}
                              className="rounded-md border border-[#100d0c]/10 bg-[#faf5f2] px-2 py-0.5 font-mono text-[11px] text-[#100d0c]/85"
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {showPrice && liveItem ? (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-base font-black text-[#100d0c]">
                                {liveItem.price_display}
                              </span>
                              {typeof liveItem.savings_percentage === "number" &&
                                liveItem.savings_percentage > 0 && (
                                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                                    -{liveItem.savings_percentage}%
                                  </span>
                                )}
                            </div>
                            {liveItem.list_price_display &&
                              liveItem.list_price_display !== liveItem.price_display && (
                                <span className="block font-mono text-[11px] text-[#100d0c]/45 line-through">
                                  {liveItem.list_price_display}
                                </span>
                              )}
                            {liveItem.is_out_of_stock ? (
                              <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                Temporalmente sin stock
                              </span>
                            ) : liveItem.in_stock ? (
                              <span className="inline-block text-[11px] font-bold text-emerald-700">
                                ✓ En stock
                              </span>
                            ) : null}
                          </div>
                        ) : isLiveES && liveItem?.is_out_of_stock ? (
                          <span className="inline-block rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                            Temporalmente sin stock
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#100d0c]/60">
                            Consultar en {region === "ES" ? "Amazon.es" : "Amazon.com"}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <AmazonButton
                          queryES={product.queryES}
                          queryUS={product.queryUS}
                          asinES={liveItem?.asin || product.asinES}
                          asinUS={product.asinUS}
                          directUrl={isLiveES ? liveItem?.detail_page_url : null}
                          regionOverride={region}
                          label="Ver oferta"
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {latestFetchedAt && (
            <p className="font-mono text-[11px] text-[#100d0c]/55">
              Precios y disponibilidad de Amazon.es consultados el {latestFetchedAt}. Los precios
              pueden variar en el momento de la compra.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
