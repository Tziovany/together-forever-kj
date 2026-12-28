# Together Forever · Detalles en Bogotá

Catálogo web del emprendimiento **KM Together Forever – detalles que perduran** (WhatsApp 301 674 8224), con el **POS del vendedor** en desarrollo en el mismo proyecto.

## Qué hay hoy

| Parte | Estado | Dónde |
|---|---|---|
| **Catálogo** | ✅ Listo para publicar | `index.html` |
| **POS del vendedor** | 🚧 En desarrollo (no enlazado desde el catálogo) | `pos/index.html` |
| **Logo juvenil** | Propuesta | `logo.html`, `assets/logo-km.svg` |

**Catálogo**: 20 detalles con fotos reales, filtros por categoría, buscador por ocasión (amor, cumpleaños, mamá…) y ficha de cada producto con botón **“Pedir por WhatsApp”**, que abre el chat con el nombre y precio del detalle ya escritos. Cada ficha tiene su propio enlace para compartir en Instagram o WhatsApp, por ejemplo `index.html#producto=ramo-amarillo`.

**POS (boceto)**: pedidos, cambio de estado (Nuevo → En proceso → Listo → Entregado / Cancelado), ventas entregadas, valor por entregar, ticket promedio, más pedidos y descarga en CSV. PIN de prueba `1234`; `pos/?demo=1` carga pedidos de ejemplo.

## Cómo crecen juntos el catálogo y el POS

El catálogo y el POS usan los mismos datos (`js/data.js`) y la misma lógica de pedidos (`js/store.js`). Un interruptor en `js/config.js` decide qué ve el cliente:

```js
pedidosEnLinea: false  // hoy: catálogo, se pide por WhatsApp
pedidosEnLinea: true   // cuando el POS esté listo: formulario de pedido que llega al POS
```

Así se puede publicar el catálogo ya y seguir desarrollando el POS sin afectar lo que ven los clientes.

## Hoja de ruta del POS

1. **Base de datos real** (Supabase): productos, pedidos y clientes en la nube. `js/store.js` se reemplaza por una versión que lee y escribe en Supabase con las mismas funciones (`crear`, `listar`, `cambiarEstado`, `resumen`).
2. **Inicio de sesión del vendedor** con correo (Supabase Auth) en lugar del PIN.
3. **Registrar ventas desde el POS**: pedidos que llegan por WhatsApp o en persona, con anticipo y saldo.
4. **Productos editables desde el POS** (fotos, precios, mostrar/ocultar) en lugar de editar `js/data.js`.
5. **App instalable** (PWA) con aviso de pedido nuevo.
6. Encender `pedidosEnLinea` y, más adelante, pagos con Wompi o Mercado Pago.

## Verlo en tu computador

```bash
python -m http.server 5500
```

Abre http://localhost:5500 (catálogo) y http://localhost:5500/pos/ (POS).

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
index.html        catálogo
pos/index.html    POS del vendedor (en desarrollo)
logo.html         propuesta de logo
css/styles.css    estilos compartidos
js/config.js      interruptores (pedidosEnLinea)
js/data.js        catálogo, precios, localidades y enlace de WhatsApp  ← productos y precios
js/store.js       pedidos, validación y resumen de ventas (lo usa el POS)
js/app.js         lógica del catálogo
js/pos.js         lógica del POS
js/demo.js        pedidos de ejemplo
js/logo.js        logo en SVG
tests/            pruebas automáticas y capturas
evidencias/       resultados de las pruebas
```

## Limitaciones actuales

- Los pedidos del POS se guardan **en el navegador** (localStorage) hasta conectar la base de datos.
- El PIN del POS está en el código: **no es seguridad real**.
- Los precios son de referencia y se ajustan en `js/data.js`.
- Las fotos se recortan de las galerías de Instagram (`assets/galeria-*.webp`); lo ideal es una foto individual por producto.
