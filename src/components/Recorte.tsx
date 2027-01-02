// Piezas del estilo "álbum de recortes" que comparten el catálogo, la ficha de producto y el POS
import { Flor, Garabato, Mariposa, PapelRasgado, Ramito } from "./Flores";

type Hijos = { children: React.ReactNode; className?: string };

// Cinta adhesiva dorada pegada arriba de una tarjeta (el padre debe ser `relative`)
export function Cinta({ className = "left-1/2 -translate-x-1/2 -rotate-3" }: { className?: string }) {
  return <span aria-hidden="true" className={`absolute -top-3 h-6 w-20 bg-dorado-claro/80 shadow-sm ${className}`} />;
}

// Título en etiqueta de tela rosa con costura, cinta dorada y flores a los lados
export function TituloEtiqueta({ children, como: Etiqueta = "h2", chico = false, className = "" }: Hijos & { como?: "h1" | "h2"; chico?: boolean }) {
  return (
    <div className={`relative inline-block -rotate-2 rounded-2xl bg-rosa text-white shadow-[6px_6px_0_rgb(74_53_39/0.2)] ${chico ? "px-8 pt-1 pb-2" : "px-10 pt-2 pb-3 sm:px-14"} ${className}`}>
      <span aria-hidden="true" className="absolute inset-1.5 rounded-xl border-2 border-dashed border-white/45" />
      <Cinta className="left-1/2 w-24 -translate-x-1/2 rotate-3" />
      <Etiqueta className={`relative font-script font-normal ${chico ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"}`}>{children}</Etiqueta>
      <Garabato className={`relative mx-auto -mt-1 text-dorado-claro ${chico ? "w-24" : "w-36"}`} />
      <Flor className={`absolute top-1/2 -translate-y-1/2 drop-shadow-sm ${chico ? "-left-4 w-8" : "-left-6 w-12"}`} />
      <Flor className={`absolute drop-shadow-sm ${chico ? "-right-3 -bottom-2 w-7" : "-right-5 -bottom-3 w-10"}`} />
    </div>
  );
}

// Papel cuadriculado rosa con bordes rasgados y ramitos en las esquinas
export function HojaCuadriculada({ children, className = "", id, abajo = true }: Hijos & { id?: string; abajo?: boolean }) {
  return (
    <section id={id} className={`papel-cuadriculado relative overflow-hidden ${className}`}>
      <PapelRasgado className="absolute inset-x-0 top-0 h-8 w-full sm:h-10" />
      {abajo && <PapelRasgado abajo className="absolute inset-x-0 bottom-0 h-8 w-full sm:h-10" />}
      <Ramito className="pointer-events-none absolute top-6 -right-10 w-40 rotate-[200deg] drop-shadow-md sm:w-56" />
      <Ramito className="pointer-events-none absolute bottom-4 -left-12 w-44 rotate-[30deg] drop-shadow-md sm:w-60" />
      <Mariposa className="pointer-events-none absolute top-16 left-[12%] hidden w-12 -rotate-12 motion-safe:animate-mecer sm:block" />
      <div className="relative">{children}</div>
    </section>
  );
}
