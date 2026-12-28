// Interruptores para ir activando funciones del POS sin romper el catálogo público.
export const config = {
  // false: catálogo, cada detalle se pide por WhatsApp.
  // true: la ficha del producto muestra el formulario y el pedido llega al POS.
  // Se cambia con la variable de entorno NEXT_PUBLIC_PEDIDOS_EN_LINEA=true (requiere volver a compilar).
  pedidosEnLinea: process.env.NEXT_PUBLIC_PEDIDOS_EN_LINEA === "true",
};
