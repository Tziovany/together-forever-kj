import { describe, expect, test } from "vitest";
import { buscarProducto, PRODUCTOS_BASE, WHATSAPP } from "@/lib/catalogo";
import { config } from "@/lib/config";
import { conEjemplos } from "@/lib/demo";
import { cambiarEstado, enlaceWhatsApp, fechaISO, nuevoPedido, ordenarRecientes, parsearPedidos, pedidosACSV, resumen, validarPedido, type Pedido } from "@/lib/pedidos";

const HOY = new Date(2026, 11, 28, 10, 0);
const cuadro = buscarProducto("cuadro-novia", PRODUCTOS_BASE)!;
const valido = {
  cliente: "Laura Gómez", telefono: "310 111 2233", productoId: "cuadro-novia", cantidad: "2",
  fechaEntrega: "2026-12-30", localidad: "Suba", direccion: "Calle 145 # 50-20", mensaje: "Laura y Andrés",
};

function crear(existentes: Pedido[] = [], datos = valido) {
  const r = nuevoPedido(datos, cuadro, existentes, HOY);
  if (!r.ok) throw new Error(r.errores.join());
  return r.pedido;
}

describe("validación", () => {
  test("pedido válido no tiene errores", () => {
    expect(validarPedido(valido, HOY)).toEqual([]);
  });

  test("rechaza celular inválido, fecha pasada y cantidad fuera de rango", () => {
    expect(validarPedido({ ...valido, telefono: "12345" }, HOY).join()).toMatch(/celular/);
    expect(validarPedido({ ...valido, fechaEntrega: "2026-12-01" }, HOY).join()).toMatch(/pasado/);
    expect(validarPedido({ ...valido, cantidad: "0" }, HOY).join()).toMatch(/cantidad/);
  });

  test("formulario vacío: 7 campos obligatorios", () => {
    expect(validarPedido({}, HOY)).toHaveLength(7);
  });

  test("acepta entrega para hoy", () => {
    expect(validarPedido({ ...valido, fechaEntrega: "2026-12-28" }, HOY)).toEqual([]);
  });

  test("fecha local no se corre a UTC en la noche de Bogotá", () => {
    expect(fechaISO(new Date(2026, 11, 28, 23, 30))).toBe("2026-12-28");
  });
});

describe("pedidos", () => {
  test("código consecutivo, total, teléfono limpio y estado nuevo", () => {
    const a = crear();
    const b = crear([a]);
    expect(a.id).toBe("KM-0001");
    expect(b.id).toBe("KM-0002");
    expect(a.total).toBe(190000);
    expect(a.telefono).toBe("3101112233");
    expect(a.estado).toBe("nuevo");
  });

  test("pedido inválido no se crea", () => {
    const r = nuevoPedido({ ...valido, telefono: "" }, cuadro, [], HOY);
    expect(r.ok).toBe(false);
  });

  test("cambiar estado solo acepta estados y pedidos conocidos", () => {
    const lista = [crear()];
    expect(cambiarEstado(lista, "KM-0001", "inventado")).toBeNull();
    expect(cambiarEstado(lista, "KM-9999", "listo")).toBeNull();
    expect(cambiarEstado(lista, "KM-0001", "entregado")![0].estado).toBe("entregado");
    expect(lista[0].estado).toBe("nuevo"); // no modifica la lista original
  });

  test("datos guardados dañados devuelven lista vacía", () => {
    expect(parsearPedidos("{no es json")).toEqual([]);
    expect(parsearPedidos('{"a":1}')).toEqual([]);
    expect(parsearPedidos(null)).toEqual([]);
  });

  test("ordena del más reciente al más antiguo", () => {
    const lista = conEjemplos([], HOY);
    expect(ordenarRecientes(lista)[0].id).toBe("KM-0008");
  });
});

describe("resumen de ventas", () => {
  test("con los pedidos de ejemplo", () => {
    const r = resumen(conEjemplos([], HOY));
    expect(r.total).toBe(8);
    expect(r.porEstado).toEqual({ nuevo: 2, en_proceso: 1, listo: 1, entregado: 3, cancelado: 1 });
    expect(r.vendido).toBe(95000 + 140000 + 130000); // solo entregados
    expect(r.enCurso).toBe(120000 + 2 * 95000); // en proceso + listos
    expect(r.ticketPromedio).toBe(365000 / 3);
    expect(r.masVendidos[0].nombre).toBe("Ramo de rosas amarillas");
    expect(r.masVendidos.some((m) => m.nombre.includes("cumpleaños"))).toBe(false); // cancelado no cuenta
  });

  test("sin pedidos", () => {
    expect(resumen([]).ticketPromedio).toBe(0);
  });
});

describe("salidas", () => {
  test("enlace de WhatsApp con el pedido", () => {
    const url = enlaceWhatsApp(WHATSAPP, crear());
    expect(url.startsWith("https://wa.me/573016748224?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("KM-0001");
    expect(decodeURIComponent(url)).toContain("$190.000");
  });

  test("CSV escapa comillas", () => {
    const csv = pedidosACSV([crear([], { ...valido, mensaje: 'Frase "especial"' })]);
    expect(csv.split("\n")).toHaveLength(2);
    expect(csv).toContain('"Frase ""especial"""');
  });

  test("el sitio arranca en modo catálogo (pedidos en línea apagados)", () => {
    expect(config.pedidosEnLinea).toBe(false);
  });
});
