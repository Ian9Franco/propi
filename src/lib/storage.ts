import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export interface ArchivoSubido {
  url: string;
  key: string;
  contentType: string;
  size: number;
}

export interface AlmacenamientoImagenes {
  readonly driver: "local" | "s3";
  subir(params: {
    inmobiliariaId: string;
    buffer: Buffer;
    originalName: string;
    contentType: string;
  }): Promise<ArchivoSubido>;
}

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

class AlmacenamientoLocal implements AlmacenamientoImagenes {
  readonly driver = "local" as const;

  async subir(params: {
    inmobiliariaId: string;
    buffer: Buffer;
    originalName: string;
    contentType: string;
  }): Promise<ArchivoSubido> {
    if (!ALLOWED_MIME.has(params.contentType)) {
      throw new Error("Formato de imagen no permitido. Usá JPG, PNG, WebP o AVIF.");
    }
    const ext =
      path.extname(params.originalName).toLowerCase() ||
      `.${params.contentType.split("/")[1]}`;
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(ext)
      ? ext
      : ".jpg";
    const key = `${params.inmobiliariaId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}${safeExt}`;
    const fullPath = path.join(process.cwd(), "public", "uploads", key);

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, params.buffer);

    return {
      url: `/uploads/${key}`,
      key,
      contentType: params.contentType,
      size: params.buffer.length,
    };
  }
}

export function getAlmacenamientoImagenes(): AlmacenamientoImagenes {
  // En producción con STORAGE_DRIVER=s3 se puede enchufar el adaptador R2 / S3 / Supabase Storage.
  return new AlmacenamientoLocal();
}
