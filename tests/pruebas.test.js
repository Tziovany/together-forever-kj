// Pruebas automáticas: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const KMData = require('../js/data.js');
const KMStore = require('../js/store.js');
const KMDemo = require('../js/demo.js');
const KMConfig = require('../js/config.js');

// Reemplazo de localStorage en memoria
function memoria() {
  const datos = {};
  return {
    getItem: k => (k in datos ? datos[k] : null),
    setItem: (k, v) => { datos[k] = String(v); },
    removeItem: k => { delete datos[k]; }
  };
}

const HOY = new Date(2026, 11, 28, 10, 0);
const pedidoValido = {
  cliente: 'Laura Gómez', telefono: '310 111 2233', productoId: 'cuadro-novia', cantidad: '2',
  fechaEntrega: '2026-12-30', localidad: 'Suba', direccion: 'Calle 145 # 50-20', mensaje: 'Laura y Andrés'
};

test('formato de pesos colombianos', () => {
  assert.equal(KMData.formatoPesos(95000), '$95.000');
  assert.equal(KMData.formatoPesos(1250000), '$1.250.000');
  assert.equal(KMData.formatoPesos(0), '$0');
});

test('fecha local no se corre a UTC en la noche de Bogotá', () => {
  assert.equal(KMStore.fechaISO(new Date(2026, 11, 28, 23, 30)), '2026-12-28');
});

test('pedido válido no tiene errores', () => {
  assert.deepEqual(KMStore.validarPedido(pedidoValido, HOY), []);
});

test('rechaza celular inválido, fecha pasada y campos vacíos', () => {
  assert.match(KMStore.validarPedido({ ...pedidoValido, telefono: '12345' }, HOY).join(), /celular/);
  assert.match(KMStore.validarPedido({ ...pedidoValido, fechaEntrega: '2026-12-01' }, HOY).join(), /pasado/);
  assert.match(KMStore.validarPedido({ ...pedidoValido, cantidad: '0' }, HOY).join(), /cantidad/);
  // nombre, celular, detalle, cantidad, fecha, localidad y dirección
  assert.equal(KMStore.validarPedido({}, HOY).length, 7);
});

test('acepta entrega para hoy', () => {
  assert.deepEqual(KMStore.validarPedido({ ...pedidoValido, fechaEntrega: '2026-12-28' }, HOY), []);
});

test('crear pedido: código consecutivo, total y estado nuevo', () => {
  const store = KMStore.crearStore(memoria());
  const producto = KMData.buscarProducto('cuadro-novia');
  const a = store.crear(pedidoValido, producto, HOY);
  const b = store.crear(pedidoValido, producto, HOY);
  assert.ok(a.ok && b.ok);
  assert.equal(a.pedido.id, 'KM-0001');
  assert.equal(b.pedido.id, 'KM-0002');
  assert.equal(a.pedido.total, 190000);
  assert.equal(a.pedido.telefono, '3101112233');
  assert.equal(a.pedido.estado, 'nuevo');
  assert.equal(store.listar().length, 2);
});

test('pedido inválido no se guarda', () => {
  const store = KMStore.crearStore(memoria());
  const r = store.crear({ ...pedidoValido, telefono: '' }, KMData.buscarProducto('cuadro-novia'), HOY);
  assert.equal(r.ok, false);
  assert.equal(store.listar().length, 0);
});

test('cambiar estado solo acepta estados conocidos', () => {
  const store = KMStore.crearStore(memoria());
  const { pedido } = store.crear(pedidoValido, KMData.buscarProducto('cuadro-novia'), HOY);
  assert.equal(store.cambiarEstado(pedido.id, 'inventado'), false);
  assert.equal(store.cambiarEstado('KM-9999', 'listo'), false);
  assert.equal(store.cambiarEstado(pedido.id, 'entregado'), true);
  assert.equal(store.listar()[0].estado, 'entregado');
});

test('resumen de ventas con los pedidos de ejemplo', () => {
  const store = KMStore.crearStore(memoria());
  KMDemo.cargarEjemplos(store, KMData.buscarProducto, KMStore.fechaISO, HOY);
  const r = store.resumen();
  assert.equal(r.total, 8);
  assert.deepEqual(r.porEstado, { nuevo: 2, en_proceso: 1, listo: 1, entregado: 3, cancelado: 1 });
  assert.equal(r.vendido, 95000 + 140000 + 130000);   // solo entregados
  assert.equal(r.enCurso, 120000 + 2 * 95000);        // en proceso + listos
  assert.equal(r.ticketPromedio, 365000 / 3);
  assert.equal(r.masVendidos[0].nombre, 'Ramo de rosas amarillas');
  assert.ok(!r.masVendidos.some(m => m.nombre.includes('cumpleaños')), 'los cancelados no cuentan');
});

test('datos guardados dañados no rompen el panel', () => {
  const mem = memoria();
  mem.setItem('km_pedidos', '{no es json');
  assert.deepEqual(KMStore.crearStore(mem).listar(), []);
});

test('catálogo: ids únicos, precios y fotos dentro de la galería', () => {
  const ids = KMData.PRODUCTOS.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const categorias = KMData.CATEGORIAS.map(c => c.id);
  for (const p of KMData.PRODUCTOS) {
    const [g, col, fila] = p.foto;
    assert.ok(['g1', 'g2'].includes(g), p.id);
    assert.ok(col >= 0 && col <= 4 && fila >= 0 && fila <= 1, p.id);
    assert.ok(p.precio > 0, p.id);
    assert.ok(categorias.includes(p.categoria), p.id);
  }
});

test('filtros del catálogo por categoría y búsqueda', () => {
  assert.equal(KMData.filtrar('todos', '').length, KMData.PRODUCTOS.length);
  assert.ok(KMData.filtrar('ramos', '').every(p => p.categoria === 'ramos'));
  assert.ok(KMData.filtrar('todos', 'CUMPLEAÑOS').length > 0);
  assert.equal(KMData.filtrar('cajas', 'boda').length, 0);
});

test('enlace de WhatsApp con el pedido', () => {
  const store = KMStore.crearStore(memoria());
  const { pedido } = store.crear(pedidoValido, KMData.buscarProducto('cuadro-novia'), HOY);
  const url = KMStore.enlaceWhatsApp(KMData.WHATSAPP, pedido);
  assert.ok(url.startsWith('https://wa.me/573016748224?text='));
  assert.match(decodeURIComponent(url), /KM-0001/);
  assert.match(decodeURIComponent(url), /\$190\.000/);
});

test('catálogo: enlace de WhatsApp por producto', () => {
  const url = KMData.enlaceProducto(KMData.buscarProducto('ramo-amarillo'));
  assert.ok(url.startsWith('https://wa.me/573016748224?text='));
  assert.match(decodeURIComponent(url), /Ramo de rosas amarillas/);
  assert.match(decodeURIComponent(url), /\$85\.000/);
});

test('el sitio arranca en modo catálogo (pedidos en línea apagados)', () => {
  assert.equal(KMConfig.pedidosEnLinea, false);
});
