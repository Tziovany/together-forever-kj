# Together Forever · Detalles en Bogotá

Catálogo web del emprendimiento **KM Together Forever – detalles que perduran** (WhatsApp 301 674 8224) y **POS del vendedor** en desarrollo, en un solo proyecto Next.js.

| Parte | Estado | Ruta |
|---|---|---|
| **Catálogo** | ✅ Listo para publicar | `/` y `/producto/[id]` |
| **Mensajes del público** | ✅ Formulario “Cuéntanos tu idea” en la portada | `/#escribenos` |
| **POS · Pedidos** | 🚧 En desarrollo (pedidos guardados en el navegador) | `/pos` |
| **POS · Productos** | ✅ Gestor: crear, editar, ocultar, eliminar, fotos (principal + extra) y descuentos | `/pos/productos` |
| **POS · Mensajes** | ✅ Bandeja con los mensajes de la página, en vivo | `/pos/mensajes` |
| **Hoja de marca** | Logo, ícono, fotos de perfil y colores (no indexada) | `/marca` |

El POS no está enlazado desde el catálogo y no se indexa en buscadores.

La web usa **el logo original** y sus colores: dorado, rosa pastel, verde salvia, crema y café. Fuentes: Great Vibes para títulos (como “Together Forever”), Cinzel disponible para textos tipo lema, Fredoka para el texto.

**Archivos del logo (SVG, para usar en cualquier tamaño):**

| Archivo | Uso |
|---|---|
| `public/marca/logo-together-forever.svg` | Logo completo (maestro) |
| `public/marca/emblema-together-forever.svg` | Solo aro, KM, flor y mariposa (perfil, sellos) |
| `src/assets/marca/*.png`, `src/app/icon.png` | Exportados desde los SVG para la web (pesan menos) |

Cómo se hizo: la imagen recibida (150 × 150 px) venía cortada a los lados. Se amplió 4×, se completaron la “T” de “Together” (con la curva y la cola de la “F” de “Forever”, misma caligrafía) y la “r” de “Forever” (con la “r” de “Together”), se quitó la línea del teléfono y se trazó en vector con una paleta tomada del propio logo (verdes, rosas y dorados por separado).

> ⚠️ De muy cerca, los degradados dorados del SVG se ven en franjas por venir de una imagen pequeña. Si aparece el archivo original del diseño, usarlo para impresiones grandes.

## Tecnología

- **Next.js 16** (App Router, Cache Components) + **React 19** + **TypeScript**
- **Supabase**: base de datos de productos, inicio de sesión del vendedor y fotos
- **Tailwind CSS 4** con los colores del logo en `src/app/globals.css`
- **Vitest** (pruebas de reglas) y **Playwright** (pruebas en navegador con capturas)
- **pnpm** como gestor de paquetes
- **GitHub Actions**: corre todo en cada push y guarda las evidencias
- **Docker** (imagen standalone) para publicar en cualquier servidor Node

## Empezar

Requiere Node.js 24 y **pnpm** (la versión exacta está en `packageManager` de `package.json`; con `corepack enable` se usa sola).

```bash
pnpm install
```

Copia `.env.example` como `.env.local` con la URL y la llave publicable de Supabase (o déjalo sin crear para el modo demostración).

```bash
pnpm dev
```

Abre http://localhost:3000 (catálogo) y http://localhost:3000/pos (POS).

## Variables de entorno

Todas están en [`.env.example`](.env.example). Las `NEXT_PUBLIC_*` **quedan escritas en el código al compilar** (`pnpm build` o `docker build`): si cambian, hay que volver a compilar.

| Variable | ¿Cuándo? | Para qué | Si falta |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Al compilar | Dirección del proyecto de Supabase | Modo demostración |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Al compilar | Llave publicable (pública; la seguridad la dan las reglas RLS) | Modo demostración |
| `NEXT_PUBLIC_SITIO_URL` | Al compilar | Dominio final, para las vistas previas en WhatsApp e Instagram | `http://localhost:3000` |
| `NEXT_PUBLIC_PEDIDOS_EN_LINEA` | Al compilar | `true` muestra el formulario de pedido | Pedido por WhatsApp |
| `PORT` | Al ejecutar | Puerto del servidor | `3000` |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | Al compilar | Solo si corren **varias copias** del servidor a la vez (misma llave en todas) | No hace falta con una sola |

## Docker

La imagen usa la salida *standalone* de Next.js: un servidor Node mínimo (`server.js`) sin el código fuente ni las dependencias de desarrollo, corriendo con un usuario sin permisos de administrador y con chequeo de salud.

**Con Docker Compose** (lee las variables de `.env.local`):

```bash
docker compose --env-file .env.local up --build -d
```

Abre http://localhost:3000. Sin `--env-file` arranca en modo demostración.

**Solo con Docker:**

```bash
docker build -t together-forever --build-arg NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx --build-arg NEXT_PUBLIC_SITIO_URL=https://togetherforever.com.co .
```

```bash
docker run -d -p 3000:3000 --restart unless-stopped --name together-forever together-forever
```

**En un servicio que construye desde el repositorio** (Render, Railway, Fly.io): apuntar al `Dockerfile` y poner las variables `NEXT_PUBLIC_*` como variables de **compilación** (build args), no solo de ejecución. El puerto es el 3000 (o el que indique `PORT`).

Notas:

- La compilación lee el catálogo de Supabase, así que necesita salida a internet.
- La caché del catálogo vive en memoria del contenedor: con **un solo contenedor** todo funciona igual que en local (incluido el refresco al guardar desde el gestor). Con varias copias a la vez haría falta una caché compartida.
- GitHub Actions construye y arranca la imagen en cada push (trabajo `docker`) y revisa portada, ficha, 404, POS, optimización de fotos e ícono.

## Supabase

1. Crear el proyecto en [supabase.com](https://supabase.com) (región São Paulo).
2. **SQL Editor**: pegar y ejecutar [`supabase/esquema.sql`](supabase/esquema.sql). Crea las tablas, los permisos, el almacenamiento de fotos y carga los 20 productos. Se puede volver a ejecutar sin perder datos: **hay que volver a ejecutarlo al actualizar** (así se agregan la tabla de mensajes y las fotos extra).
3. **Authentication → Users → Add user**: crear la cuenta del vendedor (con *Auto Confirm User*) y registrarla como vendedora:
   ```sql
   insert into public.vendedores (user_id) select id from auth.users where email = 'correo-del-vendedor@ejemplo.com';
   ```
4. **Authentication → Sign In / Providers**: desactivar *Allow new users to sign up*.
5. Poner la URL y la llave publicable en `.env.local` (y en el hosting cuando se publique).

**Seguridad:** la llave publicable es pública. Lo que protege los datos son las reglas (RLS) de `esquema.sql`: el público solo puede leer los productos visibles y solo las cuentas de la tabla `vendedores` pueden crear, editar, eliminar productos o subir fotos. En `mensajes` el público solo puede **enviar**: leerlos, marcarlos y borrarlos es solo del vendedor.

## Gestor de productos (`/pos/productos`)

- **Crear** con foto (JPG, PNG o WEBP de hasta 5 MB), nombre, categoría, precio, descripción y ocasiones. La dirección del producto sale del nombre (`/producto/ramo-de-girasoles`).
- **Descuentos** en porcentaje (0–90 %), con fecha de fin opcional (incluida). El catálogo muestra el precio anterior tachado y la etiqueta “-10%”; el botón de WhatsApp y los pedidos usan el precio con descuento. Al vencer, el precio vuelve solo.
- **Fotos extra** (hasta 8) para la ficha del producto: se eligen varias a la vez y se quitan con ×. En la ficha salen como miniaturas debajo de la foto grande.
- **Ocultar / mostrar** sin borrar, y **eliminar** con confirmación (también borra las fotos subidas).
- **Buscar** y filtrar por visibles, ocultos o con descuento.
- Cada cambio se ve en el catálogo al instante: el POS pide al servidor refrescar la caché, y el servidor primero comprueba con Supabase que quien lo pide es vendedor. Si eso fallara, el catálogo se actualiza solo en menos de una hora.

## Mensajes (`/#escribenos` → `/pos/mensajes`)

- En la portada, **“Cuéntanos tu idea”**: nombre, celular, detalle que le interesa (opcional) y mensaje. Tiene un campo trampa oculto contra robots.
- **Enviar por WhatsApp** abre WhatsApp con todo el mensaje escrito hacia el número del negocio; el cliente solo toca “Enviar” allá. (Que llegue sin ese paso necesitaría la API de WhatsApp Business de Meta.)
- Además queda guardado en **POS → Mensajes**, que se actualiza sin recargar (Supabase Realtime) y muestra los sin leer en el menú. Sirve de respaldo si el cliente no termina de enviarlo por WhatsApp.
- Desde la bandeja: **Responder por WhatsApp** (abre el chat con el cliente y marca el mensaje como leído), marcar leído / sin leer y eliminar.

### Dos modos

| | Con Supabase (`.env.local`) | Sin Supabase (modo demostración) |
|---|---|---|
| Catálogo | Productos de la base | Los 20 productos de base (`src/lib/catalogo.ts`) |
| Ingreso al POS | Correo y contraseña del vendedor | PIN de prueba `1234` (`/pos?demo=1` entra directo) |
| Gestor de productos | Guarda en Supabase y se ve en el catálogo | Guarda en el navegador, no cambia el catálogo |
| Mensajes | Tabla `mensajes`, llegan en vivo al POS | Se guardan en el navegador (se ven en el POS del mismo navegador) |

GitHub Actions y las pruebas en navegador usan el modo demostración, así nunca tocan la base real.

## Catálogo y pedidos

Un interruptor decide qué ve el cliente en la ficha del producto:

| `NEXT_PUBLIC_PEDIDOS_EN_LINEA` | La ficha del producto muestra |
|---|---|
| sin definir o `false` (hoy) | Botón **Pedir por WhatsApp** con el detalle ya escrito |
| `true` | **Formulario de pedido** que llega al POS |

Los pedidos se guardan a través de `src/lib/usePedidos.ts`. Hoy usa el navegador (localStorage); para pasarlos a Supabase se reemplaza ese archivo y las pantallas siguen igual.

## Hoja de ruta del POS

1. ~~Inicio de sesión del vendedor~~ ✅ y ~~productos editables desde el POS~~ ✅
2. **Pedidos en Supabase** (reemplazar `usePedidos.ts`).
3. **Registrar ventas desde el POS**: pedidos de WhatsApp o en persona, con anticipo y saldo.
4. **App instalable** (PWA) con aviso de pedido nuevo.
5. Encender `NEXT_PUBLIC_PEDIDOS_EN_LINEA` y, después, pagos con Wompi o Mercado Pago.

## Pruebas

| Comando | Qué hace |
|---|---|
| `pnpm lint` y `pnpm tipos` | Revisión de código y de tipos |
| `pnpm test` | Pruebas de reglas: catálogo, descuentos, validación de productos, pedidos, ventas, CSV |
| `pnpm test:e2e` | Compila en modo demostración y corre las pruebas en navegador; guarda capturas en `evidencias/` |
| `pnpm evidencias` | Todo lo anterior y guarda los resultados en `evidencias/` |

> `pnpm test:e2e` deja compilada la versión de demostración en `.next/`. Antes de `pnpm start` con Supabase, vuelve a correr `pnpm build`.

En local Playwright usa el Chrome instalado; en GitHub Actions instala Chromium. Las evidencias de cada push quedan en la pestaña **Actions** del repositorio (artefacto `evidencias`). Detalle en [`evidencias/README.md`](evidencias/README.md).

## Estructura

```
src/
  app/
    (tienda)/              catálogo público (encabezado y pie compartidos)
      page.tsx             portada + catálogo + cómo pedir + formulario de mensajes
      producto/[id]/       ficha de cada producto
    pos/                   POS del vendedor (layout con ingreso y menú)
      page.tsx             pedidos
      productos/           gestor de productos
      mensajes/            bandeja de mensajes del público
      acciones.ts          refrescar el catálogo tras un cambio (verifica al vendedor)
    marca/                 hoja de marca (logo y colores)
    icon.png               ícono de la pestaña (emblema del logo)
    not-found.tsx          página 404
  assets/marca/            logo original y emblema
  components/              Logo, Catalogo, TarjetaProducto, Precio, FormularioPedido, FormularioMensaje, GaleriaProducto
                           Flores y Recorte: adornos y piezas del estilo "álbum de recortes"
    pos/                   MarcoPos (ingreso y menú), PanelPedidos, GestorProductos, BandejaMensajes
  lib/
    catalogo.ts            tipos, precios y descuentos, categorías, productos de base
    productos.ts           lectura del catálogo en el servidor (con caché)
    gestion.ts             validación de productos y dirección a partir del nombre
    repositorio.ts         dónde guarda el gestor: Supabase o navegador (demo)
    supabase.ts            conexión con Supabase
    useSesion.ts           sesión del vendedor (Supabase Auth o PIN demo)
    mensajes.ts            reglas de los mensajes del público (funciones puras)
    buzon.ts               dónde quedan los mensajes: Supabase o navegador (demo)
    pedidos.ts             reglas de pedidos y ventas (funciones puras)
    usePedidos.ts          dónde se guardan los pedidos (hoy: navegador)
    config.ts              interruptor de pedidos en línea
    demo.ts                pedidos de ejemplo
  proxy.ts                 404 real para productos que no existen
supabase/esquema.sql       tablas, permisos, fotos y productos iniciales
scripts/pruebas-navegador.mjs  pruebas en navegador en modo demostración
Dockerfile, docker-compose.yml, .dockerignore  imagen de producción
public/productos/          fotos de los productos de base
public/marca/              logo en SVG (completo y emblema) y la imagen original como llegó
tests/unit/                Vitest
tests/e2e/                 Playwright
evidencias/                capturas y resultados de pruebas
```

## Pendientes conocidos

- Las fotos de los productos de base salen de capturas de Instagram (baja resolución y con íconos en la esquina). Se pueden cambiar desde el gestor de productos.
- Los precios son de referencia.
- Los pedidos todavía se guardan en el navegador (siguiente paso de la hoja de ruta).
- El boceto HTML anterior quedó guardado en git con la etiqueta `v0-boceto`.
