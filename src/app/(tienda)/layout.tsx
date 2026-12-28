import Link from "next/link";
import { LogoCompleto } from "@/components/Logo";
import { IconoWhatsApp } from "@/components/IconoWhatsApp";
import { enlaceSaludo } from "@/lib/catalogo";

export default function LayoutTienda({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-borde bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <Link href="/" aria-label="Inicio" className="block w-56 max-w-[60vw]">
            <LogoCompleto className="w-full" />
          </Link>
          <nav className="flex items-center gap-5 font-semibold">
            <Link href="/#catalogo" className="hidden md:inline">Catálogo</Link>
            <Link href="/#como-pedir" className="hidden md:inline">Cómo pedir</Link>
            <Link href="/#catalogo" className="btn-primario px-4 py-1.5 text-sm">Ver detalles</Link>
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-8 bg-tinta py-7 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
          <span>© Together Forever · Detalles que perduran · Bogotá</span>
          <span>
            WhatsApp{" "}
            <a href={enlaceSaludo} target="_blank" rel="noopener" className="text-amarillo underline">
              301 674 8224
            </a>
          </span>
        </div>
      </footer>

      <a
        href={enlaceSaludo}
        target="_blank"
        rel="noopener"
        aria-label="WhatsApp"
        className="fixed right-4 bottom-4 z-20 grid size-14 place-items-center rounded-full bg-whatsapp shadow-lg"
      >
        <IconoWhatsApp className="size-7 fill-white" />
      </a>
    </>
  );
}
