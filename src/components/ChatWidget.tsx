"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";

interface ChatRecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  reason?: string | null;
  category?: string | null;
  image_url?: string | null;
  affiliate_url: string;
  region?: AmazonRegion;
  live?: boolean;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el entrenador especialista de MiSoga.top. Dime tu estatura, si buscas velocidad, boxeo, lastre o cardio en casa, y te recomiendo la longitud exacta y el mejor modelo real en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Qué longitud de cuerda necesito si mido 1,75 m para boxeo o CrossFit?",
  "¿Velites Earth 2.0, Picsil Bee o Crossrope Get Lean para empezar?",
  "¿Qué alfombrilla antirruido protege mejor las rodillas y el cable en casa?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("misoga-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom?.detail === "ES" || custom?.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("misoga_visitor_id");
      if (!vid) {
        vid = `ms-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("misoga_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: ChatRecommendedProduct) {
    try {
      const payload = JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: prod.asin || prod.id || "chat-product",
        article_title: prod.title,
        category: prod.category || "amazon-chat-product",
        target_url: prod.affiliate_url,
        page_url: window.location.href,
      });
      if (typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon(CHAT_ENDPOINT, blob)) return;
      }
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // never block navigation
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const currentRegion = detectUserAmazonRegion();
      setRegion(currentRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts: ChatRecommendedProduct[] = Array.isArray(data.recommended_products)
          ? data.recommended_products
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o calcula tu medida exacta en MiSoga.top/calculadora-longitud/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, usa la calculadora de longitud en MiSoga.top/calculadora-longitud/ o el temporizador en MiSoga.top/temporizador/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir entrenador IA de cuerdas para saltar en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiSoga IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Coach Experto · MiSoga.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Longitud, técnicas, rutinas y modelos Amazon {region === "ES" ? "ES" : "US"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-[#c8101a] text-white"
                      : "border border-[#100d0c]/10 bg-white text-[#100d0c]"
                  }`}
                >
                  {m.content}
                </div>

                {m.role === "assistant" &&
                  Array.isArray(m.recommended_products) &&
                  m.recommended_products.length > 0 && (
                    <div className="mt-2 w-[92%] space-y-2">
                      {m.recommended_products.map((prod, pIdx) => {
                        const prodRegion = prod.region || region;
                        const isLiveES =
                          prodRegion === "ES" &&
                          prod.live === true &&
                          Boolean(prod.price_display);
                        const fetchedLabel = isLiveES
                          ? formatAmazonFetchedAt(prod.fetched_at)
                          : "";
                        const storeLabel =
                          prodRegion === "ES" ? "Amazon.es" : "Amazon.com";

                        return (
                          <div
                            key={`${prod.asin || prod.id || prod.title}-${pIdx}`}
                            className="rounded-2xl border border-[#100d0c]/12 bg-white p-3 shadow-xs transition-colors hover:border-[#c8101a]/45"
                          >
                            <div className="flex items-start gap-3">
                              {prod.image_url && (
                                <a
                                  href={prod.affiliate_url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
                                >
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    className="h-full w-full object-contain"
                                  />
                                </a>
                              )}

                              <div className="min-w-0 flex-1 space-y-1">
                                {prod.badge && (
                                  <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                                    {prod.badge}
                                  </span>
                                )}
                                <p className="line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>
                                {prod.reason && (
                                  <p className="line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
                                    {prod.reason}
                                  </p>
                                )}

                                {/* Strict Hybrid Mode: EUR price/discount/stock ONLY on ES live */}
                                {isLiveES && (
                                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                    <span className="font-mono text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="font-mono text-[11px] text-[#100d0c]/45 line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {typeof prod.savings_percentage === "number" &&
                                      prod.savings_percentage > 0 && (
                                        <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-black text-white">
                                          -{prod.savings_percentage}%
                                        </span>
                                      )}
                                    {prod.is_out_of_stock ? (
                                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                        Sin stock
                                      </span>
                                    ) : prod.in_stock ? (
                                      <span className="text-[10px] font-bold text-emerald-700">
                                        ✓ En stock
                                      </span>
                                    ) : null}
                                  </div>
                                )}

                                {!isLiveES &&
                                  prodRegion === "ES" &&
                                  prod.live === true &&
                                  prod.is_out_of_stock && (
                                    <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                      Temporalmente sin stock
                                    </span>
                                  )}
                              </div>
                            </div>

                            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#100d0c]/8 pt-2">
                              <span className="font-mono text-[9px] text-[#100d0c]/50">
                                {fetchedLabel
                                  ? `Amazon.es · ${fetchedLabel}`
                                  : `Enlace afiliado ${storeLabel}`}
                              </span>
                              <a
                                href={prod.affiliate_url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(prod)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                              >
                                <span>{isLiveES ? "Ver oferta" : `Ver en ${storeLabel}`}</span>
                                <span aria-hidden="true">→</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#100d0c]/10 bg-white px-4 py-2 text-xs font-bold text-[#100d0c]/60">
                  Analizando longitud, técnica y modelos en Amazon...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-left text-[11px] font-bold text-[#100d0c] transition-colors hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre cuerdas, medidas o rutinas..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#faf5f2] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#c8101a] px-4 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
