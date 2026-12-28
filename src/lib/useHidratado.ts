"use client";
import { useSyncExternalStore } from "react";

const sinSuscripcion = () => () => {};

// true cuando React ya tomó control de la página en el navegador.
// Sirve para deshabilitar el envío de formularios antes de eso: si no, el navegador
// los envía por su cuenta y pone los datos (PIN, teléfono, dirección) en la URL.
export function useHidratado() {
  return useSyncExternalStore(sinSuscripcion, () => true, () => false);
}
