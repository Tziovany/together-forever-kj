import Image from "next/image";
import Link from "next/link";
import { formatoPesos, type Producto } from "@/lib/catalogo";

export function TarjetaProducto({ producto }: { producto: Producto }) {
  return (
    <article className="tarjeta flex flex-col overflow-hidden" data-testid="producto">
      <Link href={`/producto/${producto.id}`} className="relative block aspect-[3/4] bg-rosa-claro">
        <Image src={producto.foto} alt={producto.nombre} fill sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 90vw" className="object-cover" />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-4 pt-3.5 pb-4">
        <h3 className="font-semibold leading-tight">{producto.nombre}</h3>
        <p className="flex-1 text-sm text-suave">{producto.descripcion}</p>
        <p className="font-bold text-rosa">
          <small className="font-normal text-suave">Desde</small> {formatoPesos(producto.precio)}
        </p>
        <Link href={`/producto/${producto.id}`} className="btn-primario py-1.5 text-sm">
          Ver detalle
        </Link>
      </div>
    </article>
  );
}
