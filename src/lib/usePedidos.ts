"use client";
// Guardado de pedidos en el navegador (localStorage).
// Al conectar la base de datos, solo cambia este archivo: las pantallas siguen usando usePedidos().
import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Producto } from "./catalogo";
import { conEjemplos } from "./demo";
import { cambiarEstado, nuevoPedido, ordenarRecientes, parsearPedidos, type DatosPedido, type Pedido } from "./pedidos";

const CLAVE = "km_pedidos";
const EVENTO = "km-pedidos";

function suscribir(aviso: () => void) {
  window.addEventListener("storage", aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

const leerCrudo = () => localStorage.getItem(CLAVE);
const leer = () => parsearPedidos(leerCrudo());

function guardar(pedidos: Pedido[] | null) {
  if (pedidos === null) localStorage.removeItem(CLAVE);
  else localStorage.setItem(CLAVE, JSON.stringify(pedidos));
  window.dispatchEvent(new Event(EVENTO));
}

export function usePedidos() {
  const crudo = useSyncExternalStore(suscribir, leerCrudo, () => null);
  const pedidos = useMemo(() => ordenarRecientes(parsearPedidos(crudo)), [crudo]);

  const crear = useCallback((datos: DatosPedido, producto: Producto) => {
    const actuales = leer();
    const r = nuevoPedido(datos, producto, actuales);
    if (r.ok) guardar([...actuales, r.pedido]);
    return r;
  }, []);

  const actualizarEstado = useCallback((id: string, estado: string) => {
    const nuevos = cambiarEstado(leer(), id, estado);
    if (nuevos) guardar(nuevos);
  }, []);

  const cargarEjemplos = useCallback(() => guardar(conEjemplos(leer())), []);
  const borrarTodo = useCallback(() => guardar(null), []);

  return { pedidos, crear, actualizarEstado, cargarEjemplos, borrarTodo };
}
