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
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Categorías">
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoria(c.id)}
            aria-pressed={c.id === categoria}
            className="cursor-pointer rounded-full border border-borde bg-white px-4 py-2 font-semibold aria-pressed:border-rosa aria-pressed:bg-rosa aria-pressed:text-white"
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
        className="campo mb-5 w-full max-w-sm rounded-full px-4"
      />
      {lista.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-[18px]">
          {lista.map((p) => (
            <TarjetaProducto key={p.id} producto={p} />
          ))}
        </div>
      ) : (
        <p className="py-10 text-center text-suave">No encontramos detalles con esa búsqueda. ¡Escríbenos y lo creamos para ti!</p>
      )}
    </>
  );
}
