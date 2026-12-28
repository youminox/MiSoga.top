import { NextResponse } from "next/server";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

function renderUrlSet(entries: { loc: string; lastmod: string; priority: string }[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
    <priority>${e.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const published = getPublishedArticleIndex();

  if (id === "pages.xml") {
    const latestDate =
      published.reduce((max, a) => {
        const d = a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO;
        return d > max ? d : max;
      }, LAUNCH_DATE_ISO) || LAUNCH_DATE_ISO;

    const entries: { loc: string; lastmod: string; priority: string }[] = [
      { loc: `${SITE_URL}/`, lastmod: latestDate, priority: "1.0" },
      { loc: `${SITE_URL}/calculadora-longitud/`, lastmod: LAUNCH_DATE_ISO, priority: "0.9" },
      { loc: `${SITE_URL}/temporizador/`, lastmod: LAUNCH_DATE_ISO, priority: "0.9" },
      { loc: `${SITE_URL}/guias/`, lastmod: latestDate, priority: "0.8" },
      { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: LAUNCH_DATE_ISO, priority: "0.8" },
      { loc: `${SITE_URL}/mapa-del-sitio/`, lastmod: latestDate, priority: "0.7" },
      { loc: `${SITE_URL}/sobre-nosotros/`, lastmod: LAUNCH_DATE_ISO, priority: "0.6" },
      { loc: `${SITE_URL}/aviso-afiliados-amazon/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
      { loc: `${SITE_URL}/politica-de-privacidad/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
      { loc: `${SITE_URL}/terminos-y-condiciones/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
      { loc: `${SITE_URL}/aviso-legal/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
      ...CLUSTERS.map((c) => {
        const clusterLatest =
          published
            .filter((a) => a.cluster === c.id)
            .reduce((m, a) => ((a.updatedAt || a.releaseAt) > m ? a.updatedAt || a.releaseAt : m), LAUNCH_DATE_ISO);
        return {
          loc: `${SITE_URL}/categoria/${c.id}/`,
          lastmod: clusterLatest,
          priority: "0.8",
        };
      }),
    ];

    return new NextResponse(renderUrlSet(entries), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  }

  if (id === "transactional.xml") {
    const entries = published
      .filter((a) => a.type === "transactional")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO,
        priority: a.requiresImage ? "0.9" : "0.8",
      }));

    return new NextResponse(renderUrlSet(entries), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  }

  if (id === "informational.xml") {
    const entries = published
      .filter((a) => a.type === "informational")
      .map((a) => ({
        loc: `${SITE_URL}/${a.slug}/`,
        lastmod: a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO,
        priority: "0.7",
      }));

    return new NextResponse(renderUrlSet(entries), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
      },
    });
  }

  return new NextResponse("Not Found", { status: 404 });
}
