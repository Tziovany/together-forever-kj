"use client";
// Formulario de pedido en línea. Solo se muestra cuando config.pedidosEnLinea está encendido.
import { useState } from "react";
import { formatoPesos, LOCALIDADES, WHATSAPP, type ProductoCatalogo } from "@/lib/catalogo";
import { enlaceWhatsApp, fechaISO, type DatosPedido, type Pedido } from "@/lib/pedidos";
import { useHidratado } from "@/lib/useHidratado";
import { usePedidos } from "@/lib/usePedidos";

function mañana() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return fechaISO(d);
}

export function FormularioPedido({ producto }: { producto: ProductoCatalogo }) {
  const { crear } = usePedidos();
  const hidratado = useHidratado();
  const [cantidad, setCantidad] = useState(1);
  const [errores, setErrores] = useState<string[]>([]);
  const [pedido, setPedido] = useState<Pedido | null>(null);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget)) as DatosPedido;
    // El pedido se cobra al precio del día (con el descuento vigente)
    const r = crear(datos, { ...producto, precio: producto.precioFinal });
    if (r.ok) setPedido(r.pedido);
    else setErrores(r.errores);
  }

  if (pedido) {
    return (
      <div className="w-full rounded-2xl bg-rosa-claro p-5 text-center" role="status">
        <div className="text-5xl">🎁</div>
        <h3 className="text-lg font-semibold">¡Pedido recibido, {pedido.cliente.split(" ")[0]}!</h3>
        <p>Tu código es</p>
        <p className="text-3xl font-bold text-rosa" data-testid="codigo-pedido">{pedido.id}</p>
        <p className="mb-3">Envíanos las fotos por WhatsApp para empezar a crear tu detalle.</p>
        <a href={enlaceWhatsApp(WHATSAPP, pedido)} target="_blank" rel="noopener" className="btn-whatsapp">
          Enviar fotos por WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="mt-2 grid w-full grid-cols-2 gap-3">
      <input type="hidden" name="productoId" value={producto.id} />
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold">
        Tu nombre
        <input name="cliente" autoComplete="name" className="campo font-normal" />
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold sm:col-span-1">
        Celular
        <input name="telefono" inputMode="tel" placeholder="3001234567" className="campo font-normal" />
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold sm:col-span-1">
        Cantidad
        <input name="cantidad" type="number" min={1} max={20} value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} className="campo font-normal" />
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold sm:col-span-1">
        Fecha de entrega
        <input name="fechaEntrega" type="date" min={fechaISO(new Date())} defaultValue={mañana()} className="campo font-normal" />
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold sm:col-span-1">
        Localidad
        <select name="localidad" defaultValue="" className="campo font-normal">
          <option value="">Elige…</option>
          {LOCALIDADES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold">
        Dirección de entrega
        <input name="direccion" placeholder="Calle, número, apto / barrio" className="campo font-normal" />
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-semibold">
        Personalización (nombres, frase, colores)
        <textarea name="mensaje" rows={3} className="campo font-normal" />
      </label>
      {errores.length > 0 && (
        <ul className="col-span-2 list-disc rounded-xl bg-red-50 py-2.5 pr-3 pl-7 text-red-700" role="alert">
          {errores.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      )}
      <p className="col-span-2 flex justify-between text-lg">
        <span>Total</span>
        <strong>{formatoPesos(producto.precioFinal * Math.max(1, cantidad || 1))}</strong>
      </p>
      <button type="submit" disabled={!hidratado} className="btn-primario col-span-2 cursor-pointer disabled:opacity-60">Confirmar pedido</button>
    </form>
  );
}
