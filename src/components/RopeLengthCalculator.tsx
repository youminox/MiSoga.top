"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";
import { openChat, PREFILL_CALC_EVENT } from "@/lib/chat-constants";

type ExperienceLevel = "principiante" | "intermedio" | "avanzado";
type TrainingModality = "cardio" | "boxeo" | "crossfit" | "freestyle" | "lastre";

interface RecommendationConfig {
  label: string;
  cableNote: string;
  handleNote: string;
  productTitle: string;
  productQueryES: string;
  productQueryUS: string;
  guideSlug: string;
  guideLabel: string;
}

const MODALITY_CONFIG: Record<TrainingModality, RecommendationConfig> = {
  cardio: {
    label: "Fitness y Cardio General",
    cableNote: "Cable PVC de 4–5 mm o acero recubierto 2,5 mm para ritmo constante y pocas interrupciones.",
    handleNote: "Mangos estándar ergonómicos de 13–15 cm con rodamiento de bolas.",
    productTitle: "DEGOL / Blukar Comba de Rodamientos o RENPHO Smart Jump Rope",
    productQueryES: "RENPHO cuerda para saltar inteligente contador",
    productQueryUS: "RENPHO smart jump rope fitness",
    guideSlug: "mejores-cuerdas-para-saltar-calidad-precio",
    guideLabel: "Ranking de mejores cuerdas calidad-precio",
  },
  boxeo: {
    label: "Boxeo y Juego de Pies (Footwork)",
    cableNote: "PVC flexible de 5 mm con núcleo de cordón (tipo Boxer) o cuero clásico para sentir el ritmo.",
    handleNote: "Mangos estilizados de 13–14 cm con giro limpio para desplazamientos y paso del boxeador.",
    productTitle: "Venum Challenger / Everlast Cuero / Elite SRS Boxer 5mm",
    productQueryES: "Venum Challenger cuerda saltar boxeo",
    productQueryUS: "Elite SRS Boxer 5mm PVC jump rope",
    guideSlug: "mejores-cuerdas-para-saltar-boxeo-mma",
    guideLabel: "Mejores cuerdas de boxeo y MMA",
  },
  crossfit: {
    label: "CrossFit y Double Unders",
    cableNote: "Cable de acero recubierto de 2,0 mm (o 1,8 mm competición) para revoluciones máximas por segundo.",
    handleNote: "Mangos de aluminio moleteado con doble rodamiento 360° y ajuste rápido.",
    productTitle: "Picsil Bee Rope / Velites Fire 2.0 / Rogue SR-2",
    productQueryES: "Picsil Bee Rope comba crossfit doble rodamiento",
    productQueryUS: "WOD Nation double under speed jump rope",
    guideSlug: "mejores-cuerdas-velocidad-crossfit-double-unders",
    guideLabel: "Mejores cuerdas de velocidad CrossFit",
  },
  freestyle: {
    label: "Freestyle, Trucos y Cuentas",
    cableNote: "Cuerda segmentada de cuentas irrompibles (1\") para feedback sonoro o PVC 4–5 mm en cruces.",
    handleNote: "Mangos largos de 18–20 cm que facilitan cruces (criss-cross), releases y trucos técnicos.",
    productTitle: "Elite SRS Core Beaded / Freestyle Long Handle PVC",
    productQueryES: "cuerda saltar cuentas segmentadas freestyle",
    productQueryUS: "Elite SRS beaded jump rope freestyle",
    guideSlug: "mejores-cuerdas-cuentas-principiantes-freestyle",
    guideLabel: "Mejores cuerdas de cuentas y freestyle",
  },
  lastre: {
    label: "Cuerda con Peso y Fuerza",
    cableNote: "Cable pesado de 1/4 lb (115 g) a 1 lb (450 g) o mangos con cilindros metálicos extraíbles.",
    handleNote: "Empuñadura gruesa antideslizante que soporta par de torsión elevado en antebrazos.",
    productTitle: "Crossrope Get Lean Set / Velites Earth 2.0 / PROIRON Lastre",
    productQueryES: "Velites Earth 2.0 comba lastrada pesos",
    productQueryUS: "Crossrope Get Lean weighted jump rope set",
    guideSlug: "mejores-cuerdas-para-saltar-con-peso-lastre",
    guideLabel: "Mejores cuerdas con peso y lastre",
  },
};

function cmToFeetInches(cm: number): string {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  if (inches === 12) return `${feet + 1}' 0"`;
  return `${feet}' ${inches}"`;
}

export default function RopeLengthCalculator({
  publishedSlugs = [],
}: {
  publishedSlugs?: string[];
}) {
  const [heightCm, setHeightCm] = useState<number>(175);
  const [level, setLevel] = useState<ExperienceLevel>("intermedio");
  const [modality, setModality] = useState<TrainingModality>("boxeo");

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const detail = (
        e as CustomEvent<{ heightCm?: number; level?: string; modality?: string }>
      ).detail;
      if (!detail) return;
      if (typeof detail.heightCm === "number") {
        setHeightCm(Math.min(215, Math.max(130, detail.heightCm)));
      }
      if (
        detail.level === "principiante" ||
        detail.level === "intermedio" ||
        detail.level === "avanzado"
      ) {
        setLevel(detail.level);
      }
      if (
        detail.modality === "cardio" ||
        detail.modality === "boxeo" ||
        detail.modality === "crossfit" ||
        detail.modality === "freestyle" ||
        detail.modality === "lastre"
      ) {
        setModality(detail.modality);
      }
    };
    window.addEventListener(PREFILL_CALC_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_CALC_EVENT, onPrefill);
  }, []);

  const result = useMemo(() => {
    // Base ergonomic formula: height + 91 cm (approx 3 ft) for intermediate standard
    let cableCm = heightCm + 91;

    // Level offset
    if (level === "principiante") cableCm += 8;
    if (level === "avanzado") cableCm -= 9;

    // Modality fine-tuning
    if (modality === "crossfit") cableCm -= 4;
    if (modality === "boxeo") cableCm -= 2;
    if (modality === "freestyle") cableCm += 3;
    if (modality === "lastre") cableCm += 4;

    cableCm = Math.round(Math.min(345, Math.max(205, cableCm)));
    const handleLengthCm = modality === "freestyle" ? 20 : 14;
    const totalWithHandlesCm = cableCm + handleLengthCm * 2;

    let footTestLandmark = "Línea media del pecho (esternón alto)";
    if (level === "principiante") {
      footTestLandmark = "Borde inferior de las axilas (margen seguro para evitar tropiezos)";
    } else if (level === "avanzado" && (modality === "crossfit" || modality === "boxeo")) {
      footTestLandmark = "Esternón bajo / costillas superiores (arco rápido y compacto)";
    } else if (modality === "freestyle") {
      footTestLandmark = "Pecho alto / axilas (holgura extra para cruces y giros)";
    } else if (modality === "lastre") {
      footTestLandmark = "Pecho medio-alto (facilita la inercia de cables gruesos)";
    }

    const tallWarning =
      heightCm >= 190
        ? "Tu estatura supera 1,90 m: verifica que la cuerda elegida incluya cable de al menos 3,2 m a 3,4 m (muchas combas estándar de 2,8 m te quedarán cortas)."
        : null;

    return {
      cableCm,
      cableFeet: cmToFeetInches(cableCm),
      totalWithHandlesCm,
      handleLengthCm,
      footTestLandmark,
      tallWarning,
      cfg: MODALITY_CONFIG[modality],
    };
  }, [heightCm, level, modality]);

  const pubSet = useMemo(() => new Set(publishedSlugs), [publishedSlugs]);

  return (
    <section
      id="herramientas"
      className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#f5ece6] py-16 sm:py-24"
    >
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Herramienta Interactiva · Ajuste Ergonómico
          </span>
          <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
            Calculadora de longitud de cuerda.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
            Ajusta tu estatura, experiencia y disciplina para conocer el largo exacto del cable (sin
            contar mangos), dónde debe quedar en la prueba del pie y el grosor ideal antes de
            cortar tu comba.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="rope-height-range"
                  className="text-sm font-black uppercase tracking-wide text-[#100d0c]"
                >
                  1. Tu estatura
                </label>
                <span className="font-mono text-xl font-black text-[#c8101a]">
                  {heightCm} cm{" "}
                  <span className="text-xs font-semibold text-[#100d0c]/60">
                    ({cmToFeetInches(heightCm)})
                  </span>
                </span>
              </div>
              <input
                id="rope-height-range"
                type="range"
                min={130}
                max={215}
                step={1}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="mt-3 h-2.5 w-full cursor-pointer accent-[#c8101a]"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#100d0c]/55">
                <span>130 cm</span>
                <span>160 cm</span>
                <span>175 cm</span>
                <span>190 cm</span>
                <span>215 cm</span>
              </div>
            </div>

            <div>
              <p className="text-sm font-black uppercase tracking-wide text-[#100d0c]">
                2. Nivel de experiencia
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "principiante", label: "Principiante", note: "+8 cm margen" },
                    { id: "intermedio", label: "Intermedio", note: "Estándar" },
                    { id: "avanzado", label: "Avanzado", note: "Arco rápido" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLevel(opt.id)}
                    className={`rounded-2xl border p-3 text-left transition-all ${
                      level === opt.id
                        ? "border-[#100d0c] bg-[#100d0c] text-white"
                        : "border-[#100d0c]/15 bg-[#faf5f2] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    <span className="block text-sm font-black">{opt.label}</span>
                    <span
                      className={`mt-0.5 block font-mono text-[11px] ${
                        level === opt.id ? "text-[#ece0d8]/75" : "text-[#100d0c]/60"
                      }`}
                    >
                      {opt.note}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-black uppercase tracking-wide text-[#100d0c]">
                3. Modalidad de entrenamiento
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {(Object.keys(MODALITY_CONFIG) as TrainingModality[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModality(m)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-all ${
                      modality === m
                        ? "border-[#c8101a] bg-[#c8101a] text-white"
                        : "border-[#100d0c]/15 bg-[#faf5f2] text-[#100d0c] hover:border-[#c8101a]"
                    }`}
                  >
                    {MODALITY_CONFIG[m].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-4 text-xs leading-relaxed text-[#100d0c]/80">
              <strong className="font-black text-[#100d0c]">Regla de corte seguro:</strong> antes de
              cortar un cable de acero con tenaza, fija los topes prisioneros, salta 3 minutos y
              deja siempre <strong>6 a 8 cm de cable sobrante</strong> detrás del tornillo para
              futuros reajustes o cambio de zapatillas.
            </div>
          </div>

          {/* Live Output */}
          <div className="flex flex-col justify-between rounded-[2rem] border border-[#100d0c]/15 bg-[#100d0c] p-6 text-[#ece0d8] shadow-xl sm:p-8 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Resultado Orientativo Personalizado
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-white">
                  {result.cfg.label}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/12 bg-white/5 p-4">
                  <p className="font-mono text-[11px] uppercase text-[#ece0d8]/65">
                    Cable útil (sin mangos)
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-tight text-white">
                    {result.cableCm} <span className="text-lg font-bold text-[#c8101a]">cm</span>
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#ece0d8]/70">
                    ≈ {result.cableFeet} pies
                  </p>
                </div>

                <div className="rounded-2xl border border-white/12 bg-white/5 p-4">
                  <p className="font-mono text-[11px] uppercase text-[#ece0d8]/65">
                    Largo total con mangos
                  </p>
                  <p className="mt-1 text-4xl font-black tracking-tight text-white">
                    {result.totalWithHandlesCm}{" "}
                    <span className="text-lg font-bold text-[#ece0d8]/70">cm</span>
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#ece0d8]/70">
                    Mangos ~{result.handleLengthCm} cm c/u
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#ff9da2]">
                    Prueba del pie (pisa el centro con un pie)
                  </p>
                  <p className="mt-1 font-semibold text-white">{result.footTestLandmark}</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]/65">
                    Cable y empuñadura recomendados
                  </p>
                  <p className="mt-1 text-[#ece0d8]/90">{result.cfg.cableNote}</p>
                  <p className="mt-1 text-xs text-[#ece0d8]/70">{result.cfg.handleNote}</p>
                </div>

                {result.tallWarning && (
                  <div className="rounded-2xl border border-[#c8101a] bg-[#c8101a]/20 p-4 text-xs font-semibold text-white">
                    ⚠️ {result.tallWarning}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-white/12 pt-5">
              <p className="text-xs font-semibold text-[#ece0d8]/75">
                Modelos reales compatibles en Amazon:{" "}
                <strong className="text-white">{result.cfg.productTitle}</strong>
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <AmazonButton
                  queryES={result.cfg.productQueryES}
                  queryUS={result.cfg.productQueryUS}
                  label="Ver cuerda compatible"
                />
                {pubSet.has(result.cfg.guideSlug) ? (
                  <Link
                    href={`/${result.cfg.guideSlug}/`}
                    className="inline-flex min-h-[48px] items-center rounded-full border border-white/25 px-5 text-xs font-black text-white transition-colors hover:border-[#c8101a] hover:bg-[#c8101a]/20"
                  >
                    {result.cfg.guideLabel} →
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      openChat(
                        `Mido ${heightCm} cm, mi nivel es ${level} y entreno ${result.cfg.label}. ¿Qué cuerda me recomiendas en Amazon?`
                      )
                    }
                    className="inline-flex min-h-[48px] items-center rounded-full border border-white/25 px-5 text-xs font-black text-white transition-colors hover:border-[#c8101a]"
                  >
                    Consultar al Coach IA
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
