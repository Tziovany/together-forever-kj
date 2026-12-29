import { formatoPesos, type ProductoCatalogo } from "@/lib/catalogo";

// Precio del catálogo: con descuento vigente muestra el anterior tachado y la etiqueta del porcentaje
export function Precio({ producto, grande = false }: { producto: ProductoCatalogo; grande?: boolean }) {
  const { precioFinal, precioAntes, descuento } = producto;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-1.5 font-bold text-rosa ${grande ? "text-xl" : ""}`} data-testid="precio">
      <small className="text-sm font-normal text-suave">Desde</small>
      {precioAntes && <s className="text-sm font-normal text-suave">{formatoPesos(precioAntes)}</s>}
      <span>{formatoPesos(precioFinal)}</span>
      {precioAntes && <span className="rounded-full bg-rosa px-2 py-0.5 text-xs text-white">-{descuento}%</span>}
    </p>
  );
}
