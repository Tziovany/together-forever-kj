// Catálogo para clientes. Con KMConfig.pedidosEnLinea también muestra el formulario de pedido.
(function () {
  const { WHATSAPP, CATEGORIAS, LOCALIDADES, formatoPesos, enlaceProducto, buscarProducto, filtrar } = KMData;
  const { fechaISO, crearStore, enlaceWhatsApp } = KMStore;
  const store = crearStore(localStorage);

  let categoria = 'todos';
  let texto = '';

  const $ = sel => document.querySelector(sel);
  const escapar = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function foto(producto, clase = '') {
    const [galeria, col, fila] = producto.foto;
    return `<div class="foto ${clase}" data-galeria="${galeria}" role="img" aria-label="${escapar(producto.nombre)}"
                 style="background-position:${col * 25}% ${fila * 100}%"></div>`;
  }

  function pintarFiltros() {
    $('#filtros').innerHTML = CATEGORIAS.map(c =>
      `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === categoria}">${c.nombre}</button>`
    ).join('');
  }

  function pintarGrilla() {
    const lista = filtrar(categoria, texto);
    $('#grilla').innerHTML = lista.length ? lista.map(p => `
      <article class="producto">
        <button class="foto-boton" data-detalle="${p.id}" aria-label="Ver ${escapar(p.nombre)}">${foto(p)}</button>
        <div class="cuerpo">
          <h3>${p.nombre}</h3>
          <p>${p.descripcion}</p>
          <div class="precio"><small>Desde</small> ${formatoPesos(p.precio)}</div>
          <button class="btn btn-primario btn-peq" data-detalle="${p.id}">Ver detalle</button>
        </div>
      </article>`).join('')
      : '<p class="vacio">No encontramos detalles con esa búsqueda. ¡Escríbenos y lo creamos para ti!</p>';
  }

  function mañana() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return fechaISO(d);
  }

  function abrirDetalle(id) {
    const p = buscarProducto(id);
    if (!p) return;
    history.replaceState(null, '', '#producto=' + p.id);
    const accion = KMConfig.pedidosEnLinea
      ? `<button class="btn btn-primario" type="button" data-pedir="${p.id}">Hacer pedido 💖</button>`
      : `<a class="btn btn-whatsapp" id="pedir-whatsapp" target="_blank" rel="noopener" href="${enlaceProducto(p)}">Pedir por WhatsApp</a>`;
    $('#dialogo-contenido').innerHTML = `
      <div class="detalle">
        <button class="cerrar" type="button" data-cerrar aria-label="Cerrar">×</button>
        ${foto(p, 'detalle-foto')}
        <div class="detalle-info">
          <span class="sello">${CATEGORIAS.find(c => c.id === p.categoria).nombre}</span>
          <h2>${p.nombre}</h2>
          <div class="precio"><small>Desde</small> ${formatoPesos(p.precio)}</div>
          <p>${p.descripcion}</p>
          <h4>Puedes personalizar</h4>
          <ul class="personaliza">
            <li>📸 Tus fotos</li><li>✍️ Nombres y frase</li><li>🎨 Colores</li>
          </ul>
          <div class="sellos">${p.ocasiones.map(o => `<span class="sello">#${o}</span>`).join('')}</div>
          <div class="acciones">${accion}</div>
          <small class="nota">El precio final depende del tamaño y la personalización.</small>
        </div>
      </div>`;
    if (!$('#dialogo').open) $('#dialogo').showModal();
  }

  function abrirPedido(id) {
    const p = buscarProducto(id);
    $('#dialogo-contenido').innerHTML = `
      <div class="dialogo">
        <div class="dialogo-cabeza">
          ${foto(p)}
          <div><h3 style="margin:0">${p.nombre}</h3><div class="precio">${formatoPesos(p.precio)} c/u</div></div>
          <button class="cerrar" type="button" data-cerrar aria-label="Cerrar">×</button>
        </div>
        <form id="form-pedido" novalidate>
          <input type="hidden" name="productoId" value="${p.id}">
          <div class="campos">
            <div class="campo"><label for="f-cliente">Tu nombre</label><input id="f-cliente" name="cliente" autocomplete="name" required></div>
            <div class="campo medio"><label for="f-tel">Celular</label><input id="f-tel" name="telefono" inputmode="tel" placeholder="3001234567" required></div>
            <div class="campo medio"><label for="f-cant">Cantidad</label><input id="f-cant" name="cantidad" type="number" min="1" max="20" value="1"></div>
            <div class="campo medio"><label for="f-fecha">Fecha de entrega</label><input id="f-fecha" name="fechaEntrega" type="date" min="${fechaISO(new Date())}" value="${mañana()}"></div>
            <div class="campo medio"><label for="f-loc">Localidad</label>
              <select id="f-loc" name="localidad"><option value="">Elige…</option>${LOCALIDADES.map(l => `<option>${l}</option>`).join('')}</select></div>
            <div class="campo"><label for="f-dir">Dirección de entrega</label><input id="f-dir" name="direccion" placeholder="Calle, número, apto / barrio"></div>
            <div class="campo"><label for="f-msj">Personalización (nombres, frase, colores)</label><textarea id="f-msj" name="mensaje" rows="3"></textarea></div>
          </div>
          <div id="errores"></div>
          <div class="total"><span>Total</span><strong id="total">${formatoPesos(p.precio)}</strong></div>
          <button class="btn btn-primario" style="width:100%;margin-top:14px" type="submit">Confirmar pedido</button>
        </form>
      </div>`;
    $('#f-cant').addEventListener('input', e => {
      const cant = Math.max(1, Number(e.target.value) || 1);
      $('#total').textContent = formatoPesos(p.precio * cant);
    });
    $('#form-pedido').addEventListener('submit', e => {
      e.preventDefault();
      const datos = Object.fromEntries(new FormData(e.target));
      const r = store.crear(datos, p);
      if (!r.ok) {
        $('#errores').innerHTML = `<ul class="errores">${r.errores.map(x => `<li>${x}</li>`).join('')}</ul>`;
        return;
      }
      mostrarExito(r.pedido);
    });
  }

  function mostrarExito(pedido) {
    $('#dialogo-contenido').innerHTML = `
      <div class="dialogo exito">
        <div style="font-size:48px">🎁</div>
        <h3>¡Pedido recibido, ${escapar(pedido.cliente.split(' ')[0])}!</h3>
        <p>Tu código es</p>
        <div class="codigo" id="codigo-pedido">${pedido.id}</div>
        <p>Envíanos las fotos por WhatsApp para empezar a crear tu detalle.</p>
        <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="${enlaceWhatsApp(WHATSAPP, pedido)}">Enviar fotos por WhatsApp</a>
        <p><button class="btn btn-suave btn-peq" type="button" data-cerrar>Seguir mirando</button></p>
      </div>`;
  }

  function productoDelEnlace() {
    const m = location.hash.match(/^#producto=([\w-]+)$/);
    return m ? m[1] : null;
  }

  // Eventos
  $('#filtros').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    categoria = b.dataset.cat;
    pintarFiltros();
    pintarGrilla();
  });
  $('#buscador').addEventListener('input', e => { texto = e.target.value; pintarGrilla(); });
  $('#grilla').addEventListener('click', e => {
    const b = e.target.closest('[data-detalle]');
    if (b) abrirDetalle(b.dataset.detalle);
  });
  $('#dialogo').addEventListener('click', e => {
    const pedir = e.target.closest('[data-pedir]');
    if (pedir) abrirPedido(pedir.dataset.pedir);
    else if (e.target.closest('[data-cerrar]') || e.target === $('#dialogo')) $('#dialogo').close();
  });
  $('#dialogo').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
  window.addEventListener('hashchange', () => { if (productoDelEnlace()) abrirDetalle(productoDelEnlace()); });

  // Inicio
  $('#logo').innerHTML = KMLogo.completo();
  const saludo = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hola 💖 quiero información sobre un detalle')}`;
  ['#wa-portada', '#wa-pie', '#wa-flotante'].forEach(s => { $(s).href = saludo; });
  $('#collage').innerHTML = ['cuadro-corazon-universos', 'ramo-corazon-peluche', 'oso-rosas-caja']
    .map(id => foto(buscarProducto(id))).join('');
  pintarFiltros();
  pintarGrilla();
  if (productoDelEnlace()) abrirDetalle(productoDelEnlace());
})();
