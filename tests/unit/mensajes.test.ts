import { describe, expect, test } from "vitest";
import { PRODUCTOS_BASE, WHATSAPP } from "@/lib/catalogo";
import { contarSinLeer, enlaceMensajeWhatsApp, enlaceRespuesta, ordenarMensajes, validarMensaje, type Mensaje } from "@/lib/mensajes";

const valido = { nombre: "  Laura   Gómez ", telefono: "310 111 2233", productoId: "cuadro-novia", texto: "Quiero el cuadro con 12 fotos y luz cálida." };

function mensaje(extra: Partial<Mensaje> = {}): Mensaje {
  const r = validarMensaje(valido, PRODUCTOS_BASE);
  if (!r.ok) throw new Error(r.errores.join());
  return { ...r.campos, id: "1", creado: "2027-01-02T15:00:00.000Z", leido: false, ...extra };
}

describe("validación del mensaje", () => {
  test("mensaje válido: limpia nombre y celular, guarda el nombre del detalle", () => {
    const r = validarMensaje(valido, PRODUCTOS_BASE);
    expect(r).toEqual({
      ok: true,
      campos: {
        nombre: "Laura Gómez", telefono: "3101112233", productoId: "cuadro-novia",
        producto: "Cuadro LED “¿Quieres ser mi novia?”", texto: "Quiero el cuadro con 12 fotos y luz cálida.",
      },
    });
  });

  test("el detalle es opcional", () => {
    const r = validarMensaje({ ...valido, productoId: "" }, PRODUCTOS_BASE);
    expect(r.ok && r.campos.productoId).toBe(null);
    expect(r.ok && r.campos.producto).toBe(null);
  });

  test("rechaza nombre corto, celular inválido, detalle inexistente y mensaje muy corto o muy largo", () => {
    const errores = (d: object) => {
      const r = validarMensaje({ ...valido, ...d }, PRODUCTOS_BASE);
      return r.ok ? "" : r.errores.join();
    };
    expect(errores({ nombre: "Al" })).toMatch(/nombre/);
    expect(errores({ telefono: "2101112233" })).toMatch(/celular/);
    expect(errores({ productoId: "no-existe" })).toMatch(/ya no está/);
    expect(errores({ texto: "Hola" })).toMatch(/mínimo 10/);
    expect(errores({ texto: "x".repeat(1001) })).toMatch(/1000/);
  });
});

describe("enlaces de WhatsApp", () => {
  test("el formulario abre WhatsApp del negocio con todo el mensaje", () => {
    const url = enlaceMensajeWhatsApp(mensaje());
    expect(url.startsWith(`https://wa.me/${WHATSAPP}?text=`)).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1])).toBe(
      "Hola, soy Laura Gómez (cel. 3101112233).\nMe interesa: Cuadro LED “¿Quieres ser mi novia?”.\n\nQuiero el cuadro con 12 fotos y luz cálida.",
    );
    const sinDetalle = enlaceMensajeWhatsApp({ ...mensaje(), producto: null });
    expect(decodeURIComponent(sinDetalle.split("text=")[1])).toBe("Hola, soy Laura Gómez (cel. 3101112233).\n\nQuiero el cuadro con 12 fotos y luz cálida.");
  });

  test("el vendedor responde al celular del cliente con el detalle", () => {
    const url = enlaceRespuesta(mensaje());
    expect(url.startsWith("https://wa.me/573101112233?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Hola Laura, te escribimos de Together Forever por tu mensaje sobre “Cuadro LED");
  });
});

describe("bandeja", () => {
  test("más recientes primero y conteo de sin leer", () => {
    const lista = [mensaje({ id: "a", creado: "2027-01-01T10:00:00Z", leido: true }), mensaje({ id: "b", creado: "2027-01-02T10:00:00Z" })];
    expect(ordenarMensajes(lista).map((m) => m.id)).toEqual(["b", "a"]);
    expect(contarSinLeer(lista)).toBe(1);
  });
});
