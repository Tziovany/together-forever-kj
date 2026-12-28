// Interruptores para ir activando funciones del POS sin romper el catálogo público.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KMConfig = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    // false: catálogo, cada detalle se pide por WhatsApp.
    // true: el catálogo muestra el formulario y el pedido llega al POS (requiere base de datos real).
    pedidosEnLinea: false
  };
});
