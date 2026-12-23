import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getAlmacenamientoImagenes } from "@/lib/storage";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No se recibió ningún archivo de imagen" },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "La imagen supera el máximo permitido (8 MB)" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const storage = getAlmacenamientoImagenes();

    const uploaded = await storage.subir({
      inmobiliariaId: session.inmobiliariaId,
      buffer,
      originalName: file.name,
      contentType: file.type,
    });

    return NextResponse.json({ data: uploaded }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo subir la imagen";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
