import Image from "next/image";
import Link from "next/link";
import type { ProductoCatalogo } from "@/lib/catalogo";
import { Flor } from "./Flores";
import { Precio } from "./Precio";
import { Cinta } from "./Recorte";

// Tarjeta de recorte: cinta dorada arriba, foto con marco blanco, nombre en etiqueta y ocasiones en lista
export function TarjetaProducto({ producto }: { producto: ProductoCatalogo }) {
  return (
    <article className="tarjeta relative flex flex-col px-4 pt-7 pb-4 transition hover:-translate-y-1" data-testid="producto">
      <Cinta />
      <Link href={`/producto/${producto.id}`} className="group relative block aspect-[4/5]">
        <span aria-hidden="true" className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-xl bg-rosa/40" />
        <span className="absolute inset-0 overflow-hidden rounded-xl border-4 border-white bg-rosa-claro">
          <Image
            src={producto.foto}
            alt={producto.nombre}
            fill
            sizes="(min-width: 1024px) 220px, (min-width: 640px) 40vw, 75vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </span>
        <Flor className="absolute -right-3 -bottom-3 w-10 drop-shadow-sm" />
        {producto.precioAntes && (
          <span className="absolute top-3 left-3 rounded-full bg-rosa px-2.5 py-1 text-sm font-bold text-white shadow">-{producto.descuento}%</span>
        )}
      </Link>
      <h3 className="mx-auto mt-4 rounded-lg bg-rosa px-3 py-1.5 text-center text-[13px] leading-tight font-semibold tracking-wide text-white uppercase">
        {producto.nombre}
      </h3>
      <p className="mt-3 text-sm text-suave">{producto.descripcion}</p>
      <ul className="mt-2 mb-3 flex-1 list-disc pl-5 text-xs tracking-wider text-rosa uppercase marker:text-dorado">
        {producto.ocasiones.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      <Precio producto={producto} />
      <Link href={`/producto/${producto.id}`} className="btn-primario mt-2 py-1.5 text-sm">
        Ver detalle
      </Link>
    </article>
  );
}
