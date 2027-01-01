import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon | ${SITE_DOMAIN}`,
  description: `Divulgación oficial del Programa de Afiliados de Amazon en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <article className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm sm:p-11 break-words">
        <h1 className="ravel-h text-3xl sm:text-5xl">Aviso de Afiliados de Amazon.</h1>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>{" "}
          (domiciliado en {LEGAL_OWNER.address}, correo{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
            {LEGAL_OWNER.email}
          </a>
          ), participa en el Programa de Afiliados de Amazon Services LLC y el Programa de Afiliados
          de Amazon EU.
        </p>
        <p className="rounded-2xl border-l-4 border-[#c8101a] bg-[#faf5f2] p-5 text-[16px] font-bold leading-relaxed text-[#100d0c]">
          En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas
          que cumplen los requisitos aplicables.
        </p>
        <h2 className="pt-2 text-2xl font-black text-[#100d0c]">Cómo funcionan nuestros enlaces</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Al hacer clic en nuestros botones hacia Amazon España (`amazon.es`) o Amazon USA y
          Latinoamérica (`amazon.com`), el enlace incluye un identificador de rastreo de afiliado
          marcado con <code>rel=&quot;nofollow sponsored&quot;</code>. Comprar a través de estos
          enlaces <strong>nunca incrementa el precio</strong> que pagas; la pequeña comisión que
          pueda otorgar Amazon nos permite financiar nuestras pruebas editoriales y mantener
          gratuitas la calculadora de longitud y los temporizadores interactivos.
        </p>
        <h2 className="pt-2 text-2xl font-black text-[#100d0c]">Disponibilidad y precios</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Los precios, descuentos, stock y condiciones de envío que aparecen en Amazon pueden variar
          en cualquier momento. El precio vigente será siempre el que figure en la ficha oficial del
          producto en Amazon al completar tu compra.
        </p>
      </div>
      </div>
    </article>
  );
}
