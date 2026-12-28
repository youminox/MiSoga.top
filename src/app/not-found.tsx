import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-6 py-32">
      <div className="max-w-xl rounded-[2rem] border border-[#100d0c]/12 bg-white p-10 text-center shadow-sm">
        <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
          Error 404 · Página no encontrada
        </span>
        <h1 className="ravel-h mt-4 text-4xl sm:text-5xl">Esta cuerda se escapó del ring.</h1>
        <p className="mt-4 text-base text-[#100d0c]/75">
          La URL que buscas no existe o todavía no forma parte de nuestra guía publicada. Usa la
          calculadora de longitud, el temporizador o explora nuestras comparativas activas.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn text-base">
            Ir a la portada
          </Link>
          <Link
            href="/calculadora-longitud/"
            className="inline-flex min-h-[56px] items-center justify-center rounded-full border border-[#100d0c]/20 px-6 text-base font-black text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
          >
            Calculadora de longitud
          </Link>
        </div>
      </div>
    </section>
  );
}
