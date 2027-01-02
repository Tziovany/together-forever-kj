-- Together Forever · base de datos del catálogo y gestor de productos
-- Cómo usarlo: Supabase > SQL Editor > New query > pegar todo este archivo > Run.
-- Se puede volver a ejecutar sin perder datos (no borra ni duplica nada).

-- 1) Vendedores: solo los usuarios de esta lista pueden crear, editar o eliminar productos
create table if not exists public.vendedores (
  user_id uuid primary key references auth.users (id) on delete cascade,
  creado timestamptz not null default now()
);
alter table public.vendedores enable row level security;
drop policy if exists "cada vendedor se ve a sí mismo" on public.vendedores;
create policy "cada vendedor se ve a sí mismo" on public.vendedores
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.es_vendedor() returns boolean
  language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.vendedores where user_id = (select auth.uid()));
$$;

-- 2) Productos
create table if not exists public.productos (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nombre text not null check (char_length(nombre) between 3 and 120),
  categoria text not null check (categoria in ('cuadros', 'ramos', 'osos', 'cajas')),
  precio integer not null check (precio between 1000 and 10000000),
  descuento integer not null default 0 check (descuento between 0 and 90), -- porcentaje
  descuento_hasta date,                                                     -- vacío = sin fecha de fin
  descripcion text not null default '' check (char_length(descripcion) <= 500),
  ocasiones text[] not null default '{}',
  foto text not null,
  visible boolean not null default true,
  orden integer not null default 0,
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.productos enable row level security;

-- Fotos extra de la ficha del producto (la principal sigue en "foto"). Se agrega así para bases ya creadas.
alter table public.productos add column if not exists galeria text[] not null default '{}';

drop policy if exists "el público ve los productos visibles" on public.productos;
create policy "el público ve los productos visibles" on public.productos
  for select to anon, authenticated using (visible or (select public.es_vendedor()));

drop policy if exists "el vendedor crea productos" on public.productos;
create policy "el vendedor crea productos" on public.productos
  for insert to authenticated with check ((select public.es_vendedor()));

drop policy if exists "el vendedor edita productos" on public.productos;
create policy "el vendedor edita productos" on public.productos
  for update to authenticated using ((select public.es_vendedor())) with check ((select public.es_vendedor()));

drop policy if exists "el vendedor elimina productos" on public.productos;
create policy "el vendedor elimina productos" on public.productos
  for delete to authenticated using ((select public.es_vendedor()));

create or replace function public.marcar_actualizado() returns trigger
  language plpgsql set search_path = '' as $$
begin
  new.actualizado = now();
  return new;
end;
$$;
drop trigger if exists productos_actualizado on public.productos;
create trigger productos_actualizado before update on public.productos
  for each row execute function public.marcar_actualizado();

-- Permisos de acceso desde la web (los proyectos nuevos de Supabase no los dan solos).
-- Las reglas de arriba (RLS) siguen decidiendo qué filas ve o cambia cada quien.
grant select on public.productos to anon, authenticated;
grant insert, update, delete on public.productos to authenticated;
grant select on public.vendedores to authenticated;
grant execute on function public.es_vendedor() to anon, authenticated;

-- 3) Fotos de productos (Storage): cualquiera las ve, solo el vendedor las sube o borra
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "el vendedor sube fotos" on storage.objects;
create policy "el vendedor sube fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'productos' and (select public.es_vendedor()));

drop policy if exists "el vendedor cambia fotos" on storage.objects;
create policy "el vendedor cambia fotos" on storage.objects
  for update to authenticated using (bucket_id = 'productos' and (select public.es_vendedor()));

drop policy if exists "el vendedor borra fotos" on storage.objects;
create policy "el vendedor borra fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'productos' and (select public.es_vendedor()));

-- 4) Los 20 productos actuales del catálogo
insert into public.productos (id, nombre, categoria, precio, ocasiones, descripcion, foto, orden) values
  ('cuadro-novia', 'Cuadro LED “¿Quieres ser mi novia?”', 'cuadros', 95000, array['amor', 'pedida']::text[], 'Collage de fotos en blanco y negro con mensaje personalizado y luces cálidas.', '/productos/cuadro-novia.webp', 1),
  ('oso-rosas-caja', 'Oso de rosas en caja acrílica', 'osos', 120000, array['amor', 'cumpleaños']::text[], 'Oso de rosas eternas con moño y luces dentro de caja transparente.', '/productos/oso-rosas-caja.webp', 2),
  ('ramo-corazon-peluche', 'Ramo corazón con peluche', 'ramos', 140000, array['amor', 'pedida']::text[], 'Rosas en forma de corazón, peluche y banda con tu frase.', '/productos/ramo-corazon-peluche.webp', 3),
  ('ramo-azul-peluche', 'Ramo azul con peluche', 'ramos', 110000, array['cumpleaños', 'amistad']::text[], 'Rosas azules eternas con peluche y papel coreano.', '/productos/ramo-azul-peluche.webp', 4),
  ('cuadro-collage-nombres', 'Cuadro collage con nombres', 'cuadros', 90000, array['amor', 'aniversario']::text[], 'Foto principal recortada sobre collage, con nombres y frase.', '/productos/cuadro-collage-nombres.webp', 5),
  ('ramo-chocolates', 'Ramo de rosas y chocolates con luces', 'ramos', 115000, array['amor', 'cumpleaños']::text[], 'Rosas eternas, chocolates y luces LED.', '/productos/ramo-chocolates.webp', 6),
  ('cuadro-flores-foto', 'Cuadro de flores con foto', 'cuadros', 75000, array['mamá', 'familia']::text[], 'Flores de limpiapipas en caja de luz con tu foto favorita.', '/productos/cuadro-flores-foto.webp', 7),
  ('oso-lila-cuadro', 'Combo oso de rosas + cuadro', 'osos', 180000, array['aniversario', 'amor']::text[], 'Oso de rosas lila más cuadro collage con luz.', '/productos/oso-lila-cuadro.webp', 8),
  ('ramo-elefante', 'Ramo con peluche de elefante', 'ramos', 125000, array['cumpleaños', 'amistad']::text[], 'Peluche con corona sobre ramo de rosas de colores.', '/productos/ramo-elefante.webp', 9),
  ('cuadro-cumple', 'Cuadro “Feliz cumpleaños” 4 fotos', 'cuadros', 60000, array['cumpleaños', 'amistad']::text[], 'Marco con cuatro fotos y frase personalizada.', '/productos/cuadro-cumple.webp', 10),
  ('caja-oso-negro', 'Caja sorpresa con oso de rosas', 'cajas', 160000, array['cumpleaños', 'amor']::text[], 'Caja que se abre con fotos, luces, tarjeta y oso de rosas.', '/productos/caja-oso-negro.webp', 11),
  ('cuadro-led-aventura', 'Cuadro LED collage aventura', 'cuadros', 95000, array['amor', 'aniversario']::text[], 'Collage con sus viajes y momentos, con frase y luces.', '/productos/cuadro-led-aventura.webp', 12),
  ('cuadro-retrato', 'Cuadro retrato de recuerdo', 'cuadros', 55000, array['familia', 'mamá']::text[], 'Una foto especial impresa en alta calidad y enmarcada.', '/productos/cuadro-retrato.webp', 13),
  ('cuadro-corazon-qr', 'Cuadro corazón de rosas con QR', 'cuadros', 130000, array['amor', 'aniversario']::text[], 'Corazón de rosas, fotos alrededor y código QR con su canción.', '/productos/cuadro-corazon-qr.webp', 14),
  ('ramo-amarillo', 'Ramo de rosas amarillas', 'ramos', 85000, array['amistad', 'cumpleaños']::text[], 'Rosas amarillas eternas con mariposas doradas.', '/productos/ramo-amarillo.webp', 15),
  ('ramo-gato', 'Ramo con peluche de gato', 'ramos', 125000, array['cumpleaños', 'amor']::text[], 'Peluche de personaje, rosas lilas y tarjeta.', '/productos/ramo-gato.webp', 16),
  ('cuadro-boda', 'Cuadro collage de boda', 'cuadros', 95000, array['aniversario', 'boda']::text[], 'Su foto de boda sobre collage con frase y nombres.', '/productos/cuadro-boda.webp', 17),
  ('cuadro-corazon-universos', 'Cuadro corazón “Te amo en todos los universos”', 'cuadros', 120000, array['amor', 'mamá']::text[], 'Corazón de rosas con tres fotos y luces.', '/productos/cuadro-corazon-universos.webp', 18),
  ('cuadro-led-te-amo', 'Cuadro LED “Te amo”', 'cuadros', 95000, array['amor']::text[], 'Collage con luz blanca y letras en rojo.', '/productos/cuadro-led-te-amo.webp', 19),
  ('cuadro-led-pareja', 'Cuadro LED pareja con nombres', 'cuadros', 95000, array['amor', 'aniversario']::text[], 'Foto principal, collage, frase y nombres con corazón.', '/productos/cuadro-led-pareja.webp', 20)
on conflict (id) do nothing;

-- 5) Mensajes del público para el vendedor (formulario "Cuéntanos tu idea" de la página)
-- El público solo puede enviar; leer, marcar como leído y borrar es solo del vendedor.
create table if not exists public.mensajes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 3 and 80),
  telefono text not null check (telefono ~ '^3[0-9]{9}$'),
  producto_id text,
  producto text check (char_length(producto) <= 120),
  texto text not null check (char_length(texto) between 10 and 1000),
  leido boolean not null default false,
  creado timestamptz not null default now()
);
alter table public.mensajes enable row level security;

drop policy if exists "el público envía mensajes" on public.mensajes;
create policy "el público envía mensajes" on public.mensajes
  for insert to anon, authenticated with check (not leido);

drop policy if exists "el vendedor lee mensajes" on public.mensajes;
create policy "el vendedor lee mensajes" on public.mensajes
  for select to authenticated using ((select public.es_vendedor()));

drop policy if exists "el vendedor marca mensajes" on public.mensajes;
create policy "el vendedor marca mensajes" on public.mensajes
  for update to authenticated using ((select public.es_vendedor())) with check ((select public.es_vendedor()));

drop policy if exists "el vendedor borra mensajes" on public.mensajes;
create policy "el vendedor borra mensajes" on public.mensajes
  for delete to authenticated using ((select public.es_vendedor()));

-- El público solo llena estas columnas (no puede fijar id, fecha ni "leído")
grant insert (nombre, telefono, producto_id, producto, texto) on public.mensajes to anon, authenticated;
grant select, delete on public.mensajes to authenticated;
grant update (leido) on public.mensajes to authenticated;

-- Avisos en vivo al POS cuando llega un mensaje (Supabase Realtime)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'mensajes'
  ) then
    alter publication supabase_realtime add table public.mensajes;
  end if;
end $$;
