import { NextResponse, type NextRequest } from "next/server";
import { buscarProducto } from "@/lib/catalogo";

// Con Cache Components la página responde 200 antes de saber si el producto existe.
// Aquí se revisa primero, para que un producto inexistente devuelva 404 de verdad.
export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split("/")[2];
  if (!buscarProducto(id)) {
    // Ruta que no existe: Next.js responde con app/not-found.tsx y estado 404
    return NextResponse.rewrite(new URL("/producto-no-encontrado", request.url));
  }
}

export const config = {
  matcher: "/producto/:id",
};
