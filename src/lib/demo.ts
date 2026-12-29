// Pedidos de ejemplo (ficticios) para revisar el POS
import { buscarProducto, PRODUCTOS_BASE } from "./catalogo";
import { cambiarEstado, fechaISO, nuevoPedido, type Estado, type Pedido } from "./pedidos";

type Ejemplo = [cliente: string, telefono: string, productoId: string, cantidad: number, dias: number, localidad: string, estado: Estado, mensaje: string];

export const EJEMPLOS: Ejemplo[] = [
  ["Laura Gómez", "3101112233", "cuadro-novia", 1, 2, "Suba", "entregado", "Laura y Andrés, frase: ¿quieres ser mi novia?"],
  ["Camilo Rojas", "3209988776", "ramo-corazon-peluche", 1, 3, "Chapinero", "entregado", "Banda: Feliz aniversario"],
  ["Valentina Díaz", "3155554433", "oso-rosas-caja", 1, 4, "Kennedy", "listo", "Oso rosado, moño negro"],
  ["Santiago Pérez", "3007776655", "cuadro-led-pareja", 2, 5, "Engativá", "en_proceso", "Nombres: Ana ♥ Santi"],
  ["Mariana López", "3012223344", "ramo-amarillo", 3, 6, "Usaquén", "nuevo", "Para el día de la amistad"],
  ["Daniela Ruiz", "3043332211", "caja-oso-negro", 1, 7, "Teusaquillo", "nuevo", "Tarjeta: Feliz cumpleaños mi vida"],
  ["Juan Torres", "3176665544", "cuadro-cumple", 1, 8, "Bosa", "cancelado", ""],
  ["Sofía Herrera", "3228887766", "cuadro-corazon-qr", 1, 9, "Fontibón", "entregado", "QR con nuestra canción"],
];

// Agrega los ejemplos a la lista existente y la devuelve
export function conEjemplos(existentes: Pedido[], ahora = new Date()): Pedido[] {
  let pedidos = existentes;
  EJEMPLOS.forEach(([cliente, telefono, productoId, cantidad, dias, localidad, estado, mensaje], i) => {
    const entrega = new Date(ahora);
    entrega.setDate(entrega.getDate() + dias);
    const creado = new Date(ahora.getTime() - (EJEMPLOS.length - i) * 3600 * 1000);
    const datos = {
      cliente, telefono, productoId, cantidad, localidad, mensaje,
      direccion: `Calle ${20 + i * 7} # ${10 + i}-${30 + i}`,
      fechaEntrega: fechaISO(entrega),
    };
    const r = nuevoPedido(datos, buscarProducto(productoId, PRODUCTOS_BASE)!, pedidos, creado);
    if (r.ok) pedidos = cambiarEstado([...pedidos, r.pedido], r.pedido.id, estado)!;
  });
  return pedidos;
}
