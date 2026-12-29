"use client";
// Marco del POS: inicio de sesión, encabezado y menú (Pedidos / Productos).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { LogoCompleto, LogoIcono } from "@/components/Logo";
import { useHidratado } from "@/lib/useHidratado";
import { entrarDemo, useSesion, type Sesion } from "@/lib/useSesion";

const ContextoSesion = createContext<Sesion | null>(null);

export function useSesionPos(): Sesion {
  return useContext(ContextoSesion)!;
}

const SECCIONES = [
  { href: "/pos", nombre: "Pedidos" },
  { href: "/pos/productos", nombre: "Productos" },
];

export function MarcoPos({ children }: { children: React.ReactNode }) {
  const sesion = useSesion();

  // ?demo=1 entra directo en modo demostración (para revisar el POS y tomar capturas)
  useEffect(() => {
    if (sesion.modoDemo && new URLSearchParams(location.search).has("demo")) entrarDemo(true);
  }, [sesion.modoDemo]);

  return (
    <ContextoSesion.Provider value={sesion}>
      {sesion.estado === "dentro" ? <Panel>{children}</Panel> : <Ingreso />}
    </ContextoSesion.Provider>
  );
}

function Ingreso() {
  const sesion = useSesionPos();
  const hidratado = useHidratado();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    setEnviando(true);
    setError(await sesion.entrar(String(datos.get("correo") ?? ""), String(datos.get("clave") ?? "")));
    setEnviando(false);
  }

  return (
    <section className="tarjeta mx-auto my-[10vh] max-w-sm p-7 text-center">
      <LogoIcono className="mx-auto h-auto w-32" />
      <h1 className="titulo my-2">POS del vendedor</h1>
      {sesion.estado === "cargando" ? (
        <p className="text-suave">Cargando…</p>
      ) : sesion.estado === "no-vendedor" ? (
        <div role="alert">
          <p className="mb-3 rounded-xl bg-red-50 p-3 text-red-700">Esta cuenta no está registrada como vendedora.</p>
          <button onClick={() => sesion.salir()} className="btn-suave cursor-pointer">Usar otra cuenta</button>
        </div>
      ) : (
        <form onSubmit={entrar} className="grid gap-3 text-left">
          {sesion.modoDemo ? (
            <input name="clave" type="password" inputMode="numeric" maxLength={4} placeholder="PIN" aria-label="PIN" autoComplete="off"
              className="campo mt-2 w-full text-center text-2xl tracking-[6px]" />
          ) : (
            <>
              <label className="grid gap-1 text-sm font-semibold">
                Correo
                <input name="correo" type="email" autoComplete="username" required className="campo font-normal" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                Contraseña
                <input name="clave" type="password" autoComplete="current-password" required className="campo font-normal" />
              </label>
            </>
          )}
          <button disabled={!hidratado || enviando} className="btn-primario w-full cursor-pointer disabled:opacity-60">
            {enviando ? "Entrando…" : "Entrar"}
          </button>
          {error && <p className="rounded-xl bg-red-50 p-2 text-center text-red-700" role="alert">{error}</p>}
        </form>
      )}
      {sesion.modoDemo && <p className="mt-3 text-sm text-suave">Modo demostración: el PIN de prueba es 1234.</p>}
    </section>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  const sesion = useSesionPos();
  const ruta = usePathname();

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-borde bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
          <Link href="/" aria-label="Ver catálogo" className="block">
            <LogoCompleto className="h-20 w-auto" arriba />
          </Link>
          <nav className="flex items-center gap-2 font-semibold" aria-label="Secciones del POS">
            {SECCIONES.map((s) => (
              <Link key={s.href} href={s.href} aria-current={ruta === s.href ? "page" : undefined}
                className="rounded-full px-3.5 py-1.5 aria-[current=page]:bg-rosa aria-[current=page]:text-white">
                {s.nombre}
              </Link>
            ))}
            <Link href="/" className="hidden px-2 sm:inline">Ver catálogo</Link>
            <button onClick={() => sesion.salir()} className="btn-suave cursor-pointer px-3.5 py-1.5 text-sm">Salir</button>
          </nav>
        </div>
      </header>
      {children}
    </>
  );
}
