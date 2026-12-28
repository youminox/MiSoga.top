import { NextResponse } from "next/server";
import { getPublishedArticleIndex } from "@/lib/articles";
import { LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET() {
  const published = getPublishedArticleIndex();
  const latestDate =
    published.reduce((max, a) => {
      const d = a.updatedAt || a.releaseAt || LAUNCH_DATE_ISO;
      return d > max ? d : max;
    }, LAUNCH_DATE_ISO) || LAUNCH_DATE_ISO;

  const sitemaps = [
    `${SITE_URL}/sitemaps/pages.xml`,
    `${SITE_URL}/sitemaps/transactional.xml`,
    `${SITE_URL}/sitemaps/informational.xml`,
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${latestDate}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
