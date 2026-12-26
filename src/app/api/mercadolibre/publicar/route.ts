import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getMercadoLibreIntegration,
  getPropiedadById,
  listPublicacionesPortales,
  upsertPublicacionPortal,
} from "@/lib/db";
import { publishPropertyToMercadoLibre } from "@/lib/mercadolibre";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await req.json()) as { propiedadId?: string };
  if (!body.propiedadId) {
    return NextResponse.json(
      { error: "Falta propiedadId" },
      { status: 400 }
    );
  }

  const [integration, propiedad, publicaciones] = await Promise.all([
    getMercadoLibreIntegration(session.inmobiliariaId),
    getPropiedadById(session.inmobiliariaId, body.propiedadId),
    listPublicacionesPortales(session.inmobiliariaId),
  ]);

  if (!integration) {
    return NextResponse.json(
      { error: "Primero conectá la cuenta de MercadoLibre de tu inmobiliaria." },
      { status: 400 }
    );
  }

  if (!propiedad) {
    return NextResponse.json(
      { error: "Propiedad no encontrada en tu inmobiliaria." },
      { status: 404 }
    );
  }

  const existing = publicaciones.find(
    (p) => p.propiedadId === propiedad.id && p.portal === "mercadolibre"
  );

  try {
    const result = await publishPropertyToMercadoLibre(
      integration,
      propiedad,
      existing?.externalId
    );

    const saved = await upsertPublicacionPortal({
      inmobiliariaId: session.inmobiliariaId,
      propiedadId: propiedad.id,
      portal: "mercadolibre",
      externalId: result.externalId,
      permalink: result.permalink,
      categoriaPortal: result.categoriaPortal,
      estado: "activa",
      ultimoSyncEn: new Date().toISOString(),
      ultimoError: null,
    });

    return NextResponse.json({
      ok: true,
      simulado: result.simulado,
      publicacion: saved,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al publicar en MercadoLibre";

    await upsertPublicacionPortal({
      inmobiliariaId: session.inmobiliariaId,
      propiedadId: propiedad.id,
      portal: "mercadolibre",
      externalId: existing?.externalId ?? "",
      permalink: existing?.permalink ?? "",
      categoriaPortal: existing?.categoriaPortal ?? "",
      estado: "error",
      ultimoSyncEn: new Date().toISOString(),
      ultimoError: message,
    });

    return NextResponse.json({ error: message }, { status: 502 });
  }
}
