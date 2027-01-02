// Mensajes que el público envía desde la página para el vendedor: validación y enlaces de WhatsApp.
// Son funciones puras: dónde se guardan lo decide el buzón (src/lib/buzon.ts).
import { WHATSAPP } from "./catalogo";

export const MAX_TEXTO_MENSAJE = 1000;

export interface DatosMensaje {
  nombre?: string;
  telefono?: string;
  productoId?: string;
  texto?: string;
}

export interface CamposMensaje {
  nombre: string;
  telefono: string;
  productoId: string | null;
  producto: string | null; // nombre del detalle, se guarda por si luego se borra el producto
  texto: string;
}

export interface Mensaje extends CamposMensaje {
  id: string;
  creado: string;
  leido: boolean;
}

export type ResultadoMensaje = { ok: true; campos: CamposMensaje } | { ok: false; errores: string[] };

// `productos` sirve para validar el detalle elegido y guardar su nombre
export function validarMensaje(d: DatosMensaje, productos: { id: string; nombre: string }[]): ResultadoMensaje {
  const errores: string[] = [];
  const nombre = (d.nombre ?? "").trim().replace(/\s+/g, " ");
  if (nombre.length < 3 || nombre.length > 80) errores.push("Escribe tu nombre.");

  const telefono = (d.telefono ?? "").replace(/\D/g, "");
  if (!/^3\d{9}$/.test(telefono)) errores.push("El celular debe tener 10 dígitos y empezar por 3.");

  const producto = d.productoId ? (productos.find((p) => p.id === d.productoId) ?? null) : null;
  if (d.productoId && !producto) errores.push("Ese detalle ya no está en el catálogo.");

  const texto = (d.texto ?? "").trim();
  if (texto.length < 10) errores.push("Cuéntanos un poco más en el mensaje (mínimo 10 letras).");
  if (texto.length > MAX_TEXTO_MENSAJE) errores.push(`El mensaje no puede pasar de ${MAX_TEXTO_MENSAJE} caracteres.`);

  if (errores.length) return { ok: false, errores };
  return { ok: true, campos: { nombre, telefono, productoId: producto?.id ?? null, producto: producto?.nombre ?? null, texto } };
}

// El formulario abre WhatsApp con todo el mensaje escrito hacia el número del negocio
export function enlaceMensajeWhatsApp(m: CamposMensaje, numero = WHATSAPP): string {
  const saludo = [`Hola, soy ${m.nombre} (cel. ${m.telefono}).`, m.producto ? `Me interesa: ${m.producto}.` : ""].filter(Boolean).join("\n");
  return `https://wa.me/${numero}?text=${encodeURIComponent(`${saludo}\n\n${m.texto}`)}`;
}

// El vendedor responde al celular del cliente
export function enlaceRespuesta(m: Mensaje): string {
  const saludo = `Hola ${m.nombre.split(" ")[0]}, te escribimos de Together Forever por tu mensaje${m.producto ? ` sobre “${m.producto}”` : ""}.`;
  return `https://wa.me/57${m.telefono}?text=${encodeURIComponent(saludo)}`;
}

export function ordenarMensajes(mensajes: Mensaje[]): Mensaje[] {
  return [...mensajes].sort((a, b) => b.creado.localeCompare(a.creado));
}

export function contarSinLeer(mensajes: Mensaje[]): number {
  return mensajes.filter((m) => !m.leido).length;
}
