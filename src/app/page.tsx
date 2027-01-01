import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelRopeScrollFilm from "@/components/home/RavelRopeScrollFilm";
import RavelRopeShowcaseSection from "@/components/home/RavelRopeShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import RopeLengthCalculator from "@/components/RopeLengthCalculator";
import JumpRopeIntervalTimer from "@/components/JumpRopeIntervalTimer";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Cuerdas para Saltar, Boxeo, Calculadora de Longitud y Temporizador`,
  description:
    "Guía especializada en español sobre entrenamiento con cuerdas para saltar, boxeo, CrossFit y cardio. Calcula la longitud exacta de tu cuerda, entrena con temporizadores interactivos y compara modelos reales en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Cuerdas para Saltar, Boxeo, Cardio y Comparativas Amazon`,
    description:
      "Calcula el largo exacto de tu comba, entrena por asaltos y descubre análisis reales de Picsil, Velites, Crossrope, Rogue, RENPHO, Venum y Everlast.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cómo saber la longitud exacta de una cuerda para saltar según mi estatura?",
    a: "Como regla base, el cable útil (sin contar mangos) equivale a tu estatura más 91 cm para nivel intermedio. Al pisar el centro de la cuerda con un pie y tensar hacia arriba, los extremos del cable deben llegar a las axilas si eres principiante, al pecho medio para boxeo o al esternón bajo si dominas los double unders.",
  },
  {
    q: "¿Qué cuerda conviene más para empezar: cable de acero, PVC de 5 mm o cuerda de cuentas?",
    a: "Para aprender desde cero sin frustrarte, una cuerda de cuentas (beaded) o una de PVC de 5 mm con núcleo de cordón ofrece mayor retroalimentación en el aire y un giro más predecible que un cable de acero fino de 2 mm, que se reserva para velocidad y CrossFit una vez consolidada la técnica.",
  },
  {
    q: "¿Cuántas calorías se queman saltando la cuerda en 15 minutos?",
    a: "Saltar a ritmo moderado-alto (110–130 RPM) consume entre 10 y 15 kcal por minuto según tu peso corporal (METs de 8,8 a 12,3). Una sesión de 15 minutos bien estructurada en intervalos quema habitualmente entre 170 y 230 kcal, equivalente a 30 minutos de carrera suave.",
  },
  {
    q: "¿Necesito una alfombrilla especial para saltar la cuerda en casa o sobre asfalto?",
    a: "Sí. Una alfombrilla de PVC de alta densidad de 6 a 8 mm absorbe el impacto repetitivo en metatarsos, rodillas y tibias, reduce drásticamente el ruido hacia pisos inferiores y evita que el asfalto u hormigón destruya el recubrimiento del cable en pocos días.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Jump Rope Film (700svh) + Fixed Bearing Rail */}
      <RavelRopeScrollFilm />

      {/* 2. Ravel-Style 2-Row Discipline Showcase + Self-Drawing Continuous Crimson Rope */}
      <RavelRopeShowcaseSection />

      {/* 3. Interactive Rope Length Calculator */}
      <RopeLengthCalculator publishedSlugs={publishedSlugs} />

      {/* 4. Interactive Boxing, Tabata, HIIT & EMOM Interval Timer */}
      <JumpRopeIntervalTimer />

      {/* 4b. Live Amazon Creators ES Star Products Showcase */}
      <AmazonHomeShowcase publishedSlugs={publishedSlugs} />

      {/* 5. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 border-t border-[#100d0c]/12 bg-[#f5ece6] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de los modelos más vendidos de Picsil, Velites, Crossrope, Rogue, RENPHO,
                  Everlast, Venum, Elite SRS, Gorilla Mats y Gymboss en Amazon.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal
                  className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#100d0c]/12 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div className="aspect-[3/2] w-full overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <span className="inline-flex rounded-full bg-[#c8101a]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                        {item.transactionalSubtype
                          ? SUBTYPE_LABELS[item.transactionalSubtype]
                          : "Comparativa"}
                      </span>
                      <h3 className="mt-2.5 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-3 font-mono text-[11px] font-bold text-[#100d0c]/60">
                      {item.readTime} · Amazon ES/US →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. 8 Topical Silos / Category Hubs */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              8 Especialidades · Arquitectura por Silos
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
              Explora cada disciplina.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cada especialidad reúne rankings reales en Amazon, análisis individuales de modelo,
              comparativas cara a cara y guías técnicas progresivas libres de relleno.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => {
              const activeCount = countByCluster.get(c.id) || 0;
              return (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  data-reveal
                  className="group flex flex-col justify-between rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl" aria-hidden="true">
                        {c.icon}
                      </span>
                      <span className="rounded-full bg-[#ece0d8] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#100d0c]">
                        {activeCount} activas
                      </span>
                    </div>
                    <h3 className="mt-4 text-xl font-black leading-tight text-[#100d0c] group-hover:text-[#c8101a]">
                      {c.shortName}
                    </h3>
                    <p className="mt-2 text-xs font-bold text-[#0a2a9c]">{c.badge}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/75">
                      {c.description}
                    </p>
                  </div>
                  <p className="mt-5 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Entrar a la especialidad →
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Featured Training & Trends Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#f5ece6] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Técnica, Rutinas y Tendencias
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
                  Guías prácticas de entrenamiento.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Todas las guías →
              </Link>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="group flex flex-col justify-between rounded-[1.5rem] border border-[#100d0c]/12 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#0a2a9c]"
                >
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0a2a9c]">
                      Guía Técnica · {info.readTime}
                    </span>
                    <h3 className="mt-2 text-base font-black leading-snug text-[#100d0c] group-hover:text-[#c8101a]">
                      {info.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#100d0c]/75">
                      {info.metaDescription}
                    </p>
                  </div>
                  <p className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer guía →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-[#ece0d8] py-16 sm:py-20">
        <div className="wrap max-w-4xl">
          <h2 className="ravel-h text-3xl sm:text-5xl">Dudas frecuentes al empezar.</h2>
          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="group rounded-2xl border border-[#100d0c]/12 bg-white p-5 open:border-[#c8101a]/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-black text-[#100d0c]">
                  <span>{faq.q}</span>
                  <span className="text-[#c8101a] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/82">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
