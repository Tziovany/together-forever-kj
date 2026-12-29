import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormularioPedido } from "@/components/FormularioPedido";
import { Precio } from "@/components/Precio";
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
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/#catalogo" className="mb-4 inline-block font-semibold text-rosa">← Volver al catálogo</Link>

      <article className="tarjeta grid overflow-hidden md:grid-cols-[1fr_1.1fr]">
        <div className="relative aspect-[3/4] bg-rosa-claro">
          <Image src={producto.foto} alt={producto.nombre} fill loading="eager" sizes="(min-width: 768px) 500px, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col items-start gap-3 p-6">
          <span className="sello">{nombreCategoria(producto.categoria)}</span>
          <h1 className="text-3xl font-bold">{producto.nombre}</h1>
          <Precio producto={producto} grande />
          {producto.precioAntes && producto.descuentoHasta && (
            <p className="-mt-2 text-sm text-suave">Descuento válido hasta el {producto.descuentoHasta}</p>
          )}
          <p className="text-suave">{producto.descripcion}</p>
          <h2 className="mt-1 font-semibold">Puedes personalizar</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            <li className="rounded-full bg-rosa-claro px-3 py-1">📸 Tus fotos</li>
            <li className="rounded-full bg-rosa-claro px-3 py-1">✍️ Nombres y frase</li>
            <li className="rounded-full bg-rosa-claro px-3 py-1">🎨 Colores</li>
          </ul>
          <div className="flex flex-wrap gap-2">
            {producto.ocasiones.map((o) => (
              <span key={o} className="sello">#{o}</span>
            ))}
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
        </div>
      </article>

      {otros.length > 0 && (
        <section className="mt-10">
          <h2 className="titulo mb-4">También te puede gustar</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-[18px]">
            {otros.map((p) => (
              <TarjetaProducto key={p.id} producto={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
