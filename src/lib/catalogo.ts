// Catálogo de detalles. Los precios son de referencia: ajústalos aquí.
// Más adelante estos datos vendrán de la base de datos y se editarán desde el POS.

export const WHATSAPP = "573016748224";

export type Categoria = "cuadros" | "ramos" | "osos" | "cajas";

export interface Producto {
  id: string;
  nombre: string;
  categoria: Categoria;
  precio: number;
  ocasiones: string[];
  descripcion: string;
  foto: string;
}

export const CATEGORIAS: { id: Categoria | "todos"; nombre: string }[] = [
  { id: "todos", nombre: "Todo" },
  { id: "cuadros", nombre: "Cuadros con luz" },
  { id: "ramos", nombre: "Ramos eternos" },
  { id: "osos", nombre: "Osos de rosas" },
  { id: "cajas", nombre: "Cajas sorpresa" },
];

type DatosProducto = Omit<Producto, "foto">;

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

export const PRODUCTOS: Producto[] = DATOS.map((p) => ({ ...p, foto: `/productos/${p.id}.webp` }));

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

export function buscarProducto(id: string): Producto | null {
  return PRODUCTOS.find((p) => p.id === id) ?? null;
}

export function filtrar(categoria: string, texto: string): Producto[] {
  const t = texto.trim().toLowerCase();
  return PRODUCTOS.filter(
    (p) =>
      (categoria === "todos" || p.categoria === categoria) &&
      (!t || [p.nombre, p.descripcion, ...p.ocasiones].join(" ").toLowerCase().includes(t)),
  );
}

export function relacionados(producto: Producto, cantidad = 4): Producto[] {
  return PRODUCTOS.filter((p) => p.categoria === producto.categoria && p.id !== producto.id).slice(0, cantidad);
}

// Enlace para pedir un detalle del catálogo por WhatsApp
export function enlaceProducto(producto: Producto): string {
  const texto = `Hola 💖 Vi en el catálogo "${producto.nombre}" (desde ${formatoPesos(producto.precio)}) y quiero pedirlo.`;
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}

export const enlaceSaludo = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hola 💖 quiero información sobre un detalle")}`;
