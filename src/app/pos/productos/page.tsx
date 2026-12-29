import type { Metadata } from "next";
import { GestorProductos } from "@/components/pos/GestorProductos";

export const metadata: Metadata = { title: "Productos · POS" };

export default function PaginaProductos() {
  return <GestorProductos />;
}
