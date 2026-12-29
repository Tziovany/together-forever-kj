import type { Metadata } from "next";
import { LogoCompleto, LogoIcono, PALETA_MARCA } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Marca",
  robots: { index: false, follow: false },
};

// Hoja de marca: el logo original y sus colores, para revisar y compartir con quien haga diseño o impresión
export default function PaginaMarca() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="titulo mb-6">Logo Together Forever</h1>

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <section className="tarjeta p-6 text-center" data-testid="logo-principal">
          <h2 className="mb-4 font-semibold">Logo</h2>
          <LogoCompleto className="mx-auto h-auto w-full max-w-[300px]" arriba />
          <p className="mt-3 text-sm text-suave">
            Trazado en vector desde el logo original: completo (la “T” y la “r” cortadas se rehicieron con letras del mismo logo), sin la línea del teléfono y con fondo transparente.
          </p>
          <a href="/marca/logo-together-forever.svg" download className="btn-suave mt-3 px-4 py-2 text-sm">Descargar logo SVG</a>
        </section>
        <section className="tarjeta p-6 text-center">
          <h2 className="mb-4 font-semibold">Emblema (ícono de la pestaña)</h2>
          <LogoIcono className="mx-auto h-auto w-full max-w-[220px]" />
          <a href="/marca/emblema-together-forever.svg" download className="btn-suave mt-3 px-4 py-2 text-sm">Descargar emblema SVG</a>
        </section>
      </div>

      <section className="tarjeta mb-6 p-6">
        <h2 className="mb-4 text-center font-semibold">Foto de perfil (Instagram / WhatsApp)</h2>
        <div className="flex flex-wrap justify-center gap-5">
          {["#fdf8f2", "#fbeef0", "#ffffff"].map((fondo) => (
            <div key={fondo} className="grid size-40 place-items-center overflow-hidden rounded-full border border-borde" style={{ background: fondo }}>
              <LogoCompleto className="h-auto w-[7.5rem]" />
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta mb-6 p-6">
        <h2 className="mb-4 text-center font-semibold">Colores (tomados del logo)</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {PALETA_MARCA.map((c) => (
            <div key={c.hex} className="text-center text-xs">
              <div className="mb-1 size-16 rounded-2xl border border-borde" style={{ background: c.hex }} />
              <div className="font-semibold">{c.nombre}</div>
              <div className="text-suave">{c.hex}</div>
            </div>
          ))}
        </div>
      </section>

      <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm">
        El SVG se trazó desde una imagen de 150 × 150 px: a tamaño normal se ve igual al original, pero de muy cerca los degradados
        dorados se ven en franjas. Si aparece el archivo original del diseño (Canva, Illustrator), conviene usar ese para imprimir en grande.
      </p>
    </main>
  );
}
