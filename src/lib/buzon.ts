"use client";
// Dónde quedan los mensajes del público: en Supabase (si está configurado) o en el navegador (modo demostración).
// Con Supabase el público solo puede enviar; leer, marcar y borrar es solo del vendedor (supabase/esquema.sql).
import { useCallback, useEffect, useState } from "react";
import { ordenarMensajes, type CamposMensaje, type Mensaje } from "./mensajes";
import { supabaseConfigurado, supabaseNavegador } from "./supabase";

export interface Buzon {
  demo: boolean;
  enviar(m: CamposMensaje): Promise<void>;
  listar(): Promise<Mensaje[]>;
  marcar(id: string, leido: boolean): Promise<void>;
  eliminar(id: string): Promise<void>;
  suscribir(aviso: () => void): () => void; // avisa cuando llega o cambia un mensaje
}

// ---- Supabase ----
interface FilaMensaje {
  id: string;
  creado: string;
  nombre: string;
  telefono: string;
  producto_id: string | null;
  producto: string | null;
  texto: string;
  leido: boolean;
}

const desdeFila = (f: FilaMensaje): Mensaje => ({
  id: f.id, creado: f.creado, nombre: f.nombre, telefono: f.telefono,
  productoId: f.producto_id, producto: f.producto, texto: f.texto, leido: f.leido,
});

function lanzar(error: { message: string } | null, accion: string) {
  if (error) throw new Error(`No se pudo ${accion}: ${error.message}`);
}

const buzonSupabase: Buzon = {
  demo: false,
  async enviar(m) {
    // Sin .select(): el público puede insertar pero no leer la tabla
    const { error } = await supabaseNavegador()
      .from("mensajes")
      .insert({ nombre: m.nombre, telefono: m.telefono, producto_id: m.productoId, producto: m.producto, texto: m.texto });
    lanzar(error, "enviar el mensaje");
  },
  async listar() {
    const { data, error } = await supabaseNavegador().from("mensajes").select("*").order("creado", { ascending: false });
    lanzar(error, "cargar los mensajes");
    return (data as FilaMensaje[]).map(desdeFila);
  },
  async marcar(id, leido) {
    const { error } = await supabaseNavegador().from("mensajes").update({ leido }).eq("id", id);
    lanzar(error, "actualizar el mensaje");
  },
  async eliminar(id) {
    const { error } = await supabaseNavegador().from("mensajes").delete().eq("id", id);
    lanzar(error, "eliminar el mensaje");
  },
  suscribir(aviso) {
    const sb = supabaseNavegador();
    const canal = sb
      .channel("mensajes-pos")
      .on("postgres_changes", { event: "*", schema: "public", table: "mensajes" }, aviso)
      .subscribe();
    return () => void sb.removeChannel(canal);
  },
};

// ---- Demostración (navegador) ----
const CLAVE = "km_mensajes";
const EVENTO = "km-mensajes";

function leerDemo(): Mensaje[] {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(guardado) ? guardado : [];
  } catch {
    return [];
  }
}

function guardarDemo(lista: Mensaje[]) {
  localStorage.setItem(CLAVE, JSON.stringify(lista));
  window.dispatchEvent(new Event(EVENTO));
}

const buzonDemo: Buzon = {
  demo: true,
  async enviar(m) {
    guardarDemo([...leerDemo(), { ...m, id: crypto.randomUUID(), creado: new Date().toISOString(), leido: false }]);
  },
  async listar() {
    return ordenarMensajes(leerDemo());
  },
  async marcar(id, leido) {
    guardarDemo(leerDemo().map((m) => (m.id === id ? { ...m, leido } : m)));
  },
  async eliminar(id) {
    guardarDemo(leerDemo().filter((m) => m.id !== id));
  },
  suscribir(aviso) {
    // "storage" llega desde otras pestañas (la página pública abierta al lado del POS)
    window.addEventListener("storage", aviso);
    window.addEventListener(EVENTO, aviso);
    return () => {
      window.removeEventListener("storage", aviso);
      window.removeEventListener(EVENTO, aviso);
    };
  },
};

export const buzon: Buzon = supabaseConfigurado ? buzonSupabase : buzonDemo;

// Mensajes del POS: carga al entrar, se actualiza sola cuando llega uno nuevo y al volver a la pestaña
export function useMensajes() {
  const [mensajes, setMensajes] = useState<Mensaje[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    try {
      setMensajes(await buzon.listar());
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    const cargar = () =>
      buzon.listar().then(
        (lista) => vigente && (setMensajes(lista), setError(null)),
        (e: Error) => vigente && setError(e.message),
      );
    cargar();
    const dejar = buzon.suscribir(cargar);
    window.addEventListener("focus", cargar);
    return () => {
      vigente = false;
      dejar();
      window.removeEventListener("focus", cargar);
    };
  }, []);

  return { mensajes, error, recargar };
}
