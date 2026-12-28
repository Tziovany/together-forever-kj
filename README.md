# Together Forever · Detalles en Bogotá

Boceto de tienda web para el emprendimiento **KM Together Forever – detalles que perduran** (WhatsApp 301 674 8224).

- **Tienda (`index.html`)**: catálogo con fotos reales, filtros por categoría, buscador por ocasión (amor, cumpleaños, mamá…), formulario de pedido con entrega por localidad de Bogotá y paso a WhatsApp para enviar las fotos.
- **Panel del vendedor (`admin.html`)**: pedidos que llegan, cambio de estado (Nuevo → En proceso → Listo → Entregado / Cancelado), ventas entregadas, valor por entregar, ticket promedio, productos más pedidos y descarga en CSV (Excel).
- **Logo (`logo.html`, `assets/logo-km.svg`)**: propuesta juvenil frente al logo actual.

## Verlo en tu computador

Sin instalar nada, abre `index.html` en el navegador. Para que los pedidos pasen de la tienda al panel, sírvelo con un servidor local:

```bash
python -m http.server 5500
```

y entra a http://localhost:5500. El PIN de prueba del panel es `1234`. `admin.html?demo=1` carga pedidos de ejemplo.

## Pruebas

```bash
node --test "tests/*.test.js"
```

```bash
node tests/capturas.js
```

Resultados y capturas en [`evidencias/`](evidencias/README.md).

## Estructura

```
index.html        tienda
admin.html        panel del vendedor
logo.html         propuesta de logo
css/styles.css    estilos
js/data.js        catálogo, precios y localidades  ← aquí se editan productos y precios
js/store.js       pedidos, validación y resumen de ventas
js/app.js         lógica de la tienda
js/admin.js       lógica del panel
js/demo.js        pedidos de ejemplo
js/logo.js        logo en SVG
tests/            pruebas automáticas y capturas
evidencias/       resultados de las pruebas
```

## Limitaciones del boceto

- Los pedidos se guardan **en el navegador** (localStorage): el vendedor solo ve los pedidos hechos desde ese mismo navegador. Para recibir pedidos reales hace falta una base de datos (por ejemplo Supabase o Firebase).
- El PIN del panel está en el código: **no es seguridad real**. En producción se cambia por inicio de sesión con servidor.
- Los precios son de referencia y se ajustan en `js/data.js`.
- Las fotos se recortan de las dos galerías de Instagram (`assets/galeria-*.webp`); lo ideal es subir una foto individual por producto.
