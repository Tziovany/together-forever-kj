import Image from "next/image";
import Link from "next/link";
import type { ProductoCatalogo } from "@/lib/catalogo";
import { Precio } from "./Precio";

export function TarjetaProducto({ producto }: { producto: ProductoCatalogo }) {
  return (
    <article className="tarjeta flex flex-col overflow-hidden" data-testid="producto">
      <Link href={`/producto/${producto.id}`} className="relative block aspect-[3/4] bg-rosa-claro">
        <Image src={producto.foto} alt={producto.nombre} fill sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 90vw" className="object-cover" />
        {producto.precioAntes && (
          <span className="absolute top-3 left-3 rounded-full bg-rosa px-2.5 py-1 text-sm font-bold text-white shadow">-{producto.descuento}%</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5 pb-4">
        <h3 className="font-semibold leading-tight">{producto.nombre}</h3>
        <p className="flex-1 text-sm text-suave">{producto.descripcion}</p>
        <Precio producto={producto} />
        <Link href={`/producto/${producto.id}`} className="btn-primario py-1.5 text-sm">
          Ver detalle
        </Link>
      </div>
    </article>
  );
}
