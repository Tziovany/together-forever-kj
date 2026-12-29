// Lectura del catálogo en el servidor. Se guarda en caché (etiqueta "productos") y se refresca
// cada hora o al instante cuando el vendedor guarda un cambio (src/app/pos/acciones.ts).
import { cacheLife, cacheTag } from "next/cache";
import { hoyBogota, paraCatalogo, PRODUCTOS_BASE, type Producto, type ProductoCatalogo } from "./catalogo";
import { desdeFila, supabaseConfigurado, supabaseServidor, type FilaProducto } from "./supabase";

export const ETIQUETA_PRODUCTOS = "productos";

async function leerTodos(): Promise<Producto[]> {
  if (!supabaseConfigurado) return PRODUCTOS_BASE;
  const { data, error } = await supabaseServidor()
    .from("productos")
    .select("*")
    .eq("visible", true)
    .order("orden")
    .order("creado");
  if (error) throw new Error(`No se pudo leer el catálogo: ${error.message}`);
  return (data as FilaProducto[]).map(desdeFila);
}

// Productos visibles con el precio del día (incluye descuentos vigentes)
export async function obtenerProductos(): Promise<ProductoCatalogo[]> {
  "use cache";
  cacheTag(ETIQUETA_PRODUCTOS);
  cacheLife("hours");
  const hoy = hoyBogota(new Date());
  return (await leerTodos()).filter((p) => p.visible).map((p) => paraCatalogo(p, hoy));
}

export async function obtenerProducto(id: string): Promise<ProductoCatalogo | null> {
  return (await obtenerProductos()).find((p) => p.id === id) ?? null;
}
