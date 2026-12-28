import type { Metadata } from "next";
import { Fredoka, Pacifico } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
const pacifico = Pacifico({ variable: "--font-pacifico", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO_URL ?? "http://localhost:3000"),
  title: {
    default: "Together Forever · Detalles en Bogotá",
    template: "%s · Together Forever",
  },
  description: "Cuadros con luz, ramos eternos, osos de rosas y cajas sorpresa personalizados con entrega en Bogotá.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${fredoka.variable} ${pacifico.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
