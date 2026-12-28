import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Cuerdas para Saltar | ${SITE_DOMAIN}`,
  description:
    "Explora todas las comparativas de Amazon, análisis de modelos y guías de entrenamiento con cuerda activas en MiSoga.top.",
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Todas las Guías y Comparativas"
      badge="Archivo Editorial Activo · MiSoga.top"
      description="Rankings pilares, análisis individuales de cuerdas de velocidad, lastre, boxeo, modelos inteligentes, alfombrillas, temporizadores y técnicas de entrenamiento en español."
      articles={articles}
      currentPage={1}
      basePath="/guias"
    />
  );
}
