"use client";
// Formulario de la página para que el cliente le escriba al vendedor.
// Al enviar abre WhatsApp con el mensaje listo (el cliente toca "Enviar" allá) y además lo guarda en la bandeja del POS.
import { useState } from "react";
import { buzon } from "@/lib/buzon";
import { enlaceMensajeWhatsApp, MAX_TEXTO_MENSAJE, validarMensaje, type CamposMensaje } from "@/lib/mensajes";
import { useHidratado } from "@/lib/useHidratado";

export function FormularioMensaje({ productos }: { productos: { id: string; nombre: string }[] }) {
  const hidratado = useHidratado();
  const [errores, setErrores] = useState<string[]>([]);
  const [enviado, setEnviado] = useState<CamposMensaje | null>(null);
  const [largo, setLargo] = useState(0);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const r = validarMensaje(Object.fromEntries(d) as Record<string, string>, productos);
    if (!r.ok) return setErrores(r.errores);
    setErrores([]);
    setEnviado(r.campos);
    // Campo trampa: las personas no lo ven; si viene lleno es un robot y no se abre ni se guarda nada
    if (d.get("sitio")) return;
    // Se abre antes de guardar: si se espera a la base, el navegador lo bloquea como ventana emergente
    window.open(enlaceMensajeWhatsApp(r.campos), "_blank", "noopener");
    // Si no se pudo guardar en el POS igual llega por WhatsApp, así que al cliente no se le muestra error
    buzon.enviar(r.campos).catch(() => {});
  }

  if (enviado) {
    return (
      <div className="grid justify-items-center gap-2 py-6 text-center" role="status">
        <div className="text-5xl">💌</div>
        <h3 className="font-script text-4xl text-dorado-oscuro">¡Casi listo, {enviado.nombre.split(" ")[0]}!</h3>
        <p className="max-w-sm text-suave">
          Abrimos WhatsApp con tu mensaje ya escrito. <b className="text-tinta">Solo toca “Enviar” allá</b> y te responderemos muy pronto.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <a href={enlaceMensajeWhatsApp(enviado)} target="_blank" rel="noopener" className="btn-whatsapp">¿No se abrió? Abrir WhatsApp</a>
          <button type="button" onClick={() => { setEnviado(null); setLargo(0); }} className="btn-suave cursor-pointer">Enviar otro mensaje</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="grid grid-cols-2 gap-3">
      <label className="col-span-2 grid gap-1 text-sm font-semibold sm:col-span-1">
        Tu nombre
        <input name="nombre" autoComplete="name" maxLength={80} className="campo font-normal" />
      </label>
      <label className="col-span-2 grid gap-1 text-sm font-semibold sm:col-span-1">
        Celular
        <input name="telefono" inputMode="tel" autoComplete="tel-national" placeholder="3001234567" className="campo font-normal" />
      </label>
      <label className="col-span-2 grid gap-1 text-sm font-semibold">
        ¿Qué detalle te interesa?
        <select name="productoId" defaultValue="" className="campo font-normal">
          <option value="">Algo nuevo / aún no sé</option>
          {productos.map((p) => (
            <option key={p.id} value={p.id}>{p.nombre}</option>
          ))}
        </select>
      </label>
      <label className="col-span-2 grid gap-1 text-sm font-semibold">
        Tu mensaje
        <textarea
          name="texto"
          rows={5}
          maxLength={MAX_TEXTO_MENSAJE}
          onChange={(e) => setLargo(e.target.value.length)}
          placeholder="Cuéntanos qué te imaginas: la ocasión, la frase, los colores, las fotos y para cuándo lo necesitas."
          className="campo font-normal"
        />
        <small className="justify-self-end font-normal text-suave">{largo}/{MAX_TEXTO_MENSAJE}</small>
      </label>
      {/* Trampa para robots: oculta para las personas y para los lectores de pantalla */}
      <input name="sitio" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
      {errores.length > 0 && (
        <ul className="col-span-2 list-disc rounded-xl bg-red-50 py-2.5 pr-3 pl-7 text-red-700" role="alert">
          {errores.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      <button type="submit" disabled={!hidratado} className="btn-whatsapp col-span-2 cursor-pointer disabled:opacity-60">
        Enviar por WhatsApp
      </button>
      <small className="col-span-2 text-center text-suave">Se abre WhatsApp con tu mensaje listo; solo tienes que tocar “Enviar”.</small>
    </form>
  );
}
