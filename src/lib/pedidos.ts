// Reglas de los pedidos: validación, creación, estados y resumen de ventas.
// Son funciones puras: no saben dónde se guardan los pedidos (hoy el navegador, luego la base de datos).
import { formatoPesos, type Producto } from "./catalogo";

export const ESTADOS = {
  nuevo: "Nuevo",
  en_proceso: "En proceso",
  listo: "Listo",
  entregado: "Entregado",
  cancelado: "Cancelado",
} as const;

export type Estado = keyof typeof ESTADOS;

export interface DatosPedido {
  cliente?: string;
  telefono?: string;
  productoId?: string;
  cantidad?: string | number;
  fechaEntrega?: string;
  localidad?: string;
  direccion?: string;
  mensaje?: string;
}

export interface Pedido {
  id: string;
  creado: string;
  cliente: string;
  telefono: string;
  productoId: string;
  producto: string;
  precio: number;
  cantidad: number;
  total: number;
  fechaEntrega: string;
  localidad: string;
  direccion: string;
  mensaje: string;
  estado: Estado;
}

export type ResultadoPedido = { ok: true; pedido: Pedido } | { ok: false; errores: string[] };

// Fecha local AAAA-MM-DD (toISOString usa UTC y en Bogotá cambiaría de día a las 7 p. m.)
export function fechaISO(d: Date): string {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

// Devuelve una lista de errores; vacía si el pedido es válido
export function validarPedido(datos: DatosPedido, hoy = new Date()): string[] {
  const errores: string[] = [];
  if (!datos.cliente || datos.cliente.trim().length < 3) errores.push("Escribe tu nombre.");
  if (!/^3\d{9}$/.test((datos.telefono ?? "").replace(/\D/g, ""))) errores.push("El celular debe tener 10 dígitos y empezar por 3.");
  if (!datos.productoId) errores.push("Elige un detalle.");
  const cantidad = Number(datos.cantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) errores.push("La cantidad debe estar entre 1 y 20.");
  if (!datos.fechaEntrega) errores.push("Elige la fecha de entrega.");
  else if (datos.fechaEntrega < fechaISO(hoy)) errores.push("La fecha de entrega no puede ser en el pasado.");
  if (!datos.localidad) errores.push("Elige la localidad de entrega.");
  if (!datos.direccion || datos.direccion.trim().length < 5) errores.push("Escribe la dirección de entrega.");
  return errores;
}

export function nuevoPedido(datos: DatosPedido, producto: Producto, existentes: Pedido[], ahora = new Date()): ResultadoPedido {
  const errores = validarPedido(datos, ahora);
  if (errores.length) return { ok: false, errores };
  const consecutivo = existentes.reduce((max, p) => Math.max(max, Number(p.id.slice(3)) || 0), 0) + 1;
  const cantidad = Number(datos.cantidad);
  return {
    ok: true,
    pedido: {
      id: "KM-" + String(consecutivo).padStart(4, "0"),
      creado: ahora.toISOString(),
      cliente: datos.cliente!.trim(),
      telefono: datos.telefono!.replace(/\D/g, ""),
      productoId: producto.id,
      producto: producto.nombre,
      precio: producto.precio,
      cantidad,
      total: producto.precio * cantidad,
      fechaEntrega: datos.fechaEntrega!,
      localidad: datos.localidad!,
      direccion: datos.direccion!.trim(),
      mensaje: (datos.mensaje ?? "").trim(),
      estado: "nuevo",
    },
  };
}

// Devuelve la lista con el estado cambiado, o null si el pedido o el estado no existen
export function cambiarEstado(pedidos: Pedido[], id: string, estado: string): Pedido[] | null {
  if (!(estado in ESTADOS) || !pedidos.some((p) => p.id === id)) return null;
  return pedidos.map((p) => (p.id === id ? { ...p, estado: estado as Estado } : p));
}

export function ordenarRecientes(pedidos: Pedido[]): Pedido[] {
  return [...pedidos].sort((a, b) => b.creado.localeCompare(a.creado));
}

// Lee pedidos guardados como texto JSON; si están dañados devuelve una lista vacía
export function parsearPedidos(crudo: string | null): Pedido[] {
  try {
    const valor = JSON.parse(crudo ?? "[]");
    return Array.isArray(valor) ? valor : [];
  } catch {
    return [];
  }
}

export function resumen(pedidos: Pedido[]) {
  const porEstado = Object.fromEntries(Object.keys(ESTADOS).map((e) => [e, 0])) as Record<Estado, number>;
  const porProducto: Record<string, number> = {};
  let vendido = 0;
  let enCurso = 0;
  for (const p of pedidos) {
    porEstado[p.estado]++;
    if (p.estado === "cancelado") continue;
    if (p.estado === "entregado") vendido += p.total;
    if (p.estado === "en_proceso" || p.estado === "listo") enCurso += p.total;
    porProducto[p.producto] = (porProducto[p.producto] ?? 0) + p.cantidad;
  }
  const masVendidos = Object.entries(porProducto)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nombre, unidades]) => ({ nombre, unidades }));
  return {
    total: pedidos.length,
    porEstado,
    vendido,
    enCurso,
    ticketPromedio: porEstado.entregado ? vendido / porEstado.entregado : 0,
    masVendidos,
  };
}

export function enlaceWhatsApp(numero: string, pedido: Pedido): string {
  const texto =
    `Hola 💖 Acabo de hacer el pedido ${pedido.id} en la web.\n` +
    `Detalle: ${pedido.producto} x${pedido.cantidad} (${formatoPesos(pedido.total)})\n` +
    `Entrega: ${pedido.fechaEntrega} en ${pedido.localidad} - ${pedido.direccion}\n` +
    (pedido.mensaje ? `Personalización: ${pedido.mensaje}\n` : "") +
    `Ahora les envío las fotos 📸`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

export function pedidosACSV(pedidos: Pedido[]): string {
  const columnas: (keyof Pedido)[] = ["id", "creado", "cliente", "telefono", "producto", "cantidad", "total", "fechaEntrega", "localidad", "direccion", "mensaje", "estado"];
  const celda = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  return [columnas.join(";"), ...pedidos.map((p) => columnas.map((c) => celda(p[c])).join(";"))].join("\n");
}
