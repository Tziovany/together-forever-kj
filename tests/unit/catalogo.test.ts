import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { buscarProducto, CATEGORIAS, enlaceProducto, filtrar, formatoPesos, PRODUCTOS, relacionados } from "@/lib/catalogo";

describe("catálogo", () => {
  test("formato de pesos colombianos", () => {
    expect(formatoPesos(95000)).toBe("$95.000");
    expect(formatoPesos(1250000)).toBe("$1.250.000");
    expect(formatoPesos(0)).toBe("$0");
  });

  test("ids únicos, precios, categorías válidas y foto existente", () => {
    const ids = PRODUCTOS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const categorias = CATEGORIAS.map((c) => c.id);
    for (const p of PRODUCTOS) {
      expect(p.precio, p.id).toBeGreaterThan(0);
      expect(categorias, p.id).toContain(p.categoria);
      expect(existsSync(`public${p.foto}`), p.foto).toBe(true);
    }
  });

  test("filtros por categoría y búsqueda", () => {
    expect(filtrar("todos", "")).toHaveLength(PRODUCTOS.length);
    expect(filtrar("ramos", "").every((p) => p.categoria === "ramos")).toBe(true);
    expect(filtrar("todos", "CUMPLEAÑOS").length).toBeGreaterThan(0);
    expect(filtrar("cajas", "boda")).toHaveLength(0);
  });

  test("relacionados son de la misma categoría y no incluyen el producto", () => {
    const ramo = buscarProducto("ramo-amarillo")!;
    const otros = relacionados(ramo);
    expect(otros.length).toBeGreaterThan(0);
    expect(otros.every((p) => p.categoria === "ramos" && p.id !== ramo.id)).toBe(true);
  });

  test("enlace de WhatsApp por producto", () => {
    const url = enlaceProducto(buscarProducto("ramo-amarillo")!);
    expect(url.startsWith("https://wa.me/573016748224?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Ramo de rosas amarillas");
    expect(decodeURIComponent(url)).toContain("$85.000");
  });

  test("producto inexistente", () => {
    expect(buscarProducto("no-existe")).toBeNull();
  });
});
