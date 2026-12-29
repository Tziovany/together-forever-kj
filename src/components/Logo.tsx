// Logo de KM Together Forever. Archivo maestro: public/marca/logo-together-forever.svg (trazado del logo original,
// completo y sin la línea del teléfono). Estas imágenes PNG se exportan desde ese SVG porque pesan menos en la web.
import Image from "next/image";
import emblema from "@/assets/marca/emblema-original.png";
import logo from "@/assets/marca/logo-original.png";

export const PALETA_MARCA = [
  { nombre: "Dorado", hex: "#c49a4c" },
  { nombre: "Dorado oscuro", hex: "#a67c35" },
  { nombre: "Rosa pastel", hex: "#f4c3cc" },
  { nombre: "Rosa", hex: "#b45a75" },
  { nombre: "Verde salvia", hex: "#7f9a6c" },
  { nombre: "Crema", hex: "#fdf8f2" },
  { nombre: "Café", hex: "#4a3527" },
];

const ALT = "KM Together Forever - detalles que perduran";

export function LogoCompleto({ className = "", arriba = false }: { className?: string; arriba?: boolean }) {
  return <Image src={logo} alt={ALT} className={className} loading={arriba ? "eager" : "lazy"} />;
}

// Solo el emblema: aro dorado, KM, flor y mariposa
export function LogoIcono({ className = "" }: { className?: string }) {
  return <Image src={emblema} alt="KM Together Forever" className={className} />;
}
