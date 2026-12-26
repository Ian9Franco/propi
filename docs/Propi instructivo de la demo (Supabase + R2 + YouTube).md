# Propi: instructivo de la demo (todo en Supabase)

Diciembre 2026 · Supuesto: front en Next.js (App Router) con `@supabase/supabase-js`

## Arquitectura

| Parte | Demo (gratis) | Cuando el cliente pague |
| --- | --- | --- |
| Sitio | Vercel Hobby | Vercel Pro y dominio propio |
| Datos y login | Supabase Free | Supabase Pro, mismo proyecto |
| Fotos | Supabase Storage (1 GB en total) | Supabase Pro (100 GB) |
| Videos | MP4 en Supabase Storage | Igual, o Bunny Stream si crecen mucho |

Vercel Hobby es solo para uso no comercial: pasá a Pro antes de que una inmobiliaria lo use de verdad.

## 1. Supabase: tablas y permisos

Creá el proyecto y ejecutá esto en el SQL Editor. Si ya tenés tablas del CRM, adaptá los nombres en vez de duplicarlas.

```sql
create table inmobiliarias (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id),
  nombre text not null
);

create table propiedades (
  id uuid primary key default gen_random_uuid(),
  inmobiliaria_id uuid not null references inmobiliarias(id) on delete cascade,
  titulo text not null,
  descripcion text,
  operacion text not null check (operacion in ('venta','alquiler')),
  precio numeric,
  moneda text default 'USD',
  ciudad text,
  video_path text check (video_path like id::text || '/%'),
  publicada boolean not null default false,
  creada timestamptz not null default now()
);

create table fotos (
  id uuid primary key default gen_random_uuid(),
  propiedad_id uuid not null references propiedades(id) on delete cascade,
  path text not null,
  thumb_path text not null,
  orden int not null default 0
);

grant select on inmobiliarias, propiedades, fotos to anon, authenticated;
grant insert, update, delete on propiedades, fotos to authenticated;

alter table inmobiliarias enable row level security;
alter table propiedades enable row level security;
alter table fotos enable row level security;

create policy ver_inmo on inmobiliarias for select using (true);

create policy ver_prop on propiedades for select using (
  publicada or inmobiliaria_id in
    (select id from inmobiliarias where owner_id = auth.uid()));

create policy editar_prop on propiedades for all to authenticated
  using (inmobiliaria_id in
    (select id from inmobiliarias where owner_id = auth.uid()))
  with check (inmobiliaria_id in
    (select id from inmobiliarias where owner_id = auth.uid()));

create policy ver_fotos on fotos for select using (
  propiedad_id in (select id from propiedades));

create policy editar_fotos on fotos for all to authenticated
  using (propiedad_id in (
    select p.id from propiedades p
    join inmobiliarias i on i.id = p.inmobiliaria_id
    where i.owner_id = auth.uid()))
  with check (
    path like propiedad_id::text || '/%'
    and thumb_path like propiedad_id::text || '/%'
    and propiedad_id in (
      select p.id from propiedades p
      join inmobiliarias i on i.id = p.inmobiliaria_id
      where i.owner_id = auth.uid()));
```

Para la demo, creá el usuario en Authentication → Users y después su inmobiliaria:

```sql
insert into inmobiliarias (owner_id, nombre)
values ('UUID_DEL_USUARIO', 'Inmobiliaria Demo');
```

## 2. Supabase Storage: fotos y videos

Ejecutá esto en el SQL Editor. Crea un bucket público y deja que cada inmobiliaria suba y borre solo en las carpetas de sus propiedades. No hace falta ninguna Edge Function.

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
  array['image/webp','image/jpeg','video/mp4']);

create policy media_propia on storage.objects
for all to authenticated
using (
  bucket_id = 'media' and (storage.foldername(name))[1] in (
    select p.id::text from public.propiedades p
    join public.inmobiliarias i on i.id = p.inmobiliaria_id
    where i.owner_id = auth.uid()))
with check (
  bucket_id = 'media' and (storage.foldername(name))[1] in (
    select p.id::text from public.propiedades p
    join public.inmobiliarias i on i.id = p.inmobiliaria_id
    where i.owner_id = auth.uid()));
```

Si ya habías ejecutado la versión anterior de las tablas, corré también:

```sql
alter table propiedades rename column youtube_url to video_path;
update propiedades set video_path = null;
alter table propiedades add check (video_path like id::text || '/%');
```

Al ser público, cualquiera que tenga el link puede ver el archivo, aunque la propiedad siga en borrador.

## 3. Front: comprimir y subir

Variables en `.env.local` y en Vercel:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

La clave secreta (`sb_secret_...`) nunca va en el front. Creá `lib/media.ts`:

```ts
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
const bucket = () => supabase.storage.from("media");

async function achicar(file: File, max: number): Promise<Blob> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const escala = Math.min(1, max / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const exportar = (tipo: string) =>
    new Promise<Blob>((ok) => canvas.toBlob((b) => ok(b!), tipo, 0.82));
  const webp = await exportar("image/webp");
  // Algunos navegadores no generan WebP: se usa JPEG
  return webp.type === "image/webp" ? webp : exportar("image/jpeg");
}

async function subir(path: string, blob: Blob) {
  const { error } = await bucket().upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000",
  });
  if (error) throw error;
}

export async function subirFoto(propiedadId: string, file: File, orden: number) {
  const grande = await achicar(file, 1600);
  const mini = await achicar(file, 400);
  const ext = grande.type === "image/webp" ? "webp" : "jpg";
  const base = `${propiedadId}/${crypto.randomUUID()}`;
  const path = `${base}.${ext}`;
  const thumb_path = `${base}-mini.${ext}`;

  await subir(path, grande);
  await subir(thumb_path, mini);
  const { error } = await supabase.from("fotos")
    .insert({ propiedad_id: propiedadId, path, thumb_path, orden });
  if (error) throw error;
}

export async function subirVideo(propiedadId: string, file: File) {
  if (file.type !== "video/mp4") throw new Error("El video debe ser MP4");
  if (file.size > 50 * 1024 * 1024) throw new Error("Máximo 50 MB");
  const path = `${propiedadId}/${crypto.randomUUID()}.mp4`;
  await subir(path, file);
  const { error } = await supabase.from("propiedades")
    .update({ video_path: path }).eq("id", propiedadId);
  if (error) throw error;
}

export async function borrarFoto(f: { id: string; path: string; thumb_path: string }) {
  const { error } = await bucket().remove([f.path, f.thumb_path]);
  if (error) throw error;
  const res = await supabase.from("fotos").delete().eq("id", f.id);
  if (res.error) throw res.error;
}

export const urlMedia = (path: string) =>
  bucket().getPublicUrl(path).data.publicUrl;
```

## 4. Pantallas

1. **Login:** `supabase.auth.signInWithPassword({ email, password })`.
2. **Nueva propiedad:** guardá los datos con `publicada: false`, subí fotos con `subirFoto` y el video con `subirVideo`, mostrando el avance.
3. **Publicar:** `update({ publicada: true })` sobre la propiedad.
4. **Sitio público:** consultá `select('*, fotos(*)').eq('publicada', true)`. Agregá `export const dynamic = 'force-dynamic'` para ver los cambios sin redesplegar.
5. **Video:** `<video src={urlMedia(video_path)} poster={urlMedia(fotos[0].path)} controls playsInline preload="none" />`, solo si hay video.

Al eliminar una propiedad, borrá primero sus fotos y su video del bucket; si no, quedan ocupando espacio.

## 5. Videos: cómo prepararlos

Para la demo, comprimilos antes de subir: MP4 H.264, 720p, hasta 1 minuto (unos 20 MB) y con la opción “Web Optimized” de HandBrake. Los 5 GB de transferencia sin caché alcanzan para unas 250 reproducciones completas al mes, compartidos con el resto.

## 6. Prueba antes de mostrar la demo

- [ ] Subir fotos verticales y horizontales desde un celular
- [ ] Reproducir el video en Android y iPhone
- [ ] Publicar y verlo en una ventana de incógnito
- [ ] Comprobar que un segundo usuario no pueda editar ni subir a propiedades ajenas
- [ ] Borrar una foto y verificar que desaparezca del bucket
- [ ] Entrar a Supabase el día anterior para confirmar que el proyecto no esté pausado

## 7. Cuando el cliente pague

1. Vercel Pro y dominio.
2. Supabase Pro para evitar pausas, tener backups y más espacio. No hay que migrar nada.
3. Limitar en el servidor la cantidad de fotos y videos por propiedad.
4. Si los videos consumen mucha transferencia, evaluar Bunny Stream.
