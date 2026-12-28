"use client";
// POS del vendedor: pedidos, estados y ventas.
// En desarrollo: el PIN vive en el navegador, así que NO es seguridad real. Se reemplaza por Supabase Auth.
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LogoCompleto, LogoIcono } from "@/components/Logo";
import { formatoPesos } from "@/lib/catalogo";
import { ESTADOS, fechaISO, pedidosACSV, resumen, type Estado } from "@/lib/pedidos";
import { useHidratado } from "@/lib/useHidratado";
import { usePedidos } from "@/lib/usePedidos";

const PIN_DEMO = "1234";
const CLAVE_SESION = "km_sesion";
const EVENTO_SESION = "km-sesion";

function suscribirSesion(aviso: () => void) {
  window.addEventListener(EVENTO_SESION, aviso);
  return () => window.removeEventListener(EVENTO_SESION, aviso);
}

function cambiarSesion(activa: boolean) {
  if (activa) sessionStorage.setItem(CLAVE_SESION, "1");
  else sessionStorage.removeItem(CLAVE_SESION);
  window.dispatchEvent(new Event(EVENTO_SESION));
}

export function PanelPos() {
  const sesion = useSyncExternalStore(suscribirSesion, () => sessionStorage.getItem(CLAVE_SESION) === "1", () => false);
  const { cargarEjemplos } = usePedidos();

  // ?demo=1 carga ejemplos y entra directo (para revisar el POS y tomar capturas)
  useEffect(() => {
    if (!new URLSearchParams(location.search).has("demo")) return;
    if (!localStorage.getItem("km_pedidos")) cargarEjemplos();
    cambiarSesion(true);
  }, [cargarEjemplos]);

  return sesion ? <Panel /> : <Ingreso />;
}

function Ingreso() {
  const [error, setError] = useState(false);
  const hidratado = useHidratado();

  function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pin = new FormData(e.currentTarget).get("pin");
    if (pin === PIN_DEMO) cambiarSesion(true);
    else setError(true);
  }

  return (
    <section className="tarjeta mx-auto my-[10vh] max-w-sm p-7 text-center">
      <LogoIcono className="mx-auto w-28" />
      <h1 className="titulo my-2">POS del vendedor</h1>
      <form onSubmit={entrar}>
        <input name="pin" type="password" inputMode="numeric" maxLength={4} placeholder="PIN" aria-label="PIN" autoComplete="off"
          className="campo my-3 w-full text-center text-2xl tracking-[6px]" />
        <button disabled={!hidratado} className="btn-primario w-full cursor-pointer disabled:opacity-60">Entrar</button>
        {error && <p className="mt-3 rounded-xl bg-red-50 p-2 text-red-700" role="alert">PIN incorrecto</p>}
      </form>
      <p className="mt-3 text-sm text-suave">En desarrollo: el PIN de prueba es 1234.</p>
    </section>
  );
}

const COLOR_ESTADO: Record<Estado, string> = {
  nuevo: "bg-amber-50",
  en_proceso: "bg-violet-50",
  listo: "bg-sky-50",
  entregado: "bg-emerald-50",
  cancelado: "bg-gray-100 text-gray-500",
};

function Panel() {
  const { pedidos, actualizarEstado, cargarEjemplos, borrarTodo } = usePedidos();
  const [filtro, setFiltro] = useState("todos");
  const r = resumen(pedidos);
  const visibles = pedidos.filter((p) => filtro === "todos" || p.estado === filtro);
  const maxEstado = Math.max(1, ...Object.values(r.porEstado));

  const kpis = [
    ["🆕 Pedidos nuevos", r.porEstado.nuevo],
    ["✂️ En proceso / listos", r.porEstado.en_proceso + r.porEstado.listo],
    ["💰 Ventas entregadas", formatoPesos(r.vendido)],
    ["🛵 Por entregar", formatoPesos(r.enCurso)],
    ["🎁 Ticket promedio", formatoPesos(r.ticketPromedio)],
  ];

  function exportar() {
    const blob = new Blob(["﻿" + pedidosACSV(pedidos)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `pedidos-${fechaISO(new Date())}.csv`;
    a.click();
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-borde bg-crema/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
          <Link href="/" aria-label="Ver catálogo" className="block w-56 max-w-[55vw]">
            <LogoCompleto className="w-full" gradiente="km-logo-pos" />
          </Link>
          <nav className="flex items-center gap-4 font-semibold">
            <Link href="/" className="hidden sm:inline">Ver catálogo</Link>
            <button onClick={() => cambiarSesion(false)} className="btn-suave cursor-pointer px-3.5 py-1.5 text-sm">Salir</button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="titulo mb-3">Resumen del negocio</h1>
        <p className="mb-5 rounded-xl bg-amber-50 px-3.5 py-2.5">🚧 POS en desarrollo: por ahora los pedidos se guardan solo en este navegador.</p>

        <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5" data-testid="kpis">
          {kpis.map(([titulo, valor]) => (
            <div key={titulo} className="tarjeta px-4.5 py-4">
              <span className="text-sm text-suave">{titulo}</span>
              <strong className="block text-2xl">{valor}</strong>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <section className="tarjeta min-w-0 p-4.5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="mr-auto text-xl font-semibold">Pedidos</h2>
              <select value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por estado" className="campo py-1.5">
                <option value="todos">Todos</option>
                {Object.entries(ESTADOS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              <button onClick={exportar} className="btn-suave cursor-pointer px-3.5 py-1.5 text-sm">Descargar CSV</button>
            </div>
            {visibles.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="text-left whitespace-nowrap text-suave">
                      {["Código", "Cliente", "Detalle", "Entrega", "Total", "Estado", ""].map((t) => (
                        <th key={t} className="border-b border-borde px-2 py-2.5 font-semibold">{t}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visibles.map((p) => (
                      <tr key={p.id} className="align-top" data-testid="fila-pedido">
                        <td className="border-b border-borde px-2 py-2.5">
                          <strong>{p.id}</strong>
                          <br />
                          <small className="text-suave">{new Date(p.creado).toLocaleDateString("es-CO")}</small>
                        </td>
                        <td className="border-b border-borde px-2 py-2.5">
                          {p.cliente}
                          <br />
                          <small className="text-suave">{p.telefono}</small>
                        </td>
                        <td className="border-b border-borde px-2 py-2.5">
                          {p.producto} ×{p.cantidad}
                          {p.mensaje && (
                            <>
                              <br />
                              <small className="text-suave">“{p.mensaje}”</small>
                            </>
                          )}
                        </td>
                        <td className="border-b border-borde px-2 py-2.5">
                          {p.fechaEntrega}
                          <br />
                          <small className="text-suave">{p.localidad} · {p.direccion}</small>
                        </td>
                        <td className="border-b border-borde px-2 py-2.5">{formatoPesos(p.total)}</td>
                        <td className="border-b border-borde px-2 py-2.5">
                          <select
                            value={p.estado}
                            onChange={(e) => actualizarEstado(p.id, e.target.value)}
                            aria-label={`Estado de ${p.id}`}
                            className={`rounded-full border border-borde px-2 py-1 font-semibold ${COLOR_ESTADO[p.estado]}`}
                          >
                            {Object.entries(ESTADOS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                        </td>
                        <td className="border-b border-borde px-2 py-2.5">
                          <a href={`https://wa.me/57${p.telefono}`} target="_blank" rel="noopener" className="btn-whatsapp px-3.5 py-1.5 text-sm">Chat</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-10 text-center text-suave">Aún no hay pedidos. Cuando lleguen, aparecerán aquí.</p>
            )}
          </section>

          <aside className="grid content-start gap-5">
            <section className="tarjeta p-4.5">
              <h3 className="mb-3 font-semibold">Pedidos por estado</h3>
              {Object.entries(ESTADOS).map(([k, v]) => (
                <div key={k} className="mb-1.5 flex items-center gap-2 text-sm">
                  <span className="w-24">{v}</span>
                  <i className="block h-2.5 rounded-md bg-rosa" style={{ width: (r.porEstado[k as Estado] / maxEstado) * 100 }} />
                  <b>{r.porEstado[k as Estado]}</b>
                </div>
              ))}
            </section>
            <section className="tarjeta p-4.5">
              <h3 className="mb-2 font-semibold">Más pedidos</h3>
              <ol className="text-sm">
                {r.masVendidos.length ? (
                  r.masVendidos.map((m) => (
                    <li key={m.nombre} className="flex justify-between gap-2 border-b border-dashed border-borde py-2">
                      <span>{m.nombre}</span>
                      <b>{m.unidades}</b>
                    </li>
                  ))
                ) : (
                  <li className="py-2 text-suave">Sin datos todavía</li>
                )}
              </ol>
            </section>
            <section className="tarjeta p-4.5">
              <h3 className="font-semibold">Datos de prueba</h3>
              <p className="mb-3 text-sm text-suave">Solo mientras el POS está en desarrollo.</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={cargarEjemplos} className="btn-suave cursor-pointer px-3.5 py-1.5 text-sm">Cargar ejemplos</button>
                <button
                  onClick={() => confirm("¿Borrar todos los pedidos guardados en este navegador?") && borrarTodo()}
                  className="btn-suave cursor-pointer px-3.5 py-1.5 text-sm"
                >
                  Borrar todo
                </button>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </>
  );
}
