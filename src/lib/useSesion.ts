"use client";
// Sesión del vendedor en el POS.
// - Con Supabase: correo y contraseña (Supabase Auth) y la cuenta debe estar en la tabla "vendedores".
// - Modo demostración (sin Supabase): PIN de prueba, guardado solo en esta pestaña. NO es seguridad real.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { supabaseConfigurado, supabaseNavegador } from "./supabase";

export type EstadoSesion = "cargando" | "fuera" | "dentro" | "no-vendedor";

export interface Sesion {
  estado: EstadoSesion;
  modoDemo: boolean;
  entrar(usuario: string, clave: string): Promise<string | null>; // devuelve el error, o null si entró
  salir(): Promise<void>;
  token(): Promise<string | null>;
}

// ---- Demostración ----
const PIN_DEMO = "1234";
const CLAVE = "km_sesion";
const EVENTO = "km-sesion";

function suscribirDemo(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  return () => window.removeEventListener(EVENTO, aviso);
}

export function entrarDemo(activa: boolean) {
  if (activa) sessionStorage.setItem(CLAVE, "1");
  else sessionStorage.removeItem(CLAVE);
  window.dispatchEvent(new Event(EVENTO));
}

function useSesionDemo(): Sesion {
  const dentro = useSyncExternalStore(suscribirDemo, () => sessionStorage.getItem(CLAVE) === "1", () => null);
  return {
    estado: dentro === null ? "cargando" : dentro ? "dentro" : "fuera",
    modoDemo: true,
    entrar: async (_usuario, clave) => {
      if (clave !== PIN_DEMO) return "PIN incorrecto";
      entrarDemo(true);
      return null;
    },
    salir: async () => entrarDemo(false),
    token: async () => null,
  };
}

// ---- Supabase ----
function useSesionSupabase(): Sesion {
  const [estado, setEstado] = useState<EstadoSesion>("cargando");

  useEffect(() => {
    const sb = supabaseNavegador();
    let vigente = true;
    const evaluar = (hayUsuario: boolean) => {
      if (!hayUsuario) return vigente && setEstado("fuera");
      // Fuera del callback de onAuthStateChange: llamar a Supabase dentro de él puede bloquearse
      setTimeout(async () => {
        const { data } = await sb.rpc("es_vendedor");
        if (vigente) setEstado(data === true ? "dentro" : "no-vendedor");
      }, 0);
    };
    sb.auth.getSession().then(({ data }) => evaluar(Boolean(data.session)));
    const { data } = sb.auth.onAuthStateChange((_evento, sesion) => evaluar(Boolean(sesion)));
    return () => {
      vigente = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const entrar = useCallback(async (correo: string, clave: string) => {
    const { error } = await supabaseNavegador().auth.signInWithPassword({ email: correo.trim(), password: clave });
    if (!error) return null;
    return error.message.includes("Invalid login") ? "Correo o contraseña incorrectos" : "No se pudo iniciar sesión. Intenta de nuevo.";
  }, []);

  return {
    estado,
    modoDemo: false,
    entrar,
    salir: async () => {
      await supabaseNavegador().auth.signOut();
    },
    token: async () => (await supabaseNavegador().auth.getSession()).data.session?.access_token ?? null,
  };
}

// La elección es fija para toda la app, así que el orden de los hooks no cambia
export const useSesion: () => Sesion = supabaseConfigurado ? useSesionSupabase : useSesionDemo;
