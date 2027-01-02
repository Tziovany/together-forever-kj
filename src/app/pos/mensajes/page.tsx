import type { Metadata } from "next";
import { BandejaMensajes } from "@/components/pos/BandejaMensajes";

export const metadata: Metadata = { title: "Mensajes · POS" };

export default function PaginaMensajes() {
  return <BandejaMensajes />;
}
