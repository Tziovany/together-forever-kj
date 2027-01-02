import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Garabato } from "@/components/Flores";
import { FormularioPedido } from "@/components/FormularioPedido";
import { GaleriaProducto } from "@/components/GaleriaProducto";
import { Precio } from "@/components/Precio";
import { Cinta, HojaCuadriculada, TituloEtiqueta } from "@/components/Recorte";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { enlaceProducto, formatoPesos, nombreCategoria, relacionados } from "@/lib/catalogo";
import { config } from "@/lib/config";
import { obtenerProducto, obtenerProductos } from "@/lib/productos";

// Con Cache Components debe devolver al menos uno; los productos nuevos se generan en la primera visita
export async function generateStaticParams() {
  const ids = (await obtenerProductos()).map((p) => ({ id: p.id }));
  return ids.length ? ids : [{ id: "sin-productos" }];
}

export async function generateMetadata({ params }: PageProps<"/producto/[id]">): Promise<Metadata> {
  const producto = await obtenerProducto((await params).id);
  if (!producto) return {};
  return {
    title: producto.nombre,
    description: `${producto.descripcion} Desde ${formatoPesos(producto.precioFinal)}. Entrega en Bogotá.`,
    openGraph: { images: [producto.foto] },
  };
}

export default async function PaginaProducto({ params }: PageProps<"/producto/[id]">) {
  const producto = await obtenerProducto((await params).id);
  if (!producto) notFound();
  const otros = relacionados(await obtenerProductos(), producto);

  return (
    <HojaCuadriculada className="py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <Link href="/#catalogo" className="mb-6 inline-block rounded-full border-2 border-rosa bg-white px-4 py-1.5 font-semibold text-rosa shadow-[3px_3px_0_rgb(180_90_117/0.35)]">
          ← Volver al catálogo
        </Link>

        <article className="tarjeta relative grid gap-8 p-5 sm:p-8 md:grid-cols-[1fr_1.1fr]">
          <Cinta className="left-1/2 w-28 -translate-x-1/2 -rotate-2" />
          <GaleriaProducto nombre={producto.nombre} fotos={[producto.foto, ...producto.galeria]} />

          <div className="flex flex-col items-start gap-3">
            <span className="rounded-lg bg-rosa px-3 py-1.5 text-[13px] font-semibold tracking-wide text-white uppercase">
              {nombreCategoria(producto.categoria)}
            </span>
            <h1 className="text-3xl leading-tight font-bold sm:text-4xl">{producto.nombre}</h1>
            <Garabato className="-mt-2 w-32 text-dorado" />
            <Precio producto={producto} grande />
            {producto.precioAntes && producto.descuentoHasta && (
              <p className="-mt-2 text-sm text-suave">Descuento válido hasta el {producto.descuentoHasta}</p>
            )}
            <p className="text-suave">{producto.descripcion}</p>

            <div className="w-full rounded-2xl border-2 border-dashed border-rosa/50 bg-white/70 p-4">
              <h2 className="mb-2 font-script text-3xl text-dorado-oscuro">Puedes personalizar</h2>
              <ul className="flex flex-wrap gap-2 text-sm">
                {["📸 Tus fotos", "✍️ Nombres y frase", "🎨 Colores"].map((x) => (
                  <li key={x} className="rounded-full border-2 border-rosa bg-white px-3 py-1 font-semibold text-rosa">{x}</li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-1 text-sm font-semibold text-suave">Ideal para</h2>
              <ul className="list-disc pl-5 text-sm tracking-wider text-rosa uppercase marker:text-dorado">
                {producto.ocasiones.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>

            {config.pedidosEnLinea ? (
              // El formulario usa la fecha de hoy, así que se arma en el navegador (Suspense)
              <Suspense fallback={<p className="text-suave">Cargando formulario…</p>}>
                <FormularioPedido producto={producto} />
              </Suspense>
            ) : (
              <a href={enlaceProducto(producto)} target="_blank" rel="noopener" className="btn-whatsapp mt-2" data-testid="pedir-whatsapp">
                Pedir por WhatsApp
              </a>
            )}
            <small className="text-suave">El precio final depende del tamaño y la personalización.</small>
            <Link href="/#escribenos" className="text-sm font-semibold text-rosa underline decoration-dorado decoration-2 underline-offset-4">
              ¿Lo quieres distinto? Cuéntanos tu idea →
            </Link>
          </div>
        </article>

        {otros.length > 0 && (
          <section className="mt-16">
            <div className="mb-10 text-center">
              <TituloEtiqueta chico>También te puede gustar</TituloEtiqueta>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-x-6 gap-y-10">
              {otros.map((p) => (
                <TarjetaProducto key={p.id} producto={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </HojaCuadriculada>
  );
}
