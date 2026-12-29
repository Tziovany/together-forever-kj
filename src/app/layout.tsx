import type { Metadata } from "next";
import { Cinzel, Fredoka, Great_Vibes } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
// Fuentes del logo original: Cinzel (KM y lema) y Great Vibes (Together Forever y títulos)
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["600"] });
const greatVibes = Great_Vibes({ variable: "--font-great-vibes", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  // || y no ??: en Docker la variable puede llegar vacía
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO_URL || "http://localhost:3000"),
  title: {
    default: "Together Forever · Detalles en Bogotá",
    template: "%s · Together Forever",
  },
  description: "Cuadros con luz, ramos eternos, osos de rosas y cajas sorpresa personalizados con entrega en Bogotá.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${fredoka.variable} ${cinzel.variable} ${greatVibes.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
