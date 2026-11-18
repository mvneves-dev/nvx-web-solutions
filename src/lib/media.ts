import { supabase } from "@/integrations/supabase/client";

export const SITE_MEDIA_BUCKET = "site-media";
const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};
export const ACCEPTED_IMAGES = Object.keys(EXT).join(",");
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Uploads an image (admin only, enforced by storage policies) and returns its permanent site URL. */
export async function uploadSiteImage(file: File): Promise<string> {
  const ext = EXT[file.type];
  if (!ext) throw new Error("Envie uma imagem PNG, JPG, WEBP, GIF, AVIF ou ICO.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("A imagem deve ter no máximo 5 MB.");
  const name = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(SITE_MEDIA_BUCKET)
    .upload(name, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error("Falha no envio da imagem. Verifique se você está conectado como administrador.");
  return `/api/public/media/${name}`;
}

export function imageExtension(file: File): string | undefined {
  return EXT[file.type];
}
