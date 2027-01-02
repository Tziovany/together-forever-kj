"use client";
import { useSyncExternalStore } from "react";

const suscribir = (avisar: () => void) => {
  addEventListener("scroll", avisar, { passive: true });
  return () => removeEventListener("scroll", avisar);
};

// Encabezado fijo arriba: transparente sobre la portada y con fondo crema apenas se desliza la página
export function BarraSuperior({ children }: { children: React.ReactNode }) {
  const deslizado = useSyncExternalStore(suscribir, () => scrollY > 8, () => false);
  return (
    <header
      className={`sticky top-0 z-10 h-24 border-b transition-colors duration-300 ${
        deslizado ? "border-borde bg-crema/90 shadow-suave backdrop-blur" : "border-transparent bg-transparent"
      }`}
    >
      {children}
    </header>
  );
}
