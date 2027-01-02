// Catálogo de detalles: tipos, reglas de precio y los productos de base.
// Con Supabase configurado los productos se leen de la base (src/lib/productos.ts) y se editan desde el POS;
// PRODUCTOS_BASE es la carga inicial (supabase/esquema.sql) y el respaldo cuando no hay base de datos.

export const WHATSAPP = "573016748224";

export type Categoria = "cuadros" | "ramos" | "osos" | "cajas";

export interface Producto {
  id: string;
  nombre: string;
  categoria: Categoria;
  precio: number;
  descuento: number; // porcentaje, 0 = sin descuento
  descuentoHasta: string | null; // AAAA-MM-DD inclusive; null = sin fecha de fin
  ocasiones: string[];
  descripcion: string;
  foto: string; // foto principal (catálogo y vista previa al compartir)
  galeria: string[]; // fotos extra para la ficha del producto
  visible: boolean;
}

export const MAX_FOTOS_GALERIA = 8;

export const CATEGORIAS: { id: Categoria | "todos"; nombre: string }[] = [
  { id: "todos", nombre: "Todo" },
  { id: "cuadros", nombre: "Cuadros con luz" },
  { id: "ramos", nombre: "Ramos eternos" },
  { id: "osos", nombre: "Osos de rosas" },
  { id: "cajas", nombre: "Cajas sorpresa" },
];

type DatosProducto = Pick<Producto, "id" | "nombre" | "categoria" | "precio" | "ocasiones" | "descripcion">;

const DATOS: DatosProducto[] = [
  { id: "cuadro-novia", nombre: "Cuadro LED “¿Quieres ser mi novia?”", categoria: "cuadros", precio: 95000, ocasiones: ["amor", "pedida"], descripcion: "Collage de fotos en blanco y negro con mensaje personalizado y luces cálidas." },
  { id: "oso-rosas-caja", nombre: "Oso de rosas en caja acrílica", categoria: "osos", precio: 120000, ocasiones: ["amor", "cumpleaños"], descripcion: "Oso de rosas eternas con moño y luces dentro de caja transparente." },
  { id: "ramo-corazon-peluche", nombre: "Ramo corazón con peluche", categoria: "ramos", precio: 140000, ocasiones: ["amor", "pedida"], descripcion: "Rosas en forma de corazón, peluche y banda con tu frase." },
  { id: "ramo-azul-peluche", nombre: "Ramo azul con peluche", categoria: "ramos", precio: 110000, ocasiones: ["cumpleaños", "amistad"], descripcion: "Rosas azules eternas con peluche y papel coreano." },
  { id: "cuadro-collage-nombres", nombre: "Cuadro collage con nombres", categoria: "cuadros", precio: 90000, ocasiones: ["amor", "aniversario"], descripcion: "Foto principal recortada sobre collage, con nombres y frase." },
  { id: "ramo-chocolates", nombre: "Ramo de rosas y chocolates con luces", categoria: "ramos", precio: 115000, ocasiones: ["amor", "cumpleaños"], descripcion: "Rosas eternas, chocolates y luces LED." },
  { id: "cuadro-flores-foto", nombre: "Cuadro de flores con foto", categoria: "cuadros", precio: 75000, ocasiones: ["mamá", "familia"], descripcion: "Flores de limpiapipas en caja de luz con tu foto favorita." },
  { id: "oso-lila-cuadro", nombre: "Combo oso de rosas + cuadro", categoria: "osos", precio: 180000, ocasiones: ["aniversario", "amor"], descripcion: "Oso de rosas lila más cuadro collage con luz." },
  { id: "ramo-elefante", nombre: "Ramo con peluche de elefante", categoria: "ramos", precio: 125000, ocasiones: ["cumpleaños", "amistad"], descripcion: "Peluche con corona sobre ramo de rosas de colores." },
  { id: "cuadro-cumple", nombre: "Cuadro “Feliz cumpleaños” 4 fotos", categoria: "cuadros", precio: 60000, ocasiones: ["cumpleaños", "amistad"], descripcion: "Marco con cuatro fotos y frase personalizada." },
  { id: "caja-oso-negro", nombre: "Caja sorpresa con oso de rosas", categoria: "cajas", precio: 160000, ocasiones: ["cumpleaños", "amor"], descripcion: "Caja que se abre con fotos, luces, tarjeta y oso de rosas." },
  { id: "cuadro-led-aventura", nombre: "Cuadro LED collage aventura", categoria: "cuadros", precio: 95000, ocasiones: ["amor", "aniversario"], descripcion: "Collage con sus viajes y momentos, con frase y luces." },
  { id: "cuadro-retrato", nombre: "Cuadro retrato de recuerdo", categoria: "cuadros", precio: 55000, ocasiones: ["familia", "mamá"], descripcion: "Una foto especial impresa en alta calidad y enmarcada." },
  { id: "cuadro-corazon-qr", nombre: "Cuadro corazón de rosas con QR", categoria: "cuadros", precio: 130000, ocasiones: ["amor", "aniversario"], descripcion: "Corazón de rosas, fotos alrededor y código QR con su canción." },
  { id: "ramo-amarillo", nombre: "Ramo de rosas amarillas", categoria: "ramos", precio: 85000, ocasiones: ["amistad", "cumpleaños"], descripcion: "Rosas amarillas eternas con mariposas doradas." },
  { id: "ramo-gato", nombre: "Ramo con peluche de gato", categoria: "ramos", precio: 125000, ocasiones: ["cumpleaños", "amor"], descripcion: "Peluche de personaje, rosas lilas y tarjeta." },
  { id: "cuadro-boda", nombre: "Cuadro collage de boda", categoria: "cuadros", precio: 95000, ocasiones: ["aniversario", "boda"], descripcion: "Su foto de boda sobre collage con frase y nombres." },
  { id: "cuadro-corazon-universos", nombre: "Cuadro corazón “Te amo en todos los universos”", categoria: "cuadros", precio: 120000, ocasiones: ["amor", "mamá"], descripcion: "Corazón de rosas con tres fotos y luces." },
  { id: "cuadro-led-te-amo", nombre: "Cuadro LED “Te amo”", categoria: "cuadros", precio: 95000, ocasiones: ["amor"], descripcion: "Collage con luz blanca y letras en rojo." },
  { id: "cuadro-led-pareja", nombre: "Cuadro LED pareja con nombres", categoria: "cuadros", precio: 95000, ocasiones: ["amor", "aniversario"], descripcion: "Foto principal, collage, frase y nombres con corazón." },
];

export const PRODUCTOS_BASE: Producto[] = DATOS.map((p) => ({
  ...p,
  foto: `/productos/${p.id}.webp`,
  galeria: [],
  descuento: 0,
  descuentoHasta: null,
  visible: true,
}));

// Producto listo para mostrar: con el precio del día ya calculado
export interface ProductoCatalogo extends Producto {
  precioFinal: number;
  precioAntes: number | null; // precio sin descuento, solo si hay descuento vigente
}

// Fecha AAAA-MM-DD en Bogotá, aunque el servidor esté en otra zona horaria
export function hoyBogota(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(d);
}

// Precio con el descuento vigente, redondeado a centenas. hoy: AAAA-MM-DD (fecha local de Bogotá)
export function precioActual(p: Pick<Producto, "precio" | "descuento" | "descuentoHasta">, hoy: string) {
  const vigente = p.descuento > 0 && (!p.descuentoHasta || p.descuentoHasta >= hoy);
  return {
    final: vigente ? Math.round((p.precio * (100 - p.descuento)) / 10000) * 100 : p.precio,
    antes: vigente ? p.precio : null,
    vigente,
  };
}

export function paraCatalogo(p: Producto, hoy: string): ProductoCatalogo {
  const { final, antes } = precioActual(p, hoy);
  return { ...p, precioFinal: final, precioAntes: antes };
}

// Localidades de Bogotá para la entrega
export const LOCALIDADES = [
  "Usaquén", "Chapinero", "Santa Fe", "San Cristóbal", "Usme", "Tunjuelito", "Bosa", "Kennedy",
  "Fontibón", "Engativá", "Suba", "Barrios Unidos", "Teusaquillo", "Los Mártires", "Antonio Nariño",
  "Puente Aranda", "La Candelaria", "Rafael Uribe Uribe", "Ciudad Bolívar", "Sumapaz",
];

export function formatoPesos(valor: number): string {
  return "$" + Math.round(valor).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function nombreCategoria(id: Categoria): string {
  return CATEGORIAS.find((c) => c.id === id)!.nombre;
}

export function buscarProducto<T extends Producto>(id: string, lista: T[]): T | null {
  return lista.find((p) => p.id === id) ?? null;
}

export function filtrar<T extends Producto>(lista: T[], categoria: string, texto: string): T[] {
  const t = texto.trim().toLowerCase();
  return lista.filter(
    (p) =>
      (categoria === "todos" || p.categoria === categoria) &&
      (!t || [p.nombre, p.descripcion, ...p.ocasiones].join(" ").toLowerCase().includes(t)),
  );
}

export function relacionados<T extends Producto>(lista: T[], producto: Producto, cantidad = 4): T[] {
  return lista.filter((p) => p.categoria === producto.categoria && p.id !== producto.id).slice(0, cantidad);
}

// Enlace para pedir un detalle del catálogo por WhatsApp
export function enlaceProducto(producto: ProductoCatalogo): string {
  const texto = `Hola 💖 Vi en el catálogo "${producto.nombre}" (desde ${formatoPesos(producto.precioFinal)}) y quiero pedirlo.`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}

export const enlaceSaludo = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hola 💖 quiero información sobre un detalle")}`;
