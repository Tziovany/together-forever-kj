"use client";
// Gestor de productos del POS: crear, editar, ocultar, eliminar y poner descuentos.
import { useCallback, useEffect, useState } from "react";
import { refrescarCatalogo } from "@/app/pos/acciones";
import { CATEGORIAS, filtrar, formatoPesos, hoyBogota, nombreCategoria, precioActual, type Producto } from "@/lib/catalogo";
import { idUnico, validarProducto } from "@/lib/gestion";
import { errorDeFoto, repositorio, TIPOS_FOTO } from "@/lib/repositorio";
import { useSesionPos } from "./MarcoPos";

type Filtro = "todos" | "visibles" | "ocultos" | "descuento";
type Edicion = { modo: "nuevo" } | { modo: "editar"; producto: Producto } | null;

export function GestorProductos() {
  const sesion = useSesionPos();
  const [productos, setProductos] = useState<Producto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [edicion, setEdicion] = useState<Edicion>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [texto, setTexto] = useState("");
  const hoy = hoyBogota(new Date());

  const recargar = useCallback(async () => {
    try {
      setProductos(await repositorio.listar());
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  // Carga inicial (el estado cambia solo cuando llega la respuesta)
  useEffect(() => {
    let vigente = true;
    repositorio.listar().then(
      (lista) => vigente && setProductos(lista),
      (e: Error) => vigente && setError(e.message),
    );
    return () => {
      vigente = false;
    };
  }, []);

  // Después de cada cambio: recarga la lista y refresca el catálogo público
  async function despuesDeCambiar(mensaje: string) {
    setEdicion(null);
    setError(null);
    await recargar();
    const r = await refrescarCatalogo(await sesion.token());
    setAviso(r.ok ? mensaje : `${mensaje} (el catálogo se actualizará en menos de una hora)`);
  }

  async function ejecutar(accion: () => Promise<void>, mensaje: string) {
    try {
      await accion();
      await despuesDeCambiar(mensaje);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const lista = filtrar(productos ?? [], "todos", texto).filter((p) =>
    filtro === "visibles" ? p.visible : filtro === "ocultos" ? !p.visible : filtro === "descuento" ? precioActual(p, hoy).vigente : true,
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="titulo mr-auto">Productos</h1>
        <button onClick={() => { setAviso(null); setEdicion({ modo: "nuevo" }); }} className="btn-primario cursor-pointer">
          + Nuevo producto
        </button>
      </div>

      {repositorio.demo && (
        <p className="mb-4 rounded-xl bg-amber-50 px-3.5 py-2.5">
          🚧 Modo demostración: los cambios se guardan solo en este navegador y no se ven en el catálogo público.
        </p>
      )}
      {aviso && <p className="mb-4 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-emerald-800" role="status">✓ {aviso}</p>}
      {error && <p className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-red-700" role="alert">{error}</p>}

      {edicion && (
        <FormularioProducto
          key={edicion.modo === "editar" ? edicion.producto.id : "nuevo"}
          inicial={edicion.modo === "editar" ? edicion.producto : null}
          existentes={(productos ?? []).map((p) => p.id)}
          hoy={hoy}
          onCancelar={() => setEdicion(null)}
          onGuardar={(p, fotoAnterior) =>
            ejecutar(
              () => (edicion.modo === "nuevo" ? repositorio.crear(p) : repositorio.actualizar(p, fotoAnterior)),
              edicion.modo === "nuevo" ? `“${p.nombre}” creado` : `“${p.nombre}” guardado`,
            )
          }
        />
      )}

      <section className="tarjeta p-4.5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar producto…" aria-label="Buscar producto"
            className="campo mr-auto w-full max-w-xs py-1.5" />
          <select value={filtro} onChange={(e) => setFiltro(e.target.value as Filtro)} aria-label="Filtrar productos" className="campo py-1.5">
            <option value="todos">Todos</option>
            <option value="visibles">Visibles</option>
            <option value="ocultos">Ocultos</option>
            <option value="descuento">Con descuento</option>
          </select>
          <span className="text-sm text-suave" data-testid="conteo-productos">{productos ? `${lista.length} de ${productos.length}` : ""}</span>
        </div>

        {!productos ? (
          <p className="py-8 text-center text-suave">Cargando productos…</p>
        ) : lista.length === 0 ? (
          <p className="py-8 text-center text-suave">No hay productos con ese filtro.</p>
        ) : (
          <ul className="divide-y divide-borde">
            {lista.map((p) => {
              const precio = precioActual(p, hoy);
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-3 py-3" data-testid="fila-producto">
                  {/* eslint-disable-next-line @next/next/no-img-element -- vista previa: puede ser una foto recién subida o en modo demo */}
                  <img src={p.foto} alt="" className={`size-16 shrink-0 rounded-xl object-cover ${p.visible ? "" : "opacity-40 grayscale"}`} />
                  <div className="min-w-48 flex-1">
                    <p className="font-semibold">{p.nombre}</p>
                    <p className="text-sm text-suave">
                      {nombreCategoria(p.categoria)} ·{" "}
                      {precio.antes ? (
                        <>
                          <s>{formatoPesos(precio.antes)}</s> <b className="text-rosa">{formatoPesos(precio.final)}</b>
                        </>
                      ) : (
                        <b>{formatoPesos(precio.final)}</b>
                      )}
                      {precio.vigente && (
                        <span className="ml-2 rounded-full bg-rosa px-2 py-0.5 text-xs font-semibold text-white">
                          -{p.descuento}%{p.descuentoHasta ? ` hasta ${p.descuentoHasta}` : ""}
                        </span>
                      )}
                      {p.descuento > 0 && !precio.vigente && <span className="ml-2 text-xs">(descuento vencido)</span>}
                      {!p.visible && <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs">Oculto</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => ejecutar(() => repositorio.actualizar({ ...p, visible: !p.visible }), p.visible ? `“${p.nombre}” oculto del catálogo` : `“${p.nombre}” visible en el catálogo`)}
                      className="btn-suave cursor-pointer px-3 py-1.5 text-sm">
                      {p.visible ? "Ocultar" : "Mostrar"}
                    </button>
                    <button onClick={() => { setAviso(null); setEdicion({ modo: "editar", producto: p }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      className="btn-suave cursor-pointer px-3 py-1.5 text-sm" aria-label={`Editar ${p.nombre}`}>
                      Editar
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`¿Eliminar “${p.nombre}”? No se puede deshacer.\n\nSi solo quieres quitarlo un tiempo, usa “Ocultar”.`))
                          ejecutar(() => repositorio.eliminar(p), `“${p.nombre}” eliminado`);
                      }}
                      className="btn cursor-pointer bg-red-50 px-3 py-1.5 text-sm text-red-700" aria-label={`Eliminar ${p.nombre}`}>
                      Eliminar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

function FormularioProducto({ inicial, existentes, hoy, onCancelar, onGuardar }: {
  inicial: Producto | null;
  existentes: string[];
  hoy: string;
  onCancelar: () => void;
  onGuardar: (p: Producto, fotoAnterior?: string) => Promise<void>;
}) {
  const [errores, setErrores] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [vistaFoto, setVistaFoto] = useState<string | null>(inicial?.foto ?? null);
  const [precio, setPrecio] = useState(String(inicial?.precio ?? ""));
  const [descuento, setDescuento] = useState(String(inicial?.descuento ?? 0));
  const [hasta, setHasta] = useState(inicial?.descuentoHasta ?? "");

  const vista = precioActual({ precio: Number(precio) || 0, descuento: Number(descuento) || 0, descuentoHasta: hasta || null }, hoy);

  function elegirFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    const problema = f && errorDeFoto(f);
    if (problema) {
      setErrores([problema]);
      e.target.value = "";
      return;
    }
    setErrores([]);
    setArchivo(f);
    setVistaFoto(f ? URL.createObjectURL(f) : (inicial?.foto ?? null));
  }

  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const r = validarProducto({
      nombre: String(d.get("nombre") ?? ""),
      categoria: String(d.get("categoria") ?? ""),
      precio,
      descuento,
      descuentoHasta: hasta,
      descripcion: String(d.get("descripcion") ?? ""),
      ocasiones: String(d.get("ocasiones") ?? ""),
      visible: d.get("visible") === "on",
    });
    const faltaFoto = !archivo && !inicial;
    if (!r.ok || faltaFoto) {
      setErrores([...(r.ok ? [] : r.errores), ...(faltaFoto ? ["Sube una foto del producto."] : [])]);
      return;
    }
    setGuardando(true);
    try {
      const id = inicial?.id ?? idUnico(r.campos.nombre, existentes);
      const foto = archivo ? await repositorio.subirFoto(archivo, id) : inicial!.foto;
      await onGuardar({ id, ...r.campos, foto }, inicial?.foto);
    } catch (err) {
      setErrores([(err as Error).message]);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="tarjeta mb-6 p-5" aria-labelledby="titulo-formulario">
      <h2 id="titulo-formulario" className="mb-4 text-xl font-semibold">{inicial ? `Editar “${inicial.nombre}”` : "Nuevo producto"}</h2>
      <form onSubmit={guardar} noValidate className="grid gap-4 md:grid-cols-[180px_1fr]">
        <div className="grid w-40 content-start gap-2 md:w-auto">
          <div className="grid aspect-[3/4] place-items-center overflow-hidden rounded-xl border border-dashed border-borde bg-rosa-claro text-center text-sm text-suave">
            {vistaFoto ? (
              // eslint-disable-next-line @next/next/no-img-element -- vista previa local de la foto elegida
              <img src={vistaFoto} alt="Vista previa de la foto" className="size-full object-cover" />
            ) : (
              "Sin foto"
            )}
          </div>
          <label className="btn-suave cursor-pointer px-3 py-1.5 text-center text-sm">
            {vistaFoto ? "Cambiar foto" : "Subir foto"}
            <input type="file" name="foto" accept={TIPOS_FOTO.join(",")} onChange={elegirFoto} className="sr-only" aria-label="Foto del producto" />
          </label>
          <small className="text-suave">JPG, PNG o WEBP, máximo 5 MB.</small>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 grid gap-1 text-sm font-semibold">
            Nombre
            <input name="nombre" defaultValue={inicial?.nombre} className="campo font-normal" />
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold sm:col-span-1">
            Categoría
            <select name="categoria" defaultValue={inicial?.categoria ?? ""} className="campo font-normal">
              <option value="">Elige…</option>
              {CATEGORIAS.filter((c) => c.id !== "todos").map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold sm:col-span-1">
            Precio (COP)
            <input name="precio" inputMode="numeric" value={precio} onChange={(e) => setPrecio(e.target.value.replace(/\D/g, ""))} placeholder="95000" className="campo font-normal" />
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold sm:col-span-1">
            Descuento (%)
            <input name="descuento" type="number" min={0} max={90} value={descuento} onChange={(e) => setDescuento(e.target.value)} className="campo font-normal" />
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold sm:col-span-1">
            Descuento hasta (opcional)
            <input name="descuentoHasta" type="date" min={hoy} value={hasta} onChange={(e) => setHasta(e.target.value)} disabled={!Number(descuento)} className="campo font-normal disabled:opacity-50" />
          </label>
          <p className="col-span-2 rounded-xl bg-crema px-3 py-2 text-sm" data-testid="vista-precio">
            Precio en el catálogo:{" "}
            {vista.antes ? (
              <>
                <s className="text-suave">{formatoPesos(vista.antes)}</s> <b className="text-rosa">{formatoPesos(vista.final)}</b> (-{descuento}%)
              </>
            ) : (
              <b>{formatoPesos(vista.final)}</b>
            )}
          </p>
          <label className="col-span-2 grid gap-1 text-sm font-semibold">
            Descripción
            <textarea name="descripcion" rows={3} maxLength={500} defaultValue={inicial?.descripcion} className="campo font-normal" />
          </label>
          <label className="col-span-2 grid gap-1 text-sm font-semibold">
            Ocasiones (separadas por coma)
            <input name="ocasiones" defaultValue={inicial?.ocasiones.join(", ")} placeholder="amor, cumpleaños" className="campo font-normal" />
          </label>
          <label className="col-span-2 flex items-center gap-2 text-sm font-semibold">
            <input name="visible" type="checkbox" defaultChecked={inicial?.visible ?? true} className="size-4 accent-rosa" />
            Visible en el catálogo
          </label>

          {errores.length > 0 && (
            <ul className="col-span-2 list-disc rounded-xl bg-red-50 py-2.5 pr-3 pl-7 text-red-700" role="alert">
              {errores.map((x) => <li key={x}>{x}</li>)}
            </ul>
          )}
          <div className="col-span-2 flex flex-wrap gap-2">
            <button type="submit" disabled={guardando} className="btn-primario cursor-pointer disabled:opacity-60">
              {guardando ? "Guardando…" : inicial ? "Guardar cambios" : "Crear producto"}
            </button>
            <button type="button" onClick={onCancelar} className="btn-suave cursor-pointer">Cancelar</button>
          </div>
        </div>
      </form>
    </section>
  );
}
