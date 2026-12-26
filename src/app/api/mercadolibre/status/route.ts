import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  deleteMercadoLibreIntegration,
  getMercadoLibreIntegration,
  listPublicacionesPortales,
} from "@/lib/db";
import { isMercadoLibreConfigured } from "@/lib/mercadolibre";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const [integration, publicaciones] = await Promise.all([
    getMercadoLibreIntegration(session.inmobiliariaId),
    listPublicacionesPortales(session.inmobiliariaId),
  ]);

  return NextResponse.json({
    oauthConfigured: isMercadoLibreConfigured(),
    connected: Boolean(integration),
    integration: integration
      ? {
          mlUserId: integration.mlUserId,
          mlNickname: integration.mlNickname,
          mlSiteId: integration.mlSiteId,
          modo: integration.modo,
          expiraEn: integration.expiraEn,
        }
      : null,
    publicaciones: publicaciones.filter((p) => p.portal === "mercadolibre"),
  });
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  await deleteMercadoLibreIntegration(session.inmobiliariaId);
  return NextResponse.json({ connected: false });
}
