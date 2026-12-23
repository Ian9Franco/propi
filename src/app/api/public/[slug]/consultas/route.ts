import { NextResponse } from "next/server";
import { createLead, getInmobiliariaBySlug } from "@/lib/db";
import { consultaPublicaSchema } from "@/lib/validation";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

interface Params {
  params: Promise<{ slug: string }>;
}

export async function POST(req: Request, { params }: Params) {
  const { slug } = await params;
  const inmobiliaria = await getInmobiliariaBySlug(slug);
  if (!inmobiliaria) {
    return NextResponse.json(
      { error: "Inmobiliaria no encontrada" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  try {
    const body = await req.json();
    const parsed = consultaPublicaSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const lead = await createLead(
      inmobiliaria.id,
      {
        propiedadId: parsed.data.propiedadId ?? null,
        nombre: parsed.data.nombre,
        email: parsed.data.email ?? null,
        telefono: parsed.data.telefono,
        canal: "web",
        estado: "nuevo",
        mensajeInicial: parsed.data.mensaje,
        notas: "Consulta enviada desde el catálogo público web.",
      },
      "Sitio público"
    );

    return NextResponse.json(
      { ok: true, id: lead.id },
      { status: 201, headers: CORS_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo registrar la consulta";
    return NextResponse.json(
      { error: message },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
