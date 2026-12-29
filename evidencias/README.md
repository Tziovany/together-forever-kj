# Evidencias de pruebas · Migración a Next.js · 28/12/2026

Se regeneran con `npm run evidencias` y en cada push en GitHub Actions.

## Resultados

| Archivo | Resultado |
|---|---|
| `01-pruebas-unitarias.txt` | **21/21** (Vitest): catálogo, validación, pedidos, estados, ventas, CSV, WhatsApp, modo catálogo |
| `09-pruebas-navegador.txt` | **15/15** (Playwright sobre la versión de producción) |

## Capturas

| Archivo | Qué muestra |
|---|---|
| `02-catalogo-escritorio.png` | Portada y catálogo completo |
| `03-catalogo-celular.png` | Catálogo en celular (390 px) |
| `04-ficha-producto-escritorio.png` | Ficha `/producto/ramo-amarillo` con “Pedir por WhatsApp” y relacionados |
| `05-ficha-producto-celular.png` | Ficha en celular |
| `06-pos-ingreso.png` | Ingreso al POS |
| `07-pos-pedidos-escritorio.png` | POS con pedidos de ejemplo |
| `08-pos-celular.png` | POS en celular |
| `10-marca-logo.png` | Hoja de marca: logo original, emblema, fotos de perfil y colores tomados del logo |

## Hallazgos durante las pruebas

| Hallazgo | Causa | Solución |
|---|---|---|
| Producto inexistente respondía **200** la primera vez | Con Cache Components, Next.js envía la página antes de saber si el producto existe (queda con `noindex`, pero no es un 404 real) | `src/proxy.ts` revisa el producto antes y responde **404**. Prueba repetida 3 veces en frío tras compilar: pasa |
| Si se enviaba un formulario **antes de que cargara la página**, el navegador ponía los datos en la URL (`/pos?pin=…`) | El formulario aún no estaba controlado por React | Botón de envío deshabilitado hasta que la página carga (`useHidratado`). Prueba: el HTML del servidor trae `Entrar` deshabilitado |
| Prueba del PIN fallaba | Next.js agrega su propio `role="alert"`; el error estaba en la prueba | Se busca la alerta por su texto |
| `vitest` no instalaba | La plantilla traía tipos de Node 20 y el equipo usa Node 24 | `@types/node@24` |

## Prueba manual con pedidos en línea encendidos

Compilado con `NEXT_PUBLIC_PEDIDOS_EN_LINEA=true` y revisado en el navegador:

| Paso | Resultado |
|---|---|
| Ficha de “Oso de rosas en caja acrílica” | ✔ Muestra el formulario en lugar del botón de WhatsApp |
| Cantidad 2 | ✔ Total $240.000 |
| Enviar sin localidad ni dirección | ✔ Muestra los 2 errores y no guarda |
| Completar y enviar | ✔ Pedido `KM-0001` con botón para enviar fotos por WhatsApp |
| Entrar al POS | ✔ Aparece `KM-0001 · Ana Prueba · ×2` como pedido nuevo; la URL queda limpia |
