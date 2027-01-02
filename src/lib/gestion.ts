// Reglas del gestor de productos: validación del formulario y dirección (id) del producto.
// Son funciones puras; dónde se guarda el producto lo decide el repositorio (src/lib/repositorio.ts).
import { CATEGORIAS, type Categoria, type Producto } from "./catalogo";

export interface DatosFormularioProducto {
  nombre?: string;
  categoria?: string;
  precio?: string | number;
  descuento?: string | number;
  descuentoHasta?: string;
  descripcion?: string;
  ocasiones?: string; // separadas por coma
  visible?: boolean;
}

export type CamposProducto = Omit<Producto, "id" | "foto" | "galeria">;

export type ResultadoValidacion = { ok: true; campos: CamposProducto } | { ok: false; errores: string[] };

const CATEGORIAS_VALIDAS = CATEGORIAS.map((c) => c.id).filter((c) => c !== "todos");

// "Ramo de Rosas Ñ" -> "ramo-de-rosas-n"
export function slug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

// Id libre a partir del nombre: si ya existe agrega -2, -3…
export function idUnico(nombre: string, existentes: string[]): string {
  const base = slug(nombre) || "producto";
  if (!existentes.includes(base)) return base;
  for (let n = 2; ; n++) if (!existentes.includes(`${base}-${n}`)) return `${base}-${n}`;
}

export function validarProducto(d: DatosFormularioProducto): ResultadoValidacion {
  const errores: string[] = [];
  const nombre = (d.nombre ?? "").trim();
  if (nombre.length < 3 || nombre.length > 120) errores.push("El nombre debe tener entre 3 y 120 caracteres.");

  const categoria = d.categoria as Categoria;
  if (!CATEGORIAS_VALIDAS.includes(categoria)) errores.push("Elige una categoría.");

  const precio = Number(String(d.precio ?? "").replace(/[.$\s]/g, ""));
  if (!Number.isInteger(precio) || precio < 1000 || precio > 10_000_000) errores.push("El precio debe estar entre $1.000 y $10.000.000.");

  const descuento = d.descuento === "" || d.descuento === undefined ? 0 : Number(d.descuento);
  if (!Number.isInteger(descuento) || descuento < 0 || descuento > 90) errores.push("El descuento debe ser un número entre 0 y 90 %.");

  const descuentoHasta = (d.descuentoHasta ?? "").trim() || null;
  if (descuentoHasta && !/^\d{4}-\d{2}-\d{2}$/.test(descuentoHasta)) errores.push("La fecha de fin del descuento no es válida.");

  const descripcion = (d.descripcion ?? "").trim();
  if (descripcion.length > 500) errores.push("La descripción no puede pasar de 500 caracteres.");

  const ocasiones = [...new Set((d.ocasiones ?? "").split(",").map((o) => o.trim().toLowerCase()).filter(Boolean))];
  if (ocasiones.length > 8) errores.push("Máximo 8 ocasiones.");

  if (errores.length) return { ok: false, errores };
  return {
    ok: true,
    campos: { nombre, categoria, precio, descuento, descuentoHasta: descuento ? descuentoHasta : null, descripcion, ocasiones, visible: d.visible ?? true },
  };
}
