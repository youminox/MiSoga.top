import type { Metadata } from "next";
import Link from "next/link";
import RopeLengthCalculator from "@/components/RopeLengthCalculator";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Calculadora de Longitud de Cuerda para Saltar por Estatura y Modalidad",
  description:
    "Calcula al instante el largo exacto de tu cuerda para saltar (en cm y pies) según tu estatura, experiencia y modalidad: cardio, boxeo, CrossFit, freestyle o cuerda con peso.",
  alternates: { canonical: `${SITE_URL}/calculadora-longitud/` },
};

export default function CalculadoraLongitudPage() {
  const publishedSlugs = getPublishedArticleIndex().map((a) => a.slug);

  return (
    <div className="pt-24">
      <div className="wrap pb-4 pt-6">
        <nav className="flex items-center gap-2 text-xs font-bold text-[#100d0c]/65">
          <Link href="/" className="hover:text-[#c8101a]">
            Inicio
          </Link>
          <span>/</span>
          <span className="text-[#100d0c]">Calculadora de Longitud</span>
        </nav>
      </div>
      <RopeLengthCalculator publishedSlugs={publishedSlugs} />
      <section className="bg-[#ece0d8] py-14">
        <div className="wrap max-w-4xl space-y-5">
          <h2 className="ravel-h text-3xl sm:text-4xl">
            Tabla orientativa rápida por estatura ({SITE_DOMAIN}).
          </h2>
          <div className="overflow-x-auto rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3 font-mono text-xs uppercase">Estatura</th>
                  <th className="px-4 py-3 font-mono text-xs uppercase">Principiante</th>
                  <th className="px-4 py-3 font-mono text-xs uppercase">Intermedio / Boxeo</th>
                  <th className="px-4 py-3 font-mono text-xs uppercase">CrossFit Avanzado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {[
                  ["150 – 158 cm", "250 – 258 cm", "242 – 250 cm", "232 – 240 cm"],
                  ["160 – 168 cm", "260 – 268 cm", "252 – 260 cm", "242 – 250 cm"],
                  ["170 – 178 cm", "270 – 278 cm", "262 – 270 cm", "252 – 260 cm"],
                  ["180 – 188 cm", "280 – 288 cm", "272 – 280 cm", "262 – 270 cm"],
                  ["190 – 205 cm", "292 – 308 cm", "284 – 298 cm", "274 – 288 cm"],
                ].map((r, i) => (
                  <tr key={i} className="hover:bg-[#f6eee9]/60">
                    <td className="px-4 py-3 font-black">{r[0]}</td>
                    <td className="px-4 py-3">{r[1]}</td>
                    <td className="px-4 py-3">{r[2]}</td>
                    <td className="px-4 py-3">{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
