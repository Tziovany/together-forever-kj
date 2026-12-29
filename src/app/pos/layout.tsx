import type { Metadata } from "next";
import { MarcoPos } from "@/components/pos/MarcoPos";

export const metadata: Metadata = {
  title: "POS del vendedor",
  robots: { index: false, follow: false },
};

export default function LayoutPos({ children }: LayoutProps<"/pos">) {
  return <MarcoPos>{children}</MarcoPos>;
}
