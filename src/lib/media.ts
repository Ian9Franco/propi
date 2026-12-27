import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  );
}

export function getSupabaseClient(): SupabaseClient {
  if (!_client) {
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    );
  }
  return _client;
}

const bucket = () => getSupabaseClient().storage.from("media");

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
  return webp.type === "image/webp" ? webp : exportar("image/jpeg");
}

async function subir(path: string, blob: Blob) {
  const { error } = await bucket().upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000",
  });
  if (error) throw error;
}

export async function subirFoto(
  propiedadId: string,
  file: File,
  orden: number
) {
  const grande = await achicar(file, 1600);
  const mini = await achicar(file, 400);
  const ext = grande.type === "image/webp" ? "webp" : "jpg";
  const base = `${propiedadId}/${crypto.randomUUID()}`;
  const path = `${base}.${ext}`;
  const thumb_path = `${base}-mini.${ext}`;

  await subir(path, grande);
  await subir(thumb_path, mini);

  const { error } = await getSupabaseClient()
    .from("fotos")
    .insert({ propiedad_id: propiedadId, path, thumb_path, orden });
  if (error) throw error;
}

export async function subirVideo(propiedadId: string, file: File) {
  if (file.type !== "video/mp4") throw new Error("El video debe ser MP4");
  if (file.size > 50 * 1024 * 1024) throw new Error("Máximo 50 MB");

  const path = `${propiedadId}/${crypto.randomUUID()}.mp4`;
  await subir(path, file);

  const { error } = await getSupabaseClient()
    .from("propiedades")
    .update({ video_path: path })
    .eq("id", propiedadId);
  if (error) throw error;
}

export async function borrarFoto(f: {
  id: string;
  path: string;
  thumb_path: string;
}) {
  const { error } = await bucket().remove([f.path, f.thumb_path]);
  if (error) throw error;

  const res = await getSupabaseClient().from("fotos").delete().eq("id", f.id);
  if (res.error) throw res.error;
}

export async function borrarVideo(propiedadId: string, videoPath: string) {
  const { error } = await bucket().remove([videoPath]);
  if (error) throw error;

  const res = await getSupabaseClient()
    .from("propiedades")
    .update({ video_path: null })
    .eq("id", propiedadId);
  if (res.error) throw res.error;
}

export const urlMedia = (path: string) =>
  bucket().getPublicUrl(path).data.publicUrl;
