import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto | ${SITE_DOMAIN}`,
  description: `Datos identificativos legales y canales de contacto directo de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <article className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm sm:p-11 break-words">
        <h1 className="ravel-h text-3xl sm:text-5xl">Aviso Legal y Contacto.</h1>
        <div className="rounded-2xl border border-[#100d0c]/12 bg-[#faf5f2] p-6 text-sm leading-relaxed text-[#100d0c]/85">
          <p>
            <strong>Sitio web:</strong> {SITE_DOMAIN} ({SITE_URL})
          </p>
          <p>
            <strong>Propietario y responsable legal:</strong>{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
          </p>
          <p>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </p>
          <p>
            <strong>Correo electrónico de contacto:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Para correcciones técnicas, consultas editoriales, avisos legales o preguntas sobre el
          contenido publicado en {SITE_DOMAIN}, escríbenos directamente a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.email}
          </a>{" "}
          y responderemos a la mayor brevedad.
        </p>
      </div>
      </div>
    </article>
  );
}
