"use client";
import { useState } from "react";
import { CATEGORIAS, filtrar, type ProductoCatalogo } from "@/lib/catalogo";
import { TarjetaProducto } from "./TarjetaProducto";

export function Catalogo({ productos }: { productos: ProductoCatalogo[] }) {
  const [categoria, setCategoria] = useState("todos");
  const [texto, setTexto] = useState("");
  const lista = filtrar(productos, categoria, texto);

  return (
    <>
      <div className="mb-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Categorías">
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoria(c.id)}
            aria-pressed={c.id === categoria}
            className="cursor-pointer rounded-full border-2 border-rosa bg-white px-4 py-2 font-semibold text-rosa shadow-[3px_3px_0_rgb(180_90_117/0.35)] aria-pressed:bg-rosa aria-pressed:text-white"
          >
            {c.nombre}
          </button>
        ))}
      </div>
      <input
        type="search"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Busca: cumpleaños, amor, mamá…"
        aria-label="Buscar detalles"
        className="campo mx-auto mb-10 block w-full max-w-sm rounded-full border-2 border-rosa px-4"
      />
      {lista.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-x-6 gap-y-10">
          {lista.map((p) => (
            <TarjetaProducto key={p.id} producto={p} />
          ))}
        </div>
      ) : (
        <p className="mx-auto max-w-md rounded-2xl bg-white/90 px-5 py-6 text-center text-suave">No encontramos detalles con esa búsqueda. ¡Escríbenos y lo creamos para ti!</p>
      )}
    </>
  );
}
