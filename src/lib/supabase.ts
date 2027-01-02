// Conexión con Supabase. Si faltan las variables, la web funciona con PRODUCTOS_BASE y el POS en modo demostración.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Categoria, Producto } from "./catalogo";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const LLAVE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const supabaseConfigurado = Boolean(URL && LLAVE);
export const BUCKET_FOTOS = "productos";

// Origen de las fotos subidas, para permitirlas en next/image
export const ORIGEN_FOTOS = URL ? `${URL}/storage/v1/object/public/${BUCKET_FOTOS}/` : "";

let clienteNavegador: SupabaseClient | null = null;

// En el navegador: guarda la sesión del vendedor (una sola instancia)
export function supabaseNavegador(): SupabaseClient {
  clienteNavegador ??= createClient(URL, LLAVE);
  return clienteNavegador;
}

// En el servidor: sin sesión propia. Con `token` actúa como ese usuario (para verificar que es vendedor)
export function supabaseServidor(token?: string): SupabaseClient {
  return createClient(URL, LLAVE, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  });
}

export interface FilaProducto {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  descuento: number;
  descuento_hasta: string | null;
  descripcion: string;
  ocasiones: string[];
  foto: string;
  galeria?: string[]; // puede faltar si aún no se corrió la versión nueva de supabase/esquema.sql
  visible: boolean;
  orden: number;
}

export function desdeFila(f: FilaProducto): Producto {
  return {
    id: f.id,
    nombre: f.nombre,
    categoria: f.categoria as Categoria,
    precio: f.precio,
    descuento: f.descuento,
    descuentoHasta: f.descuento_hasta,
    descripcion: f.descripcion,
    ocasiones: f.ocasiones,
    foto: f.foto,
    galeria: f.galeria ?? [],
    visible: f.visible,
  };
}

export function aFila(p: Producto): Omit<FilaProducto, "orden"> {
  return {
    id: p.id,
    nombre: p.nombre,
    categoria: p.categoria,
    precio: p.precio,
    descuento: p.descuento,
    descuento_hasta: p.descuentoHasta,
    descripcion: p.descripcion,
    ocasiones: p.ocasiones,
    foto: p.foto,
    galeria: p.galeria,
    visible: p.visible,
  };
}
