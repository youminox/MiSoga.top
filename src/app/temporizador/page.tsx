import type { Metadata } from "next";
import Link from "next/link";
import JumpRopeIntervalTimer from "@/components/JumpRopeIntervalTimer";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Temporizador de Intervalos para Saltar la Cuerda, Boxeo, Tabata y EMOM",
  description:
    "Temporizador interactivo online gratuito con campana de gimnasio y aviso de últimos 10 segundos para organizar rondas de boxeo, circuitos HIIT, Tabata y EMOM con cuerda.",
  alternates: { canonical: `${SITE_URL}/temporizador/` },
};

export default function TemporizadorPage() {
  return (
    <div className="pt-24">
      <div className="wrap pb-2 pt-6">
        <nav className="flex items-center gap-2 text-xs font-bold text-[#100d0c]/65">
          <Link href="/" className="hover:text-[#c8101a]">
            Inicio
          </Link>
          <span>/</span>
          <span className="text-[#100d0c]">Temporizador de Intervalos</span>
        </nav>
      </div>
      <JumpRopeIntervalTimer />
    </div>
  );
}
