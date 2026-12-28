import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio | ${SITE_DOMAIN}`,
  description: `Índice completo de páginas, herramientas, categorías y artículos publicados activamente en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();
  const byCluster = new Map<string, typeof published>();
  for (const a of published) {
    const arr = byCluster.get(a.cluster) || [];
    arr.push(a);
    byCluster.set(a.cluster, arr);
  }

  return (
    <section className="pb-20 pt-28 sm:pt-32">
      <div className="wrap space-y-10">
        <header className="rounded-[2.25rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Índice HTML Rastrearble
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Mapa del Sitio · {SITE_DOMAIN}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#ece0d8]/80">
            Acceso directo a la portada, herramientas interactivas, páginas institucionales, las 8
            especialidades y las {published.length} guías actualmente activas e indexables.
          </p>
        </header>

        <div className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-[#100d0c]">Páginas Principales y Herramientas</h2>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[
              { href: "/", label: "Inicio — Portada MiSoga.top" },
              { href: "/calculadora-longitud/", label: "Calculadora de Longitud de Cuerda" },
              { href: "/temporizador/", label: "Temporizadores Interactivos (Boxeo, Tabata, EMOM)" },
              { href: "/guias/", label: "Todas las Guías y Comparativas" },
              { href: "/carlos-eden-lingan-borja/", label: "Propietario: CARLOS EDEN LINGAN BORJA" },
              { href: "/sobre-nosotros/", label: "Sobre Nosotros y Metodología" },
              { href: "/aviso-afiliados-amazon/", label: "Aviso de Afiliados de Amazon" },
              { href: "/politica-de-privacidad/", label: "Política de Privacidad" },
              { href: "/terminos-y-condiciones/", label: "Términos y Condiciones" },
              { href: "/aviso-legal/", label: "Aviso Legal y Contacto" },
            ].map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="font-semibold text-[#100d0c] hover:text-[#c8101a]">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((c) => {
            const list = byCluster.get(c.id) || [];
            return (
              <div
                key={c.id}
                className="rounded-[1.75rem] border border-[#100d0c]/12 bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-black text-[#100d0c]">
                    <Link href={`/categoria/${c.id}/`} className="hover:text-[#c8101a]">
                      {c.icon} {c.name}
                    </Link>
                  </h2>
                  <span className="rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-xs font-bold">
                    {list.length} artículos activos
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  {list.map((art) => (
                    <li key={art.slug}>
                      <Link
                        href={`/${art.slug}/`}
                        className="text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {art.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
