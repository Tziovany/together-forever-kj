// Dónde guarda el gestor los productos: en Supabase (si está configurado) o en el navegador (modo demostración).
// Las pantallas usan solo la interfaz Repositorio, así que no cambian entre un modo y otro.
import { PRODUCTOS_BASE, type Producto } from "./catalogo";
import { aFila, BUCKET_FOTOS, desdeFila, ORIGEN_FOTOS, supabaseConfigurado, supabaseNavegador, type FilaProducto } from "./supabase";

export const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp"];
export const MAX_FOTO_MB = 5;

export interface Repositorio {
  demo: boolean;
  listar(): Promise<Producto[]>; // todos, también los ocultos
  crear(p: Producto): Promise<void>;
  actualizar(p: Producto, anterior?: Producto): Promise<void>; // con `anterior` borra las fotos que ya no usa
  eliminar(p: Producto): Promise<void>;
  subirFoto(archivo: File, id: string): Promise<string>; // devuelve la dirección de la foto
}

export function errorDeFoto(archivo: File): string | null {
  if (!TIPOS_FOTO.includes(archivo.type)) return "La foto debe ser JPG, PNG o WEBP.";
  if (archivo.size > MAX_FOTO_MB * 1024 * 1024) return `La foto no puede pesar más de ${MAX_FOTO_MB} MB.`;
  return null;
}

// ---- Supabase ----
function lanzar(error: { message: string } | null, accion: string) {
  if (error) throw new Error(`No se pudo ${accion}: ${error.message}`);
}

// Solo se borran del almacenamiento las fotos subidas desde el gestor (no las de /productos/ de la web)
function rutaEnAlmacen(foto: string): string | null {
  return ORIGEN_FOTOS && foto.startsWith(ORIGEN_FOTOS) ? foto.slice(ORIGEN_FOTOS.length) : null;
}

const fotosDe = (p: Producto) => [p.foto, ...p.galeria];

async function borrarFotos(fotos: string[]) {
  const rutas = fotos.map(rutaEnAlmacen).filter((r) => r !== null);
  if (rutas.length) await supabaseNavegador().storage.from(BUCKET_FOTOS).remove(rutas);
}

const repositorioSupabase: Repositorio = {
  demo: false,
  async listar() {
    const { data, error } = await supabaseNavegador().from("productos").select("*").order("orden").order("creado");
    lanzar(error, "cargar los productos");
    return (data as FilaProducto[]).map(desdeFila);
  },
  async crear(p) {
    const { error } = await supabaseNavegador().from("productos").insert(aFila(p));
    lanzar(error?.code === "23505" ? { message: "ya existe un producto con ese nombre" } : error, "crear el producto");
  },
  async actualizar(p, anterior) {
    const { error } = await supabaseNavegador().from("productos").update(aFila(p)).eq("id", p.id);
    lanzar(error, "guardar los cambios");
    if (anterior) await borrarFotos(fotosDe(anterior).filter((f) => !fotosDe(p).includes(f)));
  },
  async eliminar(p) {
    const { error } = await supabaseNavegador().from("productos").delete().eq("id", p.id);
    lanzar(error, "eliminar el producto");
    await borrarFotos(fotosDe(p));
  },
  async subirFoto(archivo, id) {
    const extension = archivo.type.split("/")[1].replace("jpeg", "jpg");
    // Sufijo al azar: se suben varias fotos seguidas y no deben chocar de nombre
    const ruta = `${id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${extension}`;
    const almacen = supabaseNavegador().storage.from(BUCKET_FOTOS);
    const { error } = await almacen.upload(ruta, archivo, { contentType: archivo.type, cacheControl: "31536000" });
    lanzar(error, "subir la foto");
    return almacen.getPublicUrl(ruta).data.publicUrl;
  },
};

// ---- Demostración (navegador) ----
const CLAVE_DEMO = "km_productos";

function leerDemo(): Producto[] {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_DEMO) ?? "null");
    // Los guardados antes de existir la galería no la traen
    return Array.isArray(guardado) ? guardado.map((p: Producto) => ({ ...p, galeria: p.galeria ?? [] })) : PRODUCTOS_BASE;
  } catch {
    return PRODUCTOS_BASE;
  }
}
const guardarDemo = (lista: Producto[]) => localStorage.setItem(CLAVE_DEMO, JSON.stringify(lista));

const repositorioDemo: Repositorio = {
  demo: true,
  async listar() {
    return leerDemo();
  },
  async crear(p) {
    const lista = leerDemo();
    if (lista.some((x) => x.id === p.id)) throw new Error("No se pudo crear el producto: ya existe un producto con ese nombre");
    guardarDemo([p, ...lista]);
  },
  async actualizar(p) {
    guardarDemo(leerDemo().map((x) => (x.id === p.id ? p : x)));
  },
  async eliminar(p) {
    guardarDemo(leerDemo().filter((x) => x.id !== p.id));
  },
  async subirFoto(archivo) {
    return await new Promise<string>((listo, fallo) => {
      const lector = new FileReader();
      lector.onload = () => listo(String(lector.result));
      lector.onerror = () => fallo(new Error("No se pudo leer la foto"));
      lector.readAsDataURL(archivo);
    });
  },
};

export const repositorio: Repositorio = supabaseConfigurado ? repositorioSupabase : repositorioDemo;
