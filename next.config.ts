import type { NextConfig } from "next";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  // En Docker (NEXT_OUTPUT=standalone) genera un servidor mínimo en .next/standalone.
  // En local queda apagado: en Windows ese modo necesita permisos para crear enlaces simbólicos.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  // Fotos subidas desde el gestor de productos (Supabase Storage)
  images: {
    remotePatterns: supabase ? [new URL(`${supabase}/storage/v1/object/public/productos/**`)] : [],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
