"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
  formatAmazonFetchedAt,
  pickPrimaryLiveItem,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface StarRopeProduct {
  id: string;
  name: string;
  badge: string;
  discipline: string;
  highlight: string;
  queryES: string;
  queryUS: string;
  guideSlug: string;
}

const STAR_PRODUCTS: StarRopeProduct[] = [
  {
    id: "picsil-bee-rope",
    name: "Picsil Bee Rope",
    badge: "Top Velocidad · CrossFit",
    discipline: "Double unders y competición",
    highlight: "Mangos ligeros con doble rodamiento rápido y cable de acero recubierto de 2 mm.",
    queryES: "Picsil Bee Rope comba velocidad",
    queryUS: "Picsil Bee jump rope speed",
    guideSlug: "picsil-bee-rope",
  },
  {
    id: "velites-earth-2-0",
    name: "Velites Earth 2.0",
    badge: "Mejor Modular Lastrada",
    discipline: "CrossFit híbrido y fuerza",
    highlight: "Chasis de aluminio aeroespacial con cables intercambiables y lastres internos.",
    queryES: "Velites Earth 2.0 comba",
    queryUS: "Velites Earth 2.0 jump rope",
    guideSlug: "velites-earth-2-0",
  },
  {
    id: "crossrope-get-lean",
    name: "Crossrope Get Lean Set",
    badge: "Referencia HIIT Lastrado",
    discipline: "Cardio metabólico y quema grasa",
    highlight: "Sistema Fast-Clip con cables lastrados de 1/4 lb y 1/2 lb para cambio en 3 s.",
    queryES: "Crossrope Get Lean Set",
    queryUS: "Crossrope Get Lean Set",
    guideSlug: "crossrope-get-lean-set",
  },
  {
    id: "renpho-rq008",
    name: "RENPHO Smart Rope R-Q008",
    badge: "Mejor Inteligente con App",
    discipline: "Cardio en casa y seguimiento",
    highlight: "Sensores magnéticos Hall, pantalla LCD en mango y sincronización Bluetooth.",
    queryES: "RENPHO cuerda saltar inteligente R-Q008",
    queryUS: "RENPHO smart jump rope R-Q008",
    guideSlug: "renpho-smart-jump-rope-r-q008",
  },
];

export default function AmazonHomeShowcase({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [searchesMap, setSearchesMap] = useState<Record<string, AmazonLiveItem[]>>({});
  const [loading, setLoading] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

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

  useEffect(() => {
    if (region !== "ES") return;
    let active = true;
    setLoading(true);
    fetchAmazonCreatorsBundle({
      searchQueries: STAR_PRODUCTS.map((p) => p.queryES),
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    })
      .then((res) => {
        if (!active) return;
        setSearchesMap(res.searches);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [region]);

  const cards = useMemo(() => {
    return STAR_PRODUCTS.map((prod) => {
      const liveItem =
        region === "ES" ? pickPrimaryLiveItem(searchesMap[prod.queryES]) : null;
      return { prod, liveItem };
    });
  }, [region, searchesMap]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return "";
    const hit = cards.find((c) => c.liveItem?.price_display && c.liveItem?.fetched_at);
    return hit?.liveItem?.fetched_at ? formatAmazonFetchedAt(hit.liveItem.fetched_at) : "";
  }, [cards, region]);

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Selección Viva · Amazon {region === "ES" ? "España" : "USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Cuerdas estrella en Amazon.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Los 4 modelos más recomendados de nuestra guía técnica según disciplina: velocidad
              para CrossFit, lastre modular, cardio HIIT y salto conectado en casa.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-white p-1 text-xs font-bold shadow-xs">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-3 py-1.5 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/70 hover:text-[#100d0c]"
              }`}
            >
              🌎 Amazon.com
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ prod, liveItem }) => {
            const isLiveES = region === "ES" && Boolean(liveItem);
            const imageUrl = isLiveES
              ? liveItem?.image_large_url || liveItem?.image_medium_url || null
              : null;
            const showPrice = isLiveES && Boolean(liveItem?.price_display);
            const hasGuide = pubSet.has(prod.guideSlug);

            return (
              <article
                key={prod.id}
                className="flex flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/45 hover:shadow-xl"
              >
                <div>
                  {imageUrl && !failedImages[prod.id] ? (
                    <a
                      href={liveItem?.detail_page_url || undefined}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="mb-4 flex h-44 w-full items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-white p-3"
                    >
                      <img
                        src={imageUrl}
                        alt={liveItem?.title || prod.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [prod.id]: true }))
                        }
                        className="h-full w-full object-contain"
                      />
                    </a>
                  ) : (
                    <div className="mb-4 flex h-28 w-full flex-col items-center justify-center rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] px-4 text-center">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                        {prod.discipline}
                      </span>
                      <span className="mt-1 text-sm font-black text-[#100d0c]">
                        {prod.name}
                      </span>
                    </div>
                  )}

                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                    {prod.badge}
                  </span>
                  <h3 className="mt-2.5 text-lg font-black leading-snug text-[#100d0c]">
                    {prod.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#100d0c]/75">
                    {prod.highlight}
                  </p>

                  {/* Strict Hybrid Mode live ES pricing & stock */}
                  {region === "ES" && loading && !liveItem && (
                    <div className="mt-3 h-5 w-24 animate-pulse rounded-full bg-[#ece0d8]" />
                  )}

                  {showPrice && liveItem && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xl font-black text-[#100d0c]">
                        {liveItem.price_display}
                      </span>
                      {liveItem.list_price_display &&
                        liveItem.list_price_display !== liveItem.price_display && (
                          <span className="font-mono text-xs text-[#100d0c]/45 line-through">
                            {liveItem.list_price_display}
                          </span>
                        )}
                      {typeof liveItem.savings_percentage === "number" &&
                        liveItem.savings_percentage > 0 && (
                          <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-black text-white">
                            -{liveItem.savings_percentage}%
                          </span>
                        )}
                      {liveItem.in_stock && !liveItem.is_out_of_stock && (
                        <span className="text-[11px] font-bold text-emerald-700">
                          ✓ En stock
                        </span>
                      )}
                    </div>
                  )}

                  {isLiveES && liveItem?.is_out_of_stock && (
                    <p className="mt-2 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-900">
                      ⚠ Temporalmente sin stock
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-2 border-t border-[#100d0c]/10 pt-4">
                  <AmazonButton
                    queryES={prod.queryES}
                    queryUS={prod.queryUS}
                    asinES={liveItem?.asin}
                    directUrl={isLiveES ? liveItem?.detail_page_url : null}
                    regionOverride={region}
                    label={showPrice ? "Ver oferta" : "Ver en Amazon"}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />
                  {hasGuide && (
                    <Link
                      href={`/${prod.guideSlug}/`}
                      className="block text-center text-xs font-bold text-[#100d0c]/75 transition-colors hover:text-[#c8101a]"
                    >
                      Leer análisis completo →
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#100d0c]/60">
          <span>
            Enlaces de afiliado verificados · Como Afiliado de Amazon, MiSoga.top obtiene ingresos
            por las compras adscritas.
          </span>
          {latestFetchedAt && (
            <span className="font-mono">
              Precios Amazon.es actualizados el {latestFetchedAt} (pueden variar).
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
