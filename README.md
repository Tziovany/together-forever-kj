# Together Forever · Detalles en Bogotá

Catálogo web del emprendimiento **KM Together Forever – detalles que perduran** (WhatsApp 301 674 8224) y **POS del vendedor** en desarrollo, en un solo proyecto Next.js.

| Parte | Estado | Ruta |
|---|---|---|
| **Catálogo** | ✅ Listo para publicar | `/` y `/producto/[id]` |
| **POS del vendedor** | 🚧 En desarrollo (no enlazado desde el catálogo, no indexado) | `/pos` |
| **Hoja de marca** | Logo, ícono, fotos de perfil y colores (no indexada) | `/marca` |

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
- **Tailwind CSS 4** con los colores del logo en `src/app/globals.css`
- **Vitest** (pruebas de reglas) y **Playwright** (pruebas en navegador con capturas)
- **pnpm** como gestor de paquetes
- **GitHub Actions**: corre todo en cada push y guarda las evidencias
- Próximo: **Supabase** (base de datos, inicio de sesión, fotos) y publicación en **Netlify**

## Empezar

Requiere Node.js 24 y **pnpm** (la versión exacta está en `packageManager` de `package.json`; con `corepack enable` se usa sola).

```bash
pnpm install
```

```bash
pnpm dev
```

Abre http://localhost:3000 (catálogo) y http://localhost:3000/pos (POS, PIN de prueba `1234`; `/pos?demo=1` carga pedidos de ejemplo).

## Catálogo y POS: cómo crecen juntos

Los dos usan los mismos productos (`src/lib/catalogo.ts`) y las mismas reglas de pedidos (`src/lib/pedidos.ts`). Un interruptor decide qué ve el cliente:

| `NEXT_PUBLIC_PEDIDOS_EN_LINEA` | La ficha del producto muestra |
|---|---|
| sin definir o `false` (hoy) | Botón **Pedir por WhatsApp** con el detalle ya escrito |
| `true` | **Formulario de pedido** que llega al POS |

Los pedidos se guardan a través de `src/lib/usePedidos.ts`. Hoy usa el navegador (localStorage); para conectar Supabase solo se reemplaza ese archivo y las pantallas siguen igual.

## Hoja de ruta del POS

1. **Supabase**: productos, pedidos y clientes en la nube (reemplazar `usePedidos.ts`).
2. **Inicio de sesión del vendedor** con correo (Supabase Auth) en lugar del PIN.
3. **Registrar ventas desde el POS**: pedidos de WhatsApp o en persona, con anticipo y saldo.
4. **Productos editables desde el POS** (fotos, precios, mostrar u ocultar).
5. **App instalable** (PWA) con aviso de pedido nuevo.
6. Encender `NEXT_PUBLIC_PEDIDOS_EN_LINEA` y, después, pagos con Wompi o Mercado Pago.

## Pruebas

| Comando | Qué hace |
|---|---|
| `pnpm lint` y `pnpm tipos` | Revisión de código y de tipos |
| `pnpm test` | Pruebas de reglas: catálogo, validación, pedidos, ventas, CSV |
| `pnpm build` y luego `pnpm test:e2e` | Pruebas en navegador sobre la versión de producción; guarda capturas en `evidencias/` |
| `pnpm evidencias` | Todo lo anterior y guarda los resultados en `evidencias/` |

En local Playwright usa el Chrome instalado; en GitHub Actions instala Chromium. Las evidencias de cada push quedan en la pestaña **Actions** del repositorio (artefacto `evidencias`). Detalle en [`evidencias/README.md`](evidencias/README.md).

## Estructura

```
src/
  app/
    (tienda)/              catálogo público (encabezado y pie compartidos)
      page.tsx             portada + catálogo + cómo pedir
      producto/[id]/       ficha de cada producto (20 páginas estáticas)
    pos/                   POS del vendedor
    marca/                 hoja de marca (logo y colores)
    icon.png               ícono de la pestaña (emblema del logo)
  assets/marca/            logo original y emblema
    not-found.tsx          página 404
  components/              Logo, Catalogo, TarjetaProducto, FormularioPedido, pos/PanelPos
  lib/
    catalogo.ts            productos, precios, categorías, localidades  ← editar aquí
    pedidos.ts             reglas de pedidos y ventas (funciones puras)
    usePedidos.ts          dónde se guardan los pedidos (hoy: navegador)
    config.ts              interruptor de pedidos en línea
    demo.ts                pedidos de ejemplo
  proxy.ts                 404 real para productos que no existen
public/productos/          una foto por producto
public/marca/              logo en SVG (completo y emblema) y la imagen original como llegó
tests/unit/                Vitest
tests/e2e/                 Playwright
evidencias/                capturas y resultados de pruebas
```

## Pendientes conocidos

- Las fotos salen de capturas de Instagram (baja resolución y con íconos en la esquina). Reemplazar los archivos en `public/productos/` por fotos originales, con el mismo nombre.
- Los precios son de referencia.
- El PIN del POS no es seguridad real hasta conectar Supabase Auth.
- El boceto HTML anterior quedó guardado en git con la etiqueta `v0-boceto`.
