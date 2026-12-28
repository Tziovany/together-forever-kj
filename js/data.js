// Catálogo de detalles. Los precios son de referencia: ajústalos aquí.
// "foto" apunta a una casilla de las galerías (5 columnas x 2 filas).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KMData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const WHATSAPP = '573016748224';

  const CATEGORIAS = [
    { id: 'todos', nombre: 'Todo' },
    { id: 'cuadros', nombre: 'Cuadros con luz' },
    { id: 'ramos', nombre: 'Ramos eternos' },
    { id: 'osos', nombre: 'Osos de rosas' },
    { id: 'cajas', nombre: 'Cajas sorpresa' }
  ];

  const PRODUCTOS = [
    { id: 'cuadro-novia', nombre: 'Cuadro LED “¿Quieres ser mi novia?”', categoria: 'cuadros', precio: 95000, foto: ['g1', 0, 0], ocasiones: ['amor', 'pedida'], descripcion: 'Collage de fotos en blanco y negro con mensaje personalizado y luces cálidas.' },
    { id: 'oso-rosas-caja', nombre: 'Oso de rosas en caja acrílica', categoria: 'osos', precio: 120000, foto: ['g1', 1, 0], ocasiones: ['amor', 'cumpleaños'], descripcion: 'Oso de rosas eternas con moño y luces dentro de caja transparente.' },
    { id: 'ramo-corazon-peluche', nombre: 'Ramo corazón con peluche', categoria: 'ramos', precio: 140000, foto: ['g1', 2, 0], ocasiones: ['amor', 'pedida'], descripcion: 'Rosas en forma de corazón, peluche y banda con tu frase.' },
    { id: 'ramo-azul-peluche', nombre: 'Ramo azul con peluche', categoria: 'ramos', precio: 110000, foto: ['g1', 3, 0], ocasiones: ['cumpleaños', 'amistad'], descripcion: 'Rosas azules eternas con peluche y papel coreano.' },
    { id: 'cuadro-collage-nombres', nombre: 'Cuadro collage con nombres', categoria: 'cuadros', precio: 90000, foto: ['g1', 4, 0], ocasiones: ['amor', 'aniversario'], descripcion: 'Foto principal recortada sobre collage, con nombres y frase.' },
    { id: 'ramo-chocolates', nombre: 'Ramo de rosas y chocolates con luces', categoria: 'ramos', precio: 115000, foto: ['g1', 0, 1], ocasiones: ['amor', 'cumpleaños'], descripcion: 'Rosas eternas, chocolates y luces LED.' },
    { id: 'cuadro-flores-foto', nombre: 'Cuadro de flores con foto', categoria: 'cuadros', precio: 75000, foto: ['g1', 1, 1], ocasiones: ['mamá', 'familia'], descripcion: 'Flores de limpiapipas en caja de luz con tu foto favorita.' },
    { id: 'oso-lila-cuadro', nombre: 'Combo oso de rosas + cuadro', categoria: 'osos', precio: 180000, foto: ['g1', 2, 1], ocasiones: ['aniversario', 'amor'], descripcion: 'Oso de rosas lila más cuadro collage con luz.' },
    { id: 'ramo-elefante', nombre: 'Ramo con peluche de elefante', categoria: 'ramos', precio: 125000, foto: ['g1', 3, 1], ocasiones: ['cumpleaños', 'amistad'], descripcion: 'Peluche con corona sobre ramo de rosas de colores.' },
    { id: 'cuadro-cumple', nombre: 'Cuadro “Feliz cumpleaños” 4 fotos', categoria: 'cuadros', precio: 60000, foto: ['g1', 4, 1], ocasiones: ['cumpleaños', 'amistad'], descripcion: 'Marco con cuatro fotos y frase personalizada.' },
    { id: 'caja-oso-negro', nombre: 'Caja sorpresa con oso de rosas', categoria: 'cajas', precio: 160000, foto: ['g2', 0, 0], ocasiones: ['cumpleaños', 'amor'], descripcion: 'Caja que se abre con fotos, luces, tarjeta y oso de rosas.' },
    { id: 'cuadro-led-aventura', nombre: 'Cuadro LED collage aventura', categoria: 'cuadros', precio: 95000, foto: ['g2', 1, 0], ocasiones: ['amor', 'aniversario'], descripcion: 'Collage con sus viajes y momentos, con frase y luces.' },
    { id: 'cuadro-retrato', nombre: 'Cuadro retrato de recuerdo', categoria: 'cuadros', precio: 55000, foto: ['g2', 2, 0], ocasiones: ['familia', 'mamá'], descripcion: 'Una foto especial impresa en alta calidad y enmarcada.' },
    { id: 'cuadro-corazon-qr', nombre: 'Cuadro corazón de rosas con QR', categoria: 'cuadros', precio: 130000, foto: ['g2', 3, 0], ocasiones: ['amor', 'aniversario'], descripcion: 'Corazón de rosas, fotos alrededor y código QR con su canción.' },
    { id: 'ramo-amarillo', nombre: 'Ramo de rosas amarillas', categoria: 'ramos', precio: 85000, foto: ['g2', 4, 0], ocasiones: ['amistad', 'cumpleaños'], descripcion: 'Rosas amarillas eternas con mariposas doradas.' },
    { id: 'ramo-gato', nombre: 'Ramo con peluche de gato', categoria: 'ramos', precio: 125000, foto: ['g2', 0, 1], ocasiones: ['cumpleaños', 'amor'], descripcion: 'Peluche de personaje, rosas lilas y tarjeta.' },
    { id: 'cuadro-boda', nombre: 'Cuadro collage de boda', categoria: 'cuadros', precio: 95000, foto: ['g2', 1, 1], ocasiones: ['aniversario', 'boda'], descripcion: 'Su foto de boda sobre collage con frase y nombres.' },
    { id: 'cuadro-corazon-universos', nombre: 'Cuadro corazón “Te amo en todos los universos”', categoria: 'cuadros', precio: 120000, foto: ['g2', 2, 1], ocasiones: ['amor', 'mamá'], descripcion: 'Corazón de rosas con tres fotos y luces.' },
    { id: 'cuadro-led-te-amo', nombre: 'Cuadro LED “Te amo”', categoria: 'cuadros', precio: 95000, foto: ['g2', 3, 1], ocasiones: ['amor'], descripcion: 'Collage con luz blanca y letras en rojo.' },
    { id: 'cuadro-led-pareja', nombre: 'Cuadro LED pareja con nombres', categoria: 'cuadros', precio: 95000, foto: ['g2', 4, 1], ocasiones: ['amor', 'aniversario'], descripcion: 'Foto principal, collage, frase y nombres con corazón.' }
  ];

  // Localidades de Bogotá para la entrega
  const LOCALIDADES = [
    'Usaquén', 'Chapinero', 'Santa Fe', 'San Cristóbal', 'Usme', 'Tunjuelito', 'Bosa', 'Kennedy',
    'Fontibón', 'Engativá', 'Suba', 'Barrios Unidos', 'Teusaquillo', 'Los Mártires', 'Antonio Nariño',
    'Puente Aranda', 'La Candelaria', 'Rafael Uribe Uribe', 'Ciudad Bolívar', 'Sumapaz'
  ];

  function formatoPesos(valor) {
    return '$' + Math.round(valor).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // Enlace para pedir un detalle del catálogo por WhatsApp
  function enlaceProducto(producto) {
    const texto = `Hola 💖 Vi en el catálogo "${producto.nombre}" (desde ${formatoPesos(producto.precio)}) y quiero pedirlo.`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  }

  function buscarProducto(id) {
    return PRODUCTOS.find(p => p.id === id) || null;
  }

  function filtrar(categoria, texto) {
    const t = (texto || '').trim().toLowerCase();
    return PRODUCTOS.filter(p =>
      (!categoria || categoria === 'todos' || p.categoria === categoria) &&
      (!t || [p.nombre, p.descripcion, ...p.ocasiones].join(' ').toLowerCase().includes(t))
    );
  }

  return { WHATSAPP, CATEGORIAS, PRODUCTOS, LOCALIDADES, formatoPesos, enlaceProducto, buscarProducto, filtrar };
});
