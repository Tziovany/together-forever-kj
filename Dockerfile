# syntax=docker/dockerfile:1
# Together Forever · imagen de producción (Next.js standalone, un solo servidor Node).
#
# Las variables NEXT_PUBLIC_* quedan escritas en el código al compilar, por eso se pasan como --build-arg.
# Ejemplo:
#   docker build -t together-forever \
#     --build-arg NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co \
#     --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx \
#     --build-arg NEXT_PUBLIC_SITIO_URL=https://togetherforever.com.co .
#   docker run -p 3000:3000 together-forever
# Sin las variables de Supabase la imagen funciona en modo demostración.

ARG NODE_VERSION=24

# ---- Base: Node + pnpm (la versión de "packageManager" en package.json) ----
FROM node:${NODE_VERSION}-alpine AS base
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# ---- Dependencias (se reutiliza mientras no cambie el lockfile) ----
FROM base AS dependencias
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---- Compilación ----
FROM base AS compilacion
COPY --from=dependencias /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SUPABASE_URL=""
ARG NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=""
ARG NEXT_PUBLIC_SITIO_URL="http://localhost:3000"
ARG NEXT_PUBLIC_PEDIDOS_EN_LINEA="false"
ENV NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL} \
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY} \
    NEXT_PUBLIC_SITIO_URL=${NEXT_PUBLIC_SITIO_URL} \
    NEXT_PUBLIC_PEDIDOS_EN_LINEA=${NEXT_PUBLIC_PEDIDOS_EN_LINEA} \
    NEXT_OUTPUT=standalone
RUN pnpm build

# ---- Ejecución: solo el servidor mínimo, sin código fuente ni dependencias de desarrollo ----
FROM node:${NODE_VERSION}-alpine AS ejecucion
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=compilacion --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=compilacion --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=compilacion --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# Salud: la portada debe responder
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
