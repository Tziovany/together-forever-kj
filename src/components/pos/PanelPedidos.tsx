"use client";
// POS: pedidos, estados y ventas. La sesión y el encabezado están en MarcoPos.
import { useEffect, useState } from "react";
import { formatoPesos } from "@/lib/catalogo";
import { ESTADOS, fechaISO, pedidosACSV, resumen, type Estado } from "@/lib/pedidos";
import { usePedidos } from "@/lib/usePedidos";
import { Cinta, TituloEtiqueta } from "@/components/Recorte";

const COLOR_ESTADO: Record<Estado, string> = {
  nuevo: "bg-amber-50",
  en_proceso: "bg-violet-50",
  listo: "bg-sky-50",
  entregado: "bg-emerald-50",
  cancelado: "bg-gray-100 text-gray-500",
};

export function PanelPedidos() {
  const { pedidos, actualizarEstado, cargarEjemplos, borrarTodo } = usePedidos();

  // ?demo=1 carga pedidos de ejemplo si no hay ninguno (para revisar el POS y tomar capturas)
  useEffect(() => {
    if (new URLSearchParams(location.search).has("demo") && !localStorage.getItem("km_pedidos")) cargarEjemplos();
  }, [cargarEjemplos]);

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
      <main className="mx-auto max-w-6xl px-4 py-8">
        <TituloEtiqueta como="h1" chico className="mb-6">Resumen del negocio</TituloEtiqueta>
        <p className="nota mb-6">🚧 POS en desarrollo: por ahora los pedidos se guardan solo en este navegador.</p>

        <div className="mb-8 grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-x-4 gap-y-6" data-testid="kpis">
          {kpis.map(([titulo, valor], i) => (
            <div key={titulo} className="tarjeta relative px-4.5 py-4">
              <Cinta className={`w-14 ${i % 2 ? "right-4 rotate-6" : "left-4 -rotate-6"}`} />
              <span className="text-sm text-suave">{titulo}</span>
              <strong className="block text-2xl text-rosa">{valor}</strong>
            </div>
          ))}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <section className="tarjeta min-w-0 p-4.5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="mr-auto font-script text-4xl text-dorado-oscuro">Pedidos</h2>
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
              <h3 className="mb-3 font-script text-3xl text-dorado-oscuro">Pedidos por estado</h3>
              {Object.entries(ESTADOS).map(([k, v]) => (
                <div key={k} className="mb-1.5 flex items-center gap-2 text-sm">
                  <span className="w-24">{v}</span>
                  <i className="block h-2.5 rounded-md bg-rosa" style={{ width: (r.porEstado[k as Estado] / maxEstado) * 100 }} />
                  <b>{r.porEstado[k as Estado]}</b>
                </div>
              ))}
            </section>
            <section className="tarjeta p-4.5">
              <h3 className="mb-2 font-script text-3xl text-dorado-oscuro">Más pedidos</h3>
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
              <h3 className="font-script text-3xl text-dorado-oscuro">Datos de prueba</h3>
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
