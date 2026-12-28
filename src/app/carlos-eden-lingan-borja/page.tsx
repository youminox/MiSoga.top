import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} — Propietario y Fundador de ${SITE_DOMAIN}`,
  description: `Página oficial del propietario, fundador y responsable editorial de ${SITE_DOMAIN}: ${LEGAL_OWNER.name} (Charlie Lingan), domiciliado en Lima, Perú.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
};

export default function CarlosEdenLinganBorjaPage() {
  const canonical = `${SITE_URL}/carlos-eden-lingan-borja/`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.shortName,
      url: canonical,
      email: `mailto:${LEGAL_OWNER.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Lima",
        addressCountry: "PE",
      },
      sameAs: [LEGAL_OWNER.officialUrl],
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <article className="pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl space-y-10">
          <header className="relative overflow-hidden rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#c8101a]/25 blur-3xl"
            />
            <span className="relative z-10 inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Propietario Legal y Responsable Editorial
            </span>
            <h1 className="relative z-10 mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
              {LEGAL_OWNER.name}
            </h1>
            <p className="relative z-10 mt-4 max-w-2xl text-base leading-relaxed text-[#ece0d8]/82">
              Fundador, editor responsable y titular legal de <strong>{SITE_DOMAIN}</strong>,
              domiciliado en {LEGAL_OWNER.address}. Esta página acredita la autoría real del
              proyecto y nuestra transparencia frente a lectores, Google AdSense y el Programa de
              Afiliados de Amazon.
            </p>
          </header>

          <section className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
              Por qué creé {SITE_DOMAIN} sobre cuerdas para saltar y cardio real
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
              Empezar a entrenar con una cuerda para saltar parece sencillo hasta que te enfrentas a
              cables que se enrollan, rodamientos que se traban en mitad de una serie, longitudes
              incorrectas que te hacen tropezar cada diez saltos o suelos duros que terminan
              provocando dolor en tibias y rodillas.
            </p>
            <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
              Creamos <strong>{SITE_DOMAIN}</strong> con un propósito práctico y honesto: ayudar a
              deportistas en España y Latinoamérica —desde principiantes que buscan quemar calorías
              en casa hasta boxeadores y atletas de CrossFit que persiguen sus primeros double
              unders— a medir su cuerda con precisión, organizar sus sesiones con temporizadores
              reales y elegir equipamiento duradero en Amazon sin desperdiciar dinero en modelos de
              baja calidad.
            </p>
          </section>

          <section className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 shadow-sm sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
              Trayectoria y respaldo empresarial de Charlie Lingan
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
              Como emprendedor digital y fundador de proyectos especializados en comercio
              electrónico, marcas propias y guías independientes de producto, mi trabajo combina el
              análisis técnico con la experiencia real del comprador hispanohablante.
            </p>
            <div className="grid gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-4">
                <p className="font-mono text-xs font-bold uppercase text-[#c8101a]">Proyecto</p>
                <p className="mt-1 text-lg font-black text-[#100d0c]">You Minox</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">
                  Iniciativa especializada en cuidado personal, logística directa y operación de
                  comercio electrónico enfocada en calidad verificada.
                </p>
              </div>
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-4">
                <p className="font-mono text-xs font-bold uppercase text-[#0a2a9c]">Proyecto</p>
                <p className="mt-1 text-lg font-black text-[#100d0c]">Venzzio</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">
                  Proyecto comercial orientado a selección curada de catálogo, experiencia de compra
                  clara y posicionamiento digital de largo plazo.
                </p>
              </div>
              <div className="rounded-2xl border border-[#100d0c]/10 bg-[#faf5f2] p-4">
                <p className="font-mono text-xs font-bold uppercase text-[#7a4a00]">Proyecto</p>
                <p className="mt-1 text-lg font-black text-[#100d0c]">Proflimsa</p>
                <p className="mt-1 text-xs leading-relaxed text-[#100d0c]/75">
                  Respaldo empresarial enfocado en soluciones profesionales, estandarización de
                  procesos y servicio técnico confiable.
                </p>
              </div>
            </div>
            <p className="pt-2 text-[16px] leading-[1.7] text-[#100d0c]/85">
              Si quieres conocer más sobre mi portafolio editorial, mis publicaciones independientes
              y otros proyectos digitales en marcha, puedes visitar mi sitio oficial en{" "}
              <a
                href="https://charlielingan.com"
                className="font-black text-[#c8101a] underline decoration-2 underline-offset-4 hover:text-[#100d0c]"
              >
                charlielingan.com
              </a>
              .
            </p>
          </section>

          <section className="space-y-4 rounded-[2rem] border border-[#100d0c]/12 bg-[#f5ece6] p-7 sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-[#100d0c] sm:text-3xl">
              Contacto directo y compromiso de transparencia
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
              Todas las comparativas de {SITE_DOMAIN} siguen criterios técnicos independientes
              (diámetro y recubrimiento del cable, rodamientos, ergonomía de mangos, amortiguación de
              esterillas y precisión de cronómetros). Cuando incluimos enlaces a Amazon España o
              Amazon USA/Latinoamérica, siempre los identificamos claramente como enlaces de
              afiliado sin alterar el precio para el usuario.
            </p>
            <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
              Si tienes dudas sobre alguna guía, sugerencias de nuevos modelos para analizar o
              consultas editoriales, puedes escribirme directamente a{" "}
              <a
                href={`mailto:${LEGAL_OWNER.email}`}
                className="font-black text-[#c8101a] underline"
              >
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/sobre-nosotros/" className="more text-base">
                Ver metodología editorial
              </Link>
              <Link href="/aviso-afiliados-amazon/" className="more text-base">
                Ver aviso de afiliados
              </Link>
            </div>
          </section>
        </div>
      </article>
    </>
  );
}
