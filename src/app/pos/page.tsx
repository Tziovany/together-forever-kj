import type { Metadata } from "next";
import { PanelPos } from "@/components/pos/PanelPos";

export const metadata: Metadata = {
  title: "POS del vendedor",
  robots: { index: false, follow: false },
};

export default function PaginaPos() {
  return <PanelPos />;
}
