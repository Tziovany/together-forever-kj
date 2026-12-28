# Evidencias de pruebas

## Iteración 2 · Modo catálogo y POS separado · 28/12/2026

### Pruebas automáticas (`node --test "tests/*.test.js"`)

| Archivo | Resultado |
|---|---|
| `08-pruebas-modo-catalogo.txt` | **15/15 pasan.** Se suman: enlace de WhatsApp por producto y que el sitio arranque en modo catálogo. |

### Capturas (`node tests/capturas.js`)

| Archivo | Qué muestra |
|---|---|
| `02-catalogo-escritorio.png` | Catálogo en computador, sin enlace al POS |
| `03-catalogo-celular.png` | Catálogo en celular (390 px) |
| `04-detalle-producto-escritorio.png` | Ficha del producto con “Pedir por WhatsApp” |
| `05-detalle-producto-celular.png` | Ficha del producto en celular |
| `06-pos-ingreso.png` | Ingreso al POS con PIN |
| `07-pos-pedidos-demo.png` | POS con pedidos de ejemplo y aviso “en desarrollo” |
| `09-pos-celular-demo.png` | POS en celular |
| `10-logo-propuesta.png` | Logo actual frente a la propuesta juvenil |

### Prueba manual en navegador (localhost:5500)

| Paso | Resultado |
|---|---|
| Abrir el catálogo | ✔ 20 productos, ningún enlace al POS |
| “Ver detalle” de Ramo de rosas amarillas | ✔ Abre la ficha y el enlace queda `#producto=ramo-amarillo` |
| Botón “Pedir por WhatsApp” | ✔ Mensaje: *Vi en el catálogo "Ramo de rosas amarillas" (desde $85.000) y quiero pedirlo.* |
| Cerrar la ficha | ✔ Se limpia el enlace |
| Abrir un enlace directo `#producto=cuadro-corazon-qr` | ✔ Abre esa ficha |
| Celular: la ficha abre arriba con la × visible | ✔ (se corrigió: antes abría desplazada y la × quedaba bajo la foto) |
| Encender `pedidosEnLinea` en el navegador | ✔ La ficha muestra “Hacer pedido”, el formulario crea `KM-0001` |
| Ese pedido en el POS (`/pos/`, PIN 1234) | ✔ Aparece en la tabla; “Cargar ejemplos” suma 8 y los indicadores se actualizan |

## Iteración 1 · Boceto inicial · 28/12/2026

| Archivo | Resultado |
|---|---|
| `01a-pruebas-primera-corrida-falla.txt` | 12/13. Falló una prueba: esperaba 6 errores con el formulario vacío y son 7 campos obligatorios. El error estaba en la prueba, no en la tienda. Se corrigió la prueba. |
| `01b-pruebas-automaticas-ok.txt` | 13/13 pasan. |

Prueba manual de la iteración 1: formulario vacío con errores, total recalculado ($170.000 por 2 ramos), nombre con HTML mostrado como texto, PIN incorrecto bloqueado, pedido visible en el panel y ventas actualizadas al marcarlo entregado.
