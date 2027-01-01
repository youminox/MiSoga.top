import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Términos y Condiciones | ${SITE_DOMAIN}`,
  description: `Condiciones de uso, propiedad intelectual y alcance deportivo orientativo de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <article className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm sm:p-11 break-words">
        <h1 className="ravel-h text-3xl sm:text-5xl">Términos y Condiciones de Uso.</h1>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          El acceso y navegación por <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          (Lima, Peru · {LEGAL_OWNER.email}), implica la aceptación de estos términos.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">1. Naturaleza informativa y deportiva</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Las guías de entrenamiento, rutinas, estimaciones calóricas, la calculadora orientativa de
          longitud de cuerda y los temporizadores de intervalos de {SITE_DOMAIN} tienen fines
          exclusivamente informativos y educativos. No sustituyen la evaluación médica ni la
          supervisión de un fisioterapeuta o médico del deporte.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">2. Propiedad intelectual</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Los textos, tablas comparativas, herramientas interactivas y diseños originales de{" "}
          {SITE_DOMAIN} pertenecen a {LEGAL_OWNER.name}. Las marcas comerciales de fabricantes de
          equipamiento deportivo mencionadas en nuestras comparativas pertenecen a sus respectivos
          titulares y se citan únicamente con fines descriptivos e informativos.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">3. Enlaces a terceros</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          {SITE_DOMAIN} no gestiona pagos ni envíos directos; las compras realizadas a través de
          enlaces de afiliado se formalizan exclusivamente dentro de Amazon bajo sus propios
          términos de venta y garantía.
        </p>
      </div>
      </div>
    </article>
  );
}
