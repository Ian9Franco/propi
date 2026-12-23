import { NextRequest, NextResponse } from "next/server";
import { getInmobiliariaBySlug } from "@/lib/db";
import { obtenerFuentePropiedades } from "@/lib/fuentes";
import { filtroPublicoSchema } from "@/lib/validation";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

interface Params {
  params: Promise<{ slug: string }>;
}

/**
 * Endpoint público de lectura por inmobiliaria.
 * Consume la interfaz desacoplada FuentePropiedades y expone únicamente
 * propiedades con estado = "publicada".
 */
export async function GET(req: NextRequest, { params }: Params) {
  const { slug } = await params;
  const inmobiliaria = await getInmobiliariaBySlug(slug);
  if (!inmobiliaria) {
    return NextResponse.json(
      { error: "Inmobiliaria no encontrada" },
      { status: 404, headers: CORS_HEADERS }
    );
  }

  const sp = req.nextUrl.searchParams;
  const rawFilters: Record<string, string> = {};
  for (const key of [
    "operacion",
    "tipo",
    "barrio",
    "moneda",
    "precioMin",
    "precioMax",
    "ambientesMin",
    "q",
  ]) {
    const v = sp.get(key);
    if (v) rawFilters[key] = v;
  }

  const parsed = filtroPublicoSchema.safeParse(rawFilters);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parámetros de filtro inválidos" },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    const fuente = obtenerFuentePropiedades(inmobiliaria);
    const propiedades = await fuente.listarPublicadas(inmobiliaria, parsed.data);

    return NextResponse.json(
      {
        inmobiliaria: {
          slug: inmobiliaria.slug,
          nombre: inmobiliaria.nombre,
          ciudad: inmobiliaria.ciudad,
          provincia: inmobiliaria.provincia,
          telefono: inmobiliaria.telefono,
          whatsapp: inmobiliaria.whatsapp,
          email: inmobiliaria.email,
          colorMarca: inmobiliaria.colorMarca,
        },
        fuente: fuente.origen,
        total: propiedades.length,
        propiedades: propiedades.map((p) => ({
          id: p.id,
          codigo: p.codigo,
          titulo: p.titulo,
          descripcion: p.descripcion,
          operacion: p.operacion,
          tipo: p.tipo,
          precio: p.precio,
          moneda: p.moneda,
          expensasArs: p.expensasArs,
          ubicacion: p.ubicacion,
          barrio: p.barrio,
          ciudad: p.ciudad,
          provincia: p.provincia,
          ambientes: p.ambientes,
          dormitorios: p.dormitorios,
          banos: p.banos,
          cocheras: p.cocheras,
          superficieTotalM2: p.superficieTotalM2,
          superficieCubiertaM2: p.superficieCubiertaM2,
          amenities: p.amenities,
          fotos: p.fotos,
          destacada: p.destacada,
          actualizadoEn: p.actualizadoEn,
        })),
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
