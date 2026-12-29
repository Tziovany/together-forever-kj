"use server";
// Refresca el catálogo público después de que el vendedor guarda un cambio.
// Verifica con Supabase que el token pertenece a un vendedor antes de tocar la caché.
import { updateTag } from "next/cache";
import { ETIQUETA_PRODUCTOS } from "@/lib/productos";
import { supabaseConfigurado, supabaseServidor } from "@/lib/supabase";

export async function refrescarCatalogo(token: string | null): Promise<{ ok: boolean }> {
  if (!supabaseConfigurado) return { ok: true }; // modo demostración: el catálogo no cambia
  if (!token) return { ok: false };
  const { data, error } = await supabaseServidor(token).rpc("es_vendedor");
  if (error || data !== true) return { ok: false };
  updateTag(ETIQUETA_PRODUCTOS);
  return { ok: true };
}
