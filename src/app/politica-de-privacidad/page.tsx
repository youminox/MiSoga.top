import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Política de Privacidad | ${SITE_DOMAIN}`,
  description: `Política de privacidad, cookies, Google AdSense y protección de datos de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <article className="pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl">
        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/12 bg-white p-5 shadow-sm sm:p-11 break-words">
        <h1 className="ravel-h text-3xl sm:text-5xl">Política de Privacidad.</h1>
        <p className="text-sm font-mono text-[#100d0c]/60">
          Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
        </p>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          En <strong>{SITE_DOMAIN}</strong> respetamos tu privacidad y tratamos la información con
          transparencia. Esta web pertenece a{" "}
          <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.name}
          </Link>
          , domiciliado en {LEGAL_OWNER.address}.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">1. Datos técnicos y preferencias locales</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Para mejorar tu experiencia, {SITE_DOMAIN} puede guardar en el almacenamiento local de tu
          navegador (`localStorage`) tu región preferida de tienda Amazon (España o USA/Latam) y un
          identificador anónimo de sesión cuando utilizas voluntariamente nuestro chat de asistencia
          en línea. No solicitamos datos bancarios ni vendemos datos personales a terceros.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">2. Google AdSense y Cookies de terceros</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Este sitio puede mostrar anuncios mediante Google AdSense. Google y sus socios utilizan
          cookies para publicar anuncios basados en visitas anteriores a este u otros sitios web.
          Puedes gestionar o inhabilitar la publicidad personalizada desde la configuración de
          anuncios de Google o desde las preferencias de cookies de tu navegador.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">3. Enlaces externos y Amazon</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Al hacer clic en enlaces hacia Amazon (`amazon.es` o `amazon.com`), pasarás a regirte por
          las políticas de privacidad y cookies de Amazon.
        </p>
        <h2 className="text-xl font-black text-[#100d0c]">4. Derechos y contacto</h2>
        <p className="text-[16px] leading-[1.7] text-[#100d0c]/85">
          Para ejercer tus derechos de acceso, rectificación o eliminación de consultas enviadas por
          correo o chat, escríbenos a{" "}
          <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
            {LEGAL_OWNER.email}
          </a>
          .
        </p>
      </div>
      </div>
    </article>
  );
}
