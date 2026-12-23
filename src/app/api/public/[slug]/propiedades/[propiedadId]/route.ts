import { NextResponse } from "next/server";
import { getInmobiliariaBySlug } from "@/lib/db";
import { obtenerFuentePropiedades } from "@/lib/fuentes";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

interface Params {
  params: Promise<{ slug: string; propiedadId: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const { slug, propiedadId } = await params;
  const inmobiliaria = await getInmobiliariaBySlug(slug);
  if (!inmobiliaria) {
    return NextResponse.json(
      { error: "Inmobiliaria no encontrada" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  try {
    const fuente = obtenerFuentePropiedades(inmobiliaria);
    const propiedad = await fuente.obtenerPublicada(inmobiliaria, propiedadId);
    if (!propiedad) {
      return NextResponse.json(
        { error: "Propiedad no encontrada o no publicada" },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      {
        inmobiliaria: {
          slug: inmobiliaria.slug,
          nombre: inmobiliaria.nombre,
          whatsapp: inmobiliaria.whatsapp,
          telefono: inmobiliaria.telefono,
          email: inmobiliaria.email,
        },
        fuente: fuente.origen,
        propiedad,
      },
      { headers: CORS_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al consultar la fuente";
    return NextResponse.json(
      { error: message },
      { status: 502, headers: CORS_HEADERS }
    );
  }
}
