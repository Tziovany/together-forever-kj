import { NextResponse, type NextRequest } from "next/server";
import { buscarProducto, PRODUCTOS_BASE } from "@/lib/catalogo";

const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const LLAVE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// ¿El producto existe y está visible? Si Supabase no responde se deja pasar (la página resuelve).
async function existe(id: string): Promise<boolean> {
  if (!URL_SUPABASE || !LLAVE) return buscarProducto(id, PRODUCTOS_BASE) !== null;
  try {
    const r = await fetch(`${URL_SUPABASE}/rest/v1/productos?select=id&visible=eq.true&id=eq.${encodeURIComponent(id)}`, {
      headers: { apikey: LLAVE },
      signal: AbortSignal.timeout(2000),
    });
    if (!r.ok) return true;
    return ((await r.json()) as unknown[]).length > 0;
  } catch {
    return true;
  }
}

// Con Cache Components la página responde 200 antes de saber si el producto existe.
// Aquí se revisa primero, para que un producto inexistente devuelva 404 de verdad.
export async function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split("/")[2];
  if (!(await existe(id))) {
    // Ruta que no existe: Next.js responde con app/not-found.tsx y estado 404
    return NextResponse.rewrite(new URL("/producto-no-encontrado", request.url));
  }
}

export const config = {
  matcher: "/producto/:id",
};
