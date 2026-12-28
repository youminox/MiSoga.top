"use client";

import { useEffect, useRef } from "react";
import { scrollToCalculator, scrollToTimer } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelRopeShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="cuerdas" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Rope */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="cuerdas-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos mundos.
          <br />
          Una misma cadencia.
        </h2>

        {/* Row 1: Velocidad & Double Unders */}
        <article id="velocidad" className="row">
          <div className="row-visual" ref={visual1Ref}>
            <div className="relative flex aspect-square w-full max-w-[520px] items-center justify-center rounded-[2.5rem] border border-[#100d0c]/12 bg-[#f5ece6] p-8 shadow-xl">
              <svg
                viewBox="0 0 420 420"
                className="h-full w-full"
                role="img"
                aria-label="Ilustración técnica de cuerda de velocidad con rodamientos de bolas 360 grados y cable de acero"
              >
                <circle cx="210" cy="210" r="168" fill="#0a2a9c" opacity="0.09" />
                <path
                  d="M95 315 C70 95, 350 95, 325 315"
                  fill="none"
                  stroke="#0a2a9c"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M115 315 C96 132, 324 132, 305 315"
                  fill="none"
                  stroke="#c8101a"
                  strokeWidth="4"
                  strokeDasharray="12 10"
                  strokeLinecap="round"
                />
                {/* Knurled aluminum handles */}
                <g transform="translate(86, 260) rotate(14)">
                  <rect x="-14" y="0" width="28" height="104" rx="10" fill="#100d0c" />
                  <rect x="-14" y="18" width="28" height="10" fill="#c8101a" />
                  <circle cx="0" cy="-8" r="10" fill="#0a2a9c" />
                </g>
                <g transform="translate(334, 260) rotate(-14)">
                  <rect x="-14" y="0" width="28" height="104" rx="10" fill="#100d0c" />
                  <rect x="-14" y="18" width="28" height="10" fill="#c8101a" />
                  <circle cx="0" cy="-8" r="10" fill="#0a2a9c" />
                </g>
                <text
                  x="210"
                  y="214"
                  textAnchor="middle"
                  fill="#0a2a9c"
                  fontWeight="900"
                  fontSize="36"
                  letterSpacing="-2"
                >
                  2.0 mm · 360°
                </text>
                <text
                  x="210"
                  y="244"
                  textAnchor="middle"
                  fill="#100d0c"
                  fontWeight="700"
                  fontSize="15"
                >
                  DOBLE RODAMIENTO · DOUBLE UNDERS
                </text>
              </svg>
            </div>
          </div>

          <div className="row-copy">
            <h3>Velocidad.</h3>
            <p>
              Cable de acero calibrado de 1,8 a 2,5 mm y mangos de aluminio moleteado para encadenar
              saltos dobles, sprints de CrossFit y agilidad pura de pies.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToCalculator({ modality: "crossfit" })}
                className="btn text-base"
              >
                Medir speed rope
              </button>
              <a href="/categoria/cuerdas-velocidad-crossfit/" className="more">
                Ver rankings de velocidad
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Lastre & Boxeo */}
        <article id="lastre" className="row">
          <div
            className="row-copy row-lastre-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Potencia.</h3>
            <p>
              Cuerdas con peso en el cable, cuero clásico de ring y temporizadores por asaltos para
              esculpir hombros, antebrazos y resistencia cardiovascular real.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToTimer()}
                className="btn text-base"
              >
                Abrir temporizador
              </button>
              <a href="/categoria/cuerdas-con-peso-lastre/" className="more">
                Explorar cuerdas con peso
              </a>
            </div>
          </div>

          <div
            className="row-visual row-lastre-visual"
            style={{ order: 2 }}
            ref={visual2Ref}
          >
            <div className="relative flex aspect-square w-full max-w-[520px] items-center justify-center rounded-[2.5rem] border border-[#100d0c]/12 bg-[#f5ece6] p-8 shadow-xl">
              <svg
                viewBox="0 0 420 420"
                className="h-full w-full"
                role="img"
                aria-label="Ilustración técnica de cuerda lastrada de fuerza y entrenamiento por asaltos de boxeo"
              >
                <circle cx="210" cy="210" r="168" fill="#7a4a00" opacity="0.11" />
                <path
                  d="M84 300 C55 82, 365 82, 336 300"
                  fill="none"
                  stroke="#7a4a00"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <path
                  d="M84 300 C55 82, 365 82, 336 300"
                  fill="none"
                  stroke="#c8101a"
                  strokeWidth="6"
                  strokeDasharray="18 14"
                  strokeLinecap="round"
                />
                {/* Weighted handles with brass/steel inserts */}
                <g transform="translate(82, 245) rotate(12)">
                  <rect x="-18" y="0" width="36" height="118" rx="12" fill="#100d0c" />
                  <rect x="-18" y="22" width="36" height="16" fill="#7a4a00" />
                  <rect x="-18" y="80" width="36" height="12" fill="#c8101a" />
                </g>
                <g transform="translate(338, 245) rotate(-12)">
                  <rect x="-18" y="0" width="36" height="118" rx="12" fill="#100d0c" />
                  <rect x="-18" y="22" width="36" height="16" fill="#7a4a00" />
                  <rect x="-18" y="80" width="36" height="12" fill="#c8101a" />
                </g>
                <text
                  x="210"
                  y="214"
                  textAnchor="middle"
                  fill="#7a4a00"
                  fontWeight="900"
                  fontSize="36"
                  letterSpacing="-2"
                >
                  ¼ lb – 2 lb
                </text>
                <text
                  x="210"
                  y="244"
                  textAnchor="middle"
                  fill="#100d0c"
                  fontWeight="700"
                  fontSize="15"
                >
                  BOXEO · LASTRE · FUERZA DE AGARRE
                </text>
              </svg>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
