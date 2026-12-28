// Panel del vendedor: pedidos, estados y ventas.
// Boceto: el PIN vive en el navegador, así que NO es seguridad real. En producción va un login con servidor.
(function () {
  const PIN_DEMO = '1234';
  const { buscarProducto } = KMData;
  const { ESTADOS, formatoPesos, fechaISO, crearStore } = KMStore;
  const store = crearStore(localStorage);

  const $ = sel => document.querySelector(sel);
  const escapar = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let filtro = 'todos';

  function entrar() {
    sessionStorage.setItem('km_sesion', '1');
    $('#ingreso').hidden = true;
    $('#panel').hidden = false;
    pintar();
  }

  function pintarKpis(r) {
    const kpis = [
      ['Pedidos nuevos', r.porEstado.nuevo, '🆕'],
      ['En proceso / listos', r.porEstado.en_proceso + r.porEstado.listo, '✂️'],
      ['Ventas entregadas', formatoPesos(r.vendido), '💰'],
      ['Por entregar', formatoPesos(r.enCurso), '🛵'],
      ['Ticket promedio', formatoPesos(r.ticketPromedio), '🎁']
    ];
    $('#kpis').innerHTML = kpis.map(([t, v, i]) => `<div class="kpi"><span>${i} ${t}</span><strong>${v}</strong></div>`).join('');
  }

  function pintarTabla() {
    const pedidos = store.listar().filter(p => filtro === 'todos' || p.estado === filtro);
    $('#sin-pedidos').hidden = pedidos.length > 0;
    $('#tabla').innerHTML = pedidos.map(p => `
      <tr>
        <td><strong>${p.id}</strong><br><small>${new Date(p.creado).toLocaleDateString('es-CO')}</small></td>
        <td>${escapar(p.cliente)}<br><small>${p.telefono}</small></td>
        <td>${escapar(p.producto)} ×${p.cantidad}${p.mensaje ? `<br><small>“${escapar(p.mensaje)}”</small>` : ''}</td>
        <td>${p.fechaEntrega}<br><small>${escapar(p.localidad)} · ${escapar(p.direccion)}</small></td>
        <td>${formatoPesos(p.total)}</td>
        <td><select class="estado estado-${p.estado}" data-id="${p.id}" aria-label="Estado de ${p.id}">
          ${Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}" ${k === p.estado ? 'selected' : ''}>${v}</option>`).join('')}
        </select></td>
        <td><a class="btn btn-whatsapp btn-peq" target="_blank" rel="noopener" href="https://wa.me/57${p.telefono}">Chat</a></td>
      </tr>`).join('');
  }

  function pintarLaterales(r) {
    const max = Math.max(1, ...Object.values(r.porEstado));
    $('#por-estado').innerHTML = Object.entries(ESTADOS).map(([k, v]) =>
      `<div><span style="width:90px">${v}</span><i style="width:${(r.porEstado[k] / max) * 100}px"></i><b>${r.porEstado[k]}</b></div>`
    ).join('');
    $('#ranking').innerHTML = r.masVendidos.length
      ? r.masVendidos.map(m => `<li><span>${escapar(m.nombre)}</span><b>${m.unidades}</b></li>`).join('')
      : '<li><span>Sin datos todavía</span></li>';
  }

  function pintar() {
    const r = store.resumen();
    pintarKpis(r);
    pintarTabla();
    pintarLaterales(r);
  }

  function exportarCSV() {
    const columnas = ['id', 'creado', 'cliente', 'telefono', 'producto', 'cantidad', 'total', 'fechaEntrega', 'localidad', 'direccion', 'mensaje', 'estado'];
    const celda = v => `"${String(v).replace(/"/g, '""')}"`;
    const filas = [columnas.join(';'), ...store.listar().map(p => columnas.map(c => celda(p[c])).join(';'))];
    const blob = new Blob(['﻿' + filas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pedidos-${fechaISO(new Date())}.csv`;
    a.click();
  }

  // Eventos
  $('#form-ingreso').addEventListener('submit', e => {
    e.preventDefault();
    if ($('#pin').value === PIN_DEMO) entrar();
    else $('#error-pin').hidden = false;
  });
  $('#salir').addEventListener('click', () => { sessionStorage.removeItem('km_sesion'); location.reload(); });
  $('#filtro-estado').addEventListener('change', e => { filtro = e.target.value; pintarTabla(); });
  $('#tabla').addEventListener('change', e => {
    if (e.target.dataset.id) { store.cambiarEstado(e.target.dataset.id, e.target.value); pintar(); }
  });
  $('#exportar').addEventListener('click', exportarCSV);
  $('#cargar-demo').addEventListener('click', () => { KMDemo.cargarEjemplos(store, buscarProducto, fechaISO); pintar(); });
  $('#borrar').addEventListener('click', () => {
    if (confirm('¿Borrar todos los pedidos guardados en este navegador?')) { store.borrarTodo(); pintar(); }
  });

  // Inicio
  $('#logo').innerHTML = KMLogo.completo();
  $('#logo-ingreso').innerHTML = KMLogo.icono();
  $('#filtro-estado').innerHTML = '<option value="todos">Todos</option>' +
    Object.entries(ESTADOS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

  // ?demo=1 carga ejemplos y entra directo (para capturas de evidencia del boceto)
  if (new URLSearchParams(location.search).has('demo')) {
    if (!store.listar().length) KMDemo.cargarEjemplos(store, buscarProducto, fechaISO);
    entrar();
  } else if (sessionStorage.getItem('km_sesion')) {
    entrar();
  }
})();
