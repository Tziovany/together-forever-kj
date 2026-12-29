import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  buscarProducto, CATEGORIAS, enlaceProducto, filtrar, formatoPesos, hoyBogota, paraCatalogo, precioActual, PRODUCTOS_BASE, relacionados,
} from "@/lib/catalogo";

const HOY = "2026-12-29";
const catalogo = PRODUCTOS_BASE.map((p) => paraCatalogo(p, HOY));

describe("catálogo", () => {
  test("formato de pesos colombianos", () => {
    expect(formatoPesos(95000)).toBe("$95.000");
    expect(formatoPesos(1250000)).toBe("$1.250.000");
    expect(formatoPesos(0)).toBe("$0");
  });

  test("productos base: ids únicos, precios, categorías válidas, foto existente y sin descuento", () => {
    const ids = PRODUCTOS_BASE.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const categorias = CATEGORIAS.map((c) => c.id);
    for (const p of PRODUCTOS_BASE) {
      expect(p.precio, p.id).toBeGreaterThan(0);
      expect(categorias, p.id).toContain(p.categoria);
      expect(existsSync(`public${p.foto}`), p.foto).toBe(true);
      expect(p.descuento, p.id).toBe(0);
      expect(p.visible, p.id).toBe(true);
    }
  });

  test("filtros por categoría y búsqueda", () => {
    expect(filtrar(catalogo, "todos", "")).toHaveLength(catalogo.length);
    expect(filtrar(catalogo, "ramos", "").every((p) => p.categoria === "ramos")).toBe(true);
    expect(filtrar(catalogo, "todos", "CUMPLEAÑOS").length).toBeGreaterThan(0);
    expect(filtrar(catalogo, "cajas", "boda")).toHaveLength(0);
  });

  test("relacionados son de la misma categoría y no incluyen el producto", () => {
    const ramo = buscarProducto("ramo-amarillo", catalogo)!;
    const otros = relacionados(catalogo, ramo);
    expect(otros.length).toBeGreaterThan(0);
    expect(otros.every((p) => p.categoria === "ramos" && p.id !== ramo.id)).toBe(true);
  });

  test("enlace de WhatsApp por producto usa el precio del día", () => {
    const ramo = buscarProducto("ramo-amarillo", PRODUCTOS_BASE)!;
    const url = enlaceProducto(paraCatalogo({ ...ramo, descuento: 20 }, HOY));
    expect(url.startsWith("https://wa.me/573016748224?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Ramo de rosas amarillas");
    expect(decodeURIComponent(url)).toContain("$68.000"); // 85.000 - 20 %
  });

  test("producto inexistente", () => {
    expect(buscarProducto("no-existe", PRODUCTOS_BASE)).toBeNull();
  });
});

describe("descuentos", () => {
  const base = { precio: 95000, descuento: 0, descuentoHasta: null };

  test("sin descuento el precio no cambia", () => {
    expect(precioActual(base, HOY)).toEqual({ final: 95000, antes: null, vigente: false });
  });

  test("descuento sin fecha de fin, redondeado a centenas", () => {
    expect(precioActual({ ...base, descuento: 15 }, HOY)).toEqual({ final: 80800, antes: 95000, vigente: true }); // 80.750 -> 80.800
  });

  test("vigente hasta el último día incluido y vencido después", () => {
    expect(precioActual({ ...base, descuento: 10, descuentoHasta: "2026-12-29" }, HOY).vigente).toBe(true);
    expect(precioActual({ ...base, descuento: 10, descuentoHasta: "2026-12-28" }, HOY)).toEqual({ final: 95000, antes: null, vigente: false });
  });

  test("producto para el catálogo trae precio final y anterior", () => {
    const p = paraCatalogo({ ...PRODUCTOS_BASE[0], descuento: 50 }, HOY);
    expect(p.precioFinal).toBe(47500);
    expect(p.precioAntes).toBe(95000);
  });

  test("la fecha de hoy es la de Bogotá, no la del servidor", () => {
    // 29 dic 02:00 UTC = 28 dic 21:00 en Bogotá
    expect(hoyBogota(new Date("2026-12-29T02:00:00Z"))).toBe("2026-12-28");
  });
});
