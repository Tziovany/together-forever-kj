"use client";
// POS: mensajes que llegan desde el formulario de la página. Se actualiza sola cuando llega uno nuevo.
import { useState } from "react";
import { Cinta, TituloEtiqueta } from "@/components/Recorte";
import { buzon } from "@/lib/buzon";
import { contarSinLeer, enlaceRespuesta, type Mensaje } from "@/lib/mensajes";
import { useMensajesPos } from "./MarcoPos";

const fechaHora = (iso: string) =>
  new Date(iso).toLocaleString("es-CO", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function BandejaMensajes() {
  const { mensajes, error, recargar } = useMensajesPos();
  const [soloSinLeer, setSoloSinLeer] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  const lista = (mensajes ?? []).filter((m) => !soloSinLeer || !m.leido);

  async function ejecutar(accion: () => Promise<void>) {
    try {
      await accion();
      setFallo(null);
    } catch (e) {
      setFallo((e as Error).message);
    }
    await recargar();
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <TituloEtiqueta como="h1" chico>Mensajes</TituloEtiqueta>
        </div>
        <label className="flex items-center gap-2 rounded-full border-2 border-rosa bg-white px-4 py-1.5 text-sm font-semibold text-rosa">
          <input type="checkbox" checked={soloSinLeer} onChange={(e) => setSoloSinLeer(e.target.checked)} className="size-4 accent-rosa" />
          Solo sin leer ({contarSinLeer(mensajes ?? [])})
        </label>
      </div>

      {buzon.demo && (
        <p className="nota mb-6">🚧 Modo demostración: los mensajes se guardan solo en este navegador. Envía uno desde la página para verlo llegar aquí.</p>
      )}
      {(error || fallo) && <p className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-red-700" role="alert">{fallo ?? error}</p>}

      {!mensajes ? (
        <p className="tarjeta py-8 text-center text-suave">Cargando mensajes…</p>
      ) : lista.length === 0 ? (
        <p className="tarjeta py-8 text-center text-suave">{soloSinLeer ? "No hay mensajes sin leer." : "Aún no hay mensajes. Cuando alguien escriba desde la página, aparecerá aquí."}</p>
      ) : (
        <ul className="grid gap-8">
          {lista.map((m) => (
            <TarjetaMensaje key={m.id} mensaje={m} ejecutar={ejecutar} />
          ))}
        </ul>
      )}
    </main>
  );
}

function TarjetaMensaje({ mensaje: m, ejecutar }: { mensaje: Mensaje; ejecutar: (accion: () => Promise<void>) => Promise<void> }) {
  return (
    <li className={`tarjeta relative p-5 pt-6 ${m.leido ? "opacity-80" : ""}`} data-testid="mensaje">
      <Cinta className="left-8 -rotate-3" />
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        {!m.leido && <span className="rounded-full bg-dorado px-2 py-0.5 text-xs font-bold text-white uppercase">Nuevo</span>}
        <h2 className="text-lg font-semibold">{m.nombre}</h2>
        <a href={`tel:+57${m.telefono}`} className="text-sm text-suave">{m.telefono}</a>
        <small className="ml-auto text-suave">{fechaHora(m.creado)}</small>
      </div>
      {m.producto && (
        <p className="mb-2">
          <span className="rounded-lg bg-rosa px-2.5 py-1 text-xs font-semibold tracking-wide text-white uppercase">{m.producto}</span>
        </p>
      )}
      <p className="rounded-xl border-2 border-dashed border-rosa/40 bg-white px-4 py-3 whitespace-pre-line">{m.texto}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={enlaceRespuesta(m)}
          target="_blank"
          rel="noopener"
          onClick={() => !m.leido && ejecutar(() => buzon.marcar(m.id, true))}
          className="btn-whatsapp px-3.5 py-1.5 text-sm"
        >
          Responder por WhatsApp
        </a>
        <button onClick={() => ejecutar(() => buzon.marcar(m.id, !m.leido))} className="btn-suave cursor-pointer px-3.5 py-1.5 text-sm">
          {m.leido ? "Marcar sin leer" : "Marcar como leído"}
        </button>
        <button
          onClick={() => confirm(`¿Eliminar el mensaje de ${m.nombre}? No se puede deshacer.`) && ejecutar(() => buzon.eliminar(m.id))}
          className="btn cursor-pointer bg-red-50 px-3.5 py-1.5 text-sm text-red-700"
          aria-label={`Eliminar mensaje de ${m.nombre}`}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
}
