import Image from "next/image";
import { Catalogo } from "@/components/Catalogo";
import { enlaceSaludo } from "@/lib/catalogo";
import { obtenerProductos } from "@/lib/productos";

// Fotos de la portada: estos productos si siguen en el catálogo; si no, los primeros
const DESTACADOS = ["cuadro-corazon-universos", "ramo-corazon-peluche", "oso-rosas-caja"];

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
  ].slice(0, 3);

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-7 px-4 pt-10 pb-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="mb-3 text-4xl leading-tight font-bold sm:text-5xl">
            Detalles que <em className="font-script font-normal text-rosa not-italic">enamoran</em>, hechos a mano en Bogotá
          </h1>
          <p className="max-w-lg text-lg text-suave">
            Cuadros con luz, ramos eternos, osos de rosas y cajas sorpresa con tus fotos y tus palabras. Tú lo imaginas, nosotros lo armamos y lo llevamos.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#catalogo" className="btn-primario">Ver catálogo</a>
            <a href={enlaceSaludo} target="_blank" rel="noopener" className="btn-whatsapp">Escríbenos por WhatsApp</a>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="sello">💡 Con luces LED</span>
            <span className="sello">📸 Con tus fotos</span>
            <span className="sello">🛵 Entrega en Bogotá</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {destacados.map((p, i) => {
            return (
              <div key={p.id} className={`relative aspect-[3/4] overflow-hidden rounded-2xl ${i === 1 ? "translate-y-4" : ""}`}>
                <Image src={p.foto} alt={p.nombre} fill loading="eager" sizes="(min-width: 1024px) 170px, 30vw" className="object-cover" />
              </div>
            );
          })}
        </div>
      </section>

      <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
        <h2 className="titulo mb-3">Catálogo</h2>
        <Catalogo productos={productos} />
      </section>

      <section id="como-pedir" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-8">
        <h2 className="titulo mb-3">Cómo pedir</h2>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo} className="tarjeta p-5">
              <span className="mb-2.5 grid size-9 place-items-center rounded-full bg-salvia font-bold text-white">{i + 1}</span>
              <h3 className="mb-1 font-semibold">{titulo}</h3>
              <p className="text-suave">{texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
