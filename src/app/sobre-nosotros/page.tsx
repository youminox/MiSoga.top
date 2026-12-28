import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial | ${SITE_DOMAIN}`,
  description: `Conoce cómo investigamos, comparamos y evaluamos cuerdas para saltar, alfombrillas y temporizadores en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <article className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Cómo investigamos y evaluamos cada cuerda en {SITE_DOMAIN}
          </h1>
          <p className="mt-3 text-base text-[#ece0d8]/80">
            Proyecto editorial independiente propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}).
          </p>
        </header>

        <section className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 sm:p-9">
          <h2 className="text-2xl font-black text-[#100d0c]">1. Criterios técnicos verificables</h2>
          <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
            No publicamos fichas genéricas. Cada comparativa y análisis de modelo en {SITE_DOMAIN}{" "}
            contrasta especificaciones medibles: diámetro y núcleo del cable (`1.3 mm` a `5 mm` o
            sogas trenzadas lastradas), sistema de giro (doble rodamiento de bolas `360°`, cabezal
            esférico o eje simple), longitud máxima real para atletas altos, facilidad de ajuste y
            resistencia frente a superficies abrasivas.
          </p>
          <h2 className="pt-2 text-2xl font-black text-[#100d0c]">
            2. Separación estricta entre marcas reales y genéricos
          </h2>
          <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
            Analizamos modelos con trazabilidad y repuestos reales en Amazon España y Amazon
            USA/Latinoamérica (Picsil, Velites, Rogue Fitness, Crossrope, Rx Smart Gear, Elite SRS,
            Everlast, Venum, RDX, RENPHO, Xiaomi, Tangram, Gorilla Mats y Gymboss), señalando
            honestamente tanto sus puntos fuertes como sus limitaciones prácticas.
          </p>
          <h2 className="pt-2 text-2xl font-black text-[#100d0c]">3. Herramientas orientativas</h2>
          <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
            Nuestra{" "}
            <Link href="/calculadora-longitud/" className="font-bold text-[#c8101a] underline">
              Calculadora de Longitud
            </Link>{" "}
            y nuestros{" "}
            <Link href="/temporizador/" className="font-bold text-[#c8101a] underline">
              Temporizadores Interactivos
            </Link>{" "}
            están diseñados para complementar tus rutinas de cardio, boxeo y acondicionamiento
            físico. Ante molestias articulares persistentes o lesiones previas, consulta siempre con
            un profesional de la salud deportiva.
          </p>
          <p className="pt-2 text-sm text-[#100d0c]/75">
            Contacto editorial:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
