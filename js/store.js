// Pedidos: validación, guardado y resumen de ventas.
// Boceto: guarda en localStorage del navegador. En producción se reemplaza por una base de datos.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KMStore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const ESTADOS = {
    nuevo: 'Nuevo',
    en_proceso: 'En proceso',
    listo: 'Listo',
    entregado: 'Entregado',
    cancelado: 'Cancelado'
  };

  function formatoPesos(valor) {
    return '$' + Math.round(valor).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // Fecha local AAAA-MM-DD (toISOString usa UTC y en Bogotá cambiaría de día a las 7 p. m.)
  function fechaISO(d) {
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  // Devuelve una lista de errores; vacía si el pedido es válido
  function validarPedido(datos, hoy = new Date()) {
    const errores = [];
    if (!datos.cliente || datos.cliente.trim().length < 3) errores.push('Escribe tu nombre.');
    if (!/^3\d{9}$/.test((datos.telefono || '').replace(/\D/g, ''))) errores.push('El celular debe tener 10 dígitos y empezar por 3.');
    if (!datos.productoId) errores.push('Elige un detalle.');
    const cantidad = Number(datos.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) errores.push('La cantidad debe estar entre 1 y 20.');
    if (!datos.fechaEntrega) errores.push('Elige la fecha de entrega.');
    else if (datos.fechaEntrega < fechaISO(hoy)) errores.push('La fecha de entrega no puede ser en el pasado.');
    if (!datos.localidad) errores.push('Elige la localidad de entrega.');
    if (!datos.direccion || datos.direccion.trim().length < 5) errores.push('Escribe la dirección de entrega.');
    return errores;
  }

  function crearStore(storage, clave = 'km_pedidos') {
    function leer() {
      try { return JSON.parse(storage.getItem(clave)) || []; } catch (e) { return []; }
    }
    function guardar(pedidos) {
      storage.setItem(clave, JSON.stringify(pedidos));
    }

    return {
      listar() {
        return leer().sort((a, b) => b.creado.localeCompare(a.creado));
      },

      crear(datos, producto, ahora = new Date()) {
        const errores = validarPedido(datos, ahora);
        if (errores.length) return { ok: false, errores };
        const pedidos = leer();
        const consecutivo = pedidos.reduce((max, p) => Math.max(max, Number(p.id.slice(3))), 0) + 1;
        const cantidad = Number(datos.cantidad);
        const pedido = {
          id: 'KM-' + String(consecutivo).padStart(4, '0'),
          creado: ahora.toISOString(),
          cliente: datos.cliente.trim(),
          telefono: datos.telefono.replace(/\D/g, ''),
          productoId: producto.id,
          producto: producto.nombre,
          precio: producto.precio,
          cantidad,
          total: producto.precio * cantidad,
          fechaEntrega: datos.fechaEntrega,
          localidad: datos.localidad,
          direccion: datos.direccion.trim(),
          mensaje: (datos.mensaje || '').trim(),
          estado: 'nuevo'
        };
        pedidos.push(pedido);
        guardar(pedidos);
        return { ok: true, pedido };
      },

      cambiarEstado(id, estado) {
        if (!ESTADOS[estado]) return false;
        const pedidos = leer();
        const pedido = pedidos.find(p => p.id === id);
        if (!pedido) return false;
        pedido.estado = estado;
        guardar(pedidos);
        return true;
      },

      borrarTodo() {
        storage.removeItem(clave);
      },

      resumen() {
        const pedidos = leer();
        const porEstado = Object.fromEntries(Object.keys(ESTADOS).map(e => [e, 0]));
        const porProducto = {};
        let vendido = 0;
        let enCurso = 0;
        let confirmados = 0;
        for (const p of pedidos) {
          porEstado[p.estado]++;
          if (p.estado === 'cancelado') continue;
          if (p.estado === 'entregado') vendido += p.total;
          if (p.estado === 'en_proceso' || p.estado === 'listo') enCurso += p.total;
          if (p.estado !== 'nuevo') confirmados++;
          porProducto[p.producto] = (porProducto[p.producto] || 0) + p.cantidad;
        }
        const entregados = porEstado.entregado;
        const masVendidos = Object.entries(porProducto)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([nombre, unidades]) => ({ nombre, unidades }));
        return {
          total: pedidos.length,
          porEstado,
          vendido,
          enCurso,
          confirmados,
          ticketPromedio: entregados ? vendido / entregados : 0,
          masVendidos
        };
      }
    };
  }

  function enlaceWhatsApp(numero, pedido) {
    const texto =
      `Hola 💖 Acabo de hacer el pedido ${pedido.id} en la web.\n` +
      `Detalle: ${pedido.producto} x${pedido.cantidad} (${formatoPesos(pedido.total)})\n` +
      `Entrega: ${pedido.fechaEntrega} en ${pedido.localidad} - ${pedido.direccion}\n` +
      (pedido.mensaje ? `Personalización: ${pedido.mensaje}\n` : '') +
      `Ahora les envío las fotos 📸`;
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  }

  return { ESTADOS, formatoPesos, fechaISO, validarPedido, crearStore, enlaceWhatsApp };
});
