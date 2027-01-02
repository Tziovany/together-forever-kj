import Image from "next/image";
import Link from "next/link";
import { Catalogo } from "@/components/Catalogo";
import { Flor, Mariposa, Petalo, Ramito, Sello } from "@/components/Flores";
import { FormularioMensaje } from "@/components/FormularioMensaje";
import { Cinta, HojaCuadriculada, TituloEtiqueta } from "@/components/Recorte";
import { enlaceSaludo } from "@/lib/catalogo";
import { obtenerProductos } from "@/lib/productos";

// Fotos de la portada: estos productos si siguen en el catálogo; si no, los primeros
const DESTACADOS = ["cuadro-corazon-universos", "cuadro-novia", "ramo-corazon-peluche", "oso-rosas-caja", "cuadro-led-pareja", "caja-oso-negro"];

// Collage de 3 columnas: alto y cuadrado alternados; la del medio baja un poco
const COLUMNAS = [["aspect-[3/4]", "aspect-square"], ["aspect-square", "aspect-[3/4]"], ["aspect-[3/4]", "aspect-square"]];

// Pétalos que caen en la portada: [posición horizontal, retraso, duración, tamaño]
const PETALOS: [string, string, string, string][] = [
  ["4%", "0s", "16s", "w-4"], ["15%", "-6s", "13s", "w-3"], ["27%", "-11s", "18s", "w-5"], ["41%", "-3s", "15s", "w-3"],
  ["55%", "-9s", "17s", "w-4"], ["68%", "-1s", "14s", "w-3"], ["79%", "-13s", "19s", "w-5"], ["91%", "-7s", "15s", "w-4"],
];

const OCASIONES = ["Amor", "Cumpleaños", "Aniversario", "Día de la madre", "Amistad", "Pedida de novia", "Bodas", "Grados"];

const PASOS = [
  ["Elige tu detalle", "Mira los ejemplos y abre el que más te guste."],
  ["Escríbenos por WhatsApp", "El botón “Pedir por WhatsApp” nos dice qué detalle elegiste."],
  ["Cuéntanos la idea", "Fotos, nombres, frase, colores y fecha de entrega."],
  ["Lo recibes", "Lo entregamos en tu localidad de Bogotá."],
];

export default async function Inicio() {
  const productos = await obtenerProductos();
  const destacados = [
    ...DESTACADOS.map((id) => productos.find((p) => p.id === id)).filter((p) => p !== undefined),
    ...productos.filter((p) => !DESTACADOS.includes(p.id)),
  ].slice(0, 6);

  return (
    <>
      <section className="relative isolate -mt-24 flex min-h-svh flex-col overflow-hidden pt-24 bg-linear-to-b from-rosa-claro/70 via-crema to-crema">
        {/* Sube por detrás del encabezado (h-24) para que este se vea transparente encima */}
        {/* Fondo: manchas de color suaves, ramos grandes y pétalos que caen */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 -left-24 size-[28rem] rounded-full bg-rosa-claro blur-3xl" />
          <div className="absolute top-1/3 -right-32 size-[26rem] rounded-full bg-dorado-claro/30 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 size-80 rounded-full bg-salvia/15 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(#c49a4c33_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
          <Ramito className="absolute -bottom-10 -left-16 w-72 rotate-[20deg] opacity-25" />
          <Ramito className="absolute -top-14 right-[38%] hidden w-56 rotate-[200deg] opacity-15 lg:block" />
          {PETALOS.map(([izquierda, retraso, duracion, tamano]) => (
            <span
              key={izquierda}
              className="absolute -top-8 opacity-0 motion-safe:animate-caer"
              style={{ left: izquierda, animationDelay: retraso, animationDuration: duracion }}
            >
              <Petalo className={tamano} />
            </span>
          ))}
        </div>

        <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pt-8 pb-14 lg:grid-cols-[1fr_1.05fr] lg:py-10">
          <div>
            <p className="mb-2 flex items-center gap-3 font-script text-3xl text-dorado-oscuro">
              <span className="h-px w-10 bg-dorado" />
              Together Forever
              <span className="h-px w-10 bg-dorado" />
            </p>
            <h1 className="mb-4 text-4xl leading-tight font-bold sm:text-5xl lg:text-6xl">
              Detalles que{" "}
              <span className="relative whitespace-nowrap">
                <em className="font-script font-normal text-rosa not-italic">enamoran</em>,
                <Flor className="absolute -top-4 -right-6 w-6 motion-safe:animate-mecer sm:w-8" />
              </span>{" "}
              hechos a mano en Bogotá
            </h1>
            <p className="max-w-lg text-lg text-suave">
              Cuadros con luz, ramos eternos, osos de rosas y cajas sorpresa con tus fotos y tus palabras. Tú lo imaginas, nosotros lo armamos y lo llevamos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#catalogo" className="btn-primario">Ver catálogo</a>
              <a href={enlaceSaludo} target="_blank" rel="noopener" className="btn-whatsapp">Escríbenos por WhatsApp</a>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="sello">💡 Con luces LED</span>
              <span className="sello">📸 Con tus fotos</span>
              <span className="sello">🛵 Entrega en Bogotá</span>
            </div>
          </div>
          <div className="relative px-3 py-6 sm:px-8">
            {/* Aro dorado detrás de las fotos, como el del logo */}
            <div aria-hidden="true" className="absolute inset-x-[8%] top-0 bottom-[10%] rounded-t-full border-2 border-dorado-claro/70" />
            <div className="relative grid grid-cols-3 gap-2.5 sm:gap-3">
              {COLUMNAS.map((formas, c) => (
                <div key={c} className={`flex flex-col gap-2.5 sm:gap-3 ${c === 1 ? "translate-y-6" : ""}`}>
                  {formas.map((forma, f) => {
                    const p = destacados[c * 2 + f];
                    if (!p) return null;
                    return (
                      <Link
                        key={p.id}
                        href={`/producto/${p.id}`}
                        className={`group relative ${forma} overflow-hidden rounded-2xl border-4 border-white bg-white shadow-suave transition hover:-translate-y-1 ${(c + f) % 2 ? "rotate-1" : "-rotate-1"}`}
                      >
                        <Image src={p.foto} alt={p.nombre} fill loading="eager" sizes="(min-width: 1024px) 190px, 30vw" className="object-cover transition duration-500 group-hover:scale-105" />
                        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-tinta/70 to-transparent px-2 pt-6 pb-1.5 text-xs leading-tight text-white opacity-0 transition group-hover:opacity-100">
                          {p.nombre}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </div>
            <Ramito className="pointer-events-none absolute -top-6 -left-3 w-28 -rotate-12 drop-shadow-sm sm:w-44" />
            <Ramito className="pointer-events-none absolute -right-3 -bottom-8 w-24 rotate-[160deg] drop-shadow-sm sm:w-40" />
            <Flor className="pointer-events-none absolute top-[38%] -right-2 w-8 sm:w-11" />
            <Flor className="pointer-events-none absolute bottom-10 -left-1 w-7 sm:w-10" />
            <Mariposa className="pointer-events-none absolute -top-2 right-[18%] w-9 rotate-12 motion-safe:animate-mecer sm:w-11" />
            <Sello
              texto="HECHO A MANO · CON AMOR · BOGOTÁ · "
              className="pointer-events-none absolute -bottom-10 left-[30%] w-20 drop-shadow-md motion-safe:animate-girar sm:w-28"
            />
          </div>
        </div>

        {/* Cinta de ocasiones al pie de la portada */}
        <div className="relative border-y border-dorado-claro/60 bg-white/70 py-3 backdrop-blur">
          <div className="flex w-max motion-safe:animate-cinta">
            {[0, 1].map((copia) => (
              <ul key={copia} aria-hidden={copia === 1} className="flex shrink-0 items-center">
                {OCASIONES.map((ocasion) => (
                  <li key={ocasion} className="flex items-center gap-6 pr-6 font-script text-2xl whitespace-nowrap text-dorado-oscuro">
                    {ocasion}
                    <Flor className="w-5" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* Catálogo sobre papel cuadriculado rosa con bordes rasgados, como un álbum de recortes */}
      <HojaCuadriculada id="catalogo" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-8 text-center">
            <TituloEtiqueta>Catálogo…</TituloEtiqueta>
          </div>
          <Catalogo productos={productos} />
        </div>
      </HojaCuadriculada>

      <section id="como-pedir" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
        <h2 className="titulo mb-6">Cómo pedir</h2>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-5 gap-y-8">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo} className="tarjeta relative p-5">
              <Cinta className={i % 2 ? "right-6 rotate-3" : "left-6 -rotate-3"} />
              <span className="mb-2.5 grid size-9 place-items-center rounded-full bg-salvia font-bold text-white">{i + 1}</span>
              <h3 className="mb-1 font-semibold">{titulo}</h3>
              <p className="text-suave">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Mensaje personalizado: llega directo a la bandeja "Mensajes" del POS */}
      <HojaCuadriculada id="escribenos" className="mt-8 scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="text-center lg:text-left">
            <TituloEtiqueta>Cuéntanos tu idea</TituloEtiqueta>
            <div className="tarjeta relative mt-8 p-6 text-left">
              <Cinta />
              <p className="text-lg">¿Tienes en mente un detalle que no está en el catálogo, o quieres cambiar algo de uno?</p>
              <p className="mt-2 text-suave">Escríbelo aquí: se abre WhatsApp con tu mensaje listo para enviar a quien arma tu detalle.</p>
              <ul className="mt-4 list-disc pl-5 text-sm tracking-wider text-rosa uppercase marker:text-dorado">
                <li>La ocasión y para quién es</li>
                <li>Frase, nombres y colores</li>
                <li>Cuántas fotos quieres poner</li>
                <li>Para qué fecha lo necesitas</li>
              </ul>
            </div>
          </div>
          <div className="tarjeta relative p-6 sm:p-8">
            <Cinta className="left-10 w-24 -rotate-6" />
            <Cinta className="right-10 w-24 rotate-6" />
            <FormularioMensaje productos={productos.map(({ id, nombre }) => ({ id, nombre }))} />
          </div>
        </div>
      </HojaCuadriculada>
    </>
  );
}
