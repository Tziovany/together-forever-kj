"use client";
// Fotos de la ficha: la grande como foto impresa y, si hay fotos extra, miniaturas para cambiarla
import Image from "next/image";
import { useState } from "react";
import { Ramito } from "./Flores";
import { Cinta } from "./Recorte";

export function GaleriaProducto({ nombre, fotos }: { nombre: string; fotos: string[] }) {
  const [actual, setActual] = useState(0);

  return (
    <div className="mx-auto w-full max-w-md self-start">
      <div className="relative -rotate-1">
        <span aria-hidden="true" className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl bg-rosa/40" />
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border-[6px] border-white bg-rosa-claro">
          <Image
            key={fotos[actual]}
            src={fotos[actual]}
            alt={fotos.length > 1 ? `${nombre} (foto ${actual + 1} de ${fotos.length})` : nombre}
            fill
            loading="eager"
            sizes="(min-width: 768px) 450px, 90vw"
            className="object-cover"
            data-testid="foto-principal"
          />
        </div>
        <Cinta className="top-4 -left-3 -rotate-[35deg]" />
        <Ramito className="pointer-events-none absolute -right-8 -bottom-8 w-28 rotate-[160deg] drop-shadow-md sm:w-36" />
      </div>

      {fotos.length > 1 && (
        <ul className="mt-8 flex flex-wrap justify-center gap-3" aria-label="Más fotos del detalle">
          {fotos.map((foto, i) => (
            <li key={foto}>
              <button
                type="button"
                onClick={() => setActual(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-pressed={i === actual}
                className={`relative block size-16 cursor-pointer overflow-hidden rounded-xl border-[3px] border-white shadow-[3px_3px_0_rgb(180_90_117/0.35)] transition hover:-translate-y-0.5 sm:size-20 ${
                  i % 2 ? "rotate-2" : "-rotate-2"
                } aria-pressed:outline-3 aria-pressed:outline-offset-1 aria-pressed:outline-rosa`}
              >
                <Image src={foto} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
