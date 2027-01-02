import { describe, expect, test } from "vitest";
import { PRODUCTOS_BASE } from "@/lib/catalogo";
import { idUnico, slug, validarProducto } from "@/lib/gestion";
import { aFila, desdeFila } from "@/lib/supabase";

const valido = {
  nombre: "Ramo de girasoles", categoria: "ramos", precio: "75.000", descuento: "10", descuentoHasta: "2027-01-15",
  descripcion: "Girasoles eternos con luces.", ocasiones: "Amistad, cumpleaños, amistad", visible: true,
};

describe("dirección del producto", () => {
  test("slug sin tildes, eñes ni símbolos", () => {
    expect(slug("Cuadro LED “¿Quieres ser mi novia?”")).toBe("cuadro-led-quieres-ser-mi-novia");
    expect(slug("Caña  Ñandú & Más")).toBe("cana-nandu-mas");
    expect(slug("x".repeat(80))).toHaveLength(60);
  });

  test("id único agrega -2, -3 si el nombre ya existe", () => {
    expect(idUnico("Ramo amarillo", ["otro"])).toBe("ramo-amarillo");
    expect(idUnico("Ramo amarillo", ["ramo-amarillo"])).toBe("ramo-amarillo-2");
    expect(idUnico("Ramo amarillo", ["ramo-amarillo", "ramo-amarillo-2"])).toBe("ramo-amarillo-3");
    expect(idUnico("¡¡!!", [])).toBe("producto");
  });
});

describe("validación del producto", () => {
  test("producto válido: precio con puntos, ocasiones limpias y sin repetir", () => {
    const r = validarProducto(valido);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.campos.precio).toBe(75000);
    expect(r.campos.descuento).toBe(10);
    expect(r.campos.ocasiones).toEqual(["amistad", "cumpleaños"]);
  });

  test("sin descuento se borra la fecha de fin", () => {
    const r = validarProducto({ ...valido, descuento: "0" });
    expect(r.ok && r.campos.descuentoHasta).toBe(null);
  });

  test("errores: nombre corto, sin categoría, precio y descuento fuera de rango", () => {
    const r = validarProducto({ nombre: "ab", categoria: "", precio: "500", descuento: "95" });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errores.join(" ")).toMatch(/nombre/);
    expect(r.errores.join(" ")).toMatch(/categoría/);
    expect(r.errores.join(" ")).toMatch(/precio/);
    expect(r.errores.join(" ")).toMatch(/descuento/);
  });

  test("rechaza categoría inventada, fecha inválida y más de 8 ocasiones", () => {
    const r = validarProducto({ ...valido, categoria: "flores", descuentoHasta: "15/01/2027", ocasiones: "a,b,c,d,e,f,g,h,i" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores).toHaveLength(3);
  });
});

describe("filas de Supabase", () => {
  test("producto -> fila -> producto queda igual", () => {
    const p = { ...PRODUCTOS_BASE[0], descuento: 20, descuentoHasta: "2027-02-14", galeria: ["/a.webp", "/b.webp"] };
    const fila = aFila(p);
    expect(fila.descuento_hasta).toBe("2027-02-14");
    expect(desdeFila({ ...fila, orden: 0 })).toEqual(p);
  });

  test("fila sin galería (base sin actualizar) queda con galería vacía", () => {
    const fila = { ...aFila(PRODUCTOS_BASE[0]), orden: 0 };
    delete fila.galeria;
    expect(desdeFila(fila).galeria).toEqual([]);
  });
});
