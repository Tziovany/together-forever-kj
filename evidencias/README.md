# Evidencias de pruebas

Se regeneran con `pnpm evidencias` y en cada push en GitHub Actions. Las pruebas en navegador corren en **modo demostración** (sin Supabase), así nunca tocan la base real.

## Resultados · Mensajes y fotos extra · 02/01/2027

| Archivo | Resultado |
|---|---|
| `01-pruebas-unitarias.txt` | **40/40** (Vitest): catálogo, descuentos (vigencia, redondeo, fecha de Bogotá), validación de productos, dirección desde el nombre, filas de Supabase (con galería), pedidos, ventas, CSV, WhatsApp, mensajes del público |
| `09-pruebas-navegador.txt` | **27/27** (Playwright sobre la versión de producción) |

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
| `11-gestor-productos.png` | Gestor de productos con búsqueda |
| `12-gestor-nuevo-producto.png` | Nuevo producto con foto, descuento del 10 % y vista previa del precio |
| `13-gestor-celular.png` | Gestor en celular |
| `14-mensaje-formulario.png` | Formulario “Cuéntanos tu idea” lleno, en la portada |
| `15-pos-mensajes.png` | Bandeja de mensajes del POS con el mensaje recién llegado |

## Qué prueban las pruebas del gestor (modo demostración)

| Prueba | Resultado |
|---|---|
| Lista de 20 productos, aviso de modo demostración y búsqueda | ✔ |
| Producto incompleto: no se guarda y muestra los errores (nombre, categoría, foto) | ✔ |
| Crear con foto y 10 % de descuento: aparece con `$67.500` y `-10%` | ✔ |
| Editar precio a $80.000 y quitar el descuento | ✔ |
| Ocultar, filtrar ocultos y volver a mostrar | ✔ |
| Los cambios siguen al recargar | ✔ |
| Eliminar con confirmación; cancelar la confirmación no elimina | ✔ |
| Filtro “Con descuento”: 25 % sobre $95.000 = `$71.300` | ✔ |
| Fotos extra: agregar dos, quitar una, guardar y siguen al volver a editar | ✔ |
| En celular no hay desbordes | ✔ |

## Qué prueban las pruebas de mensajes (modo demostración)

| Prueba | Resultado |
|---|---|
| Formulario vacío muestra los errores (nombre, celular, mensaje) | ✔ |
| Enviar: abre WhatsApp del negocio con nombre, celular, detalle y mensaje; muestra “Solo toca Enviar allá” | ✔ |
| Llega a POS → Mensajes con contador de sin leer, datos y enlace “Responder por WhatsApp” | ✔ |
| Marcar leído, filtro “Solo sin leer” y eliminar con confirmación | ✔ |
| Aparece en el POS abierto en otra pestaña sin recargar | ✔ |
| En celular no hay desbordes | ✔ |
| El formulario de ingreso no viaja en el HTML del servidor | ✔ |

## Con Supabase (revisión fuera de las pruebas automáticas)

| Revisión | Resultado |
|---|---|
| Escribir en `productos` sin sesión | ✔ Rechazado (401) |
| Leer productos visibles sin sesión | ✔ 20 productos |
| Editar, eliminar, ver vendedores o subir fotos sin sesión | ✔ Rechazado; los datos no cambian |
| Compilar y abrir la web con Supabase | ✔ Catálogo con los 20 productos de la base; producto inexistente responde 404; el POS pide correo y contraseña |
| Ingreso del vendedor, crear/editar/eliminar en la base real | Lo prueba el vendedor con su cuenta (las pruebas automáticas no usan credenciales reales) |

## Hallazgos anteriores

| Hallazgo | Causa | Solución |
|---|---|---|
| Producto inexistente respondía **200** la primera vez | Con Cache Components, Next.js envía la página antes de saber si el producto existe | `src/proxy.ts` revisa el producto antes (en Supabase o en los productos de base) y responde **404** |
| Datos de formularios en la URL si se enviaban antes de cargar la página | El formulario aún no estaba controlado por React | El ingreso al POS no se muestra hasta que la página carga; el formulario de pedido tiene el botón deshabilitado hasta entonces |
| Pruebas con `role="alert"` ambiguo | Next.js agrega su propio `role="alert"` | Se busca la alerta por su texto |
| La plantilla no aceptaba pruebas con Node 24 | Traía tipos de Node 20 | `@types/node@24` |
