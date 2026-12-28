import Link from "next/link";
import { LogoIcono } from "@/components/Logo";

export default function NoEncontrado() {
  return (
    <main className="mx-auto max-w-md px-4 py-20 text-center">
      <LogoIcono className="mx-auto mb-4 w-28" />
      <h1 className="titulo mb-2">Ups, no encontramos ese detalle</h1>
      <p className="mb-6 text-suave">Puede que ya no esté en el catálogo.</p>
      <Link href="/" className="btn-primario">Ver el catálogo</Link>
    </main>
  );
}
