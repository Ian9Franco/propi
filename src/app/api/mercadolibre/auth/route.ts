import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveMercadoLibreIntegration } from "@/lib/db";
import {
  buildMercadoLibreAuthUrl,
  isMercadoLibreConfigured,
} from "@/lib/mercadolibre";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const origin = req.nextUrl.origin;

  // Si hay credenciales reales de MercadoLibre, redirige al OAuth oficial
  if (isMercadoLibreConfigured()) {
    const authUrl = buildMercadoLibreAuthUrl(session.inmobiliariaId, origin);
    return NextResponse.redirect(authUrl);
  }

  // Modo simulación para probar el flujo completo sin credenciales cargadas todavía
  if (req.nextUrl.searchParams.get("simulate") === "1") {
    const slugClean = session.inmobiliariaSlug.replace(/-/g, "_").toUpperCase();
    await saveMercadoLibreIntegration({
      inmobiliariaId: session.inmobiliariaId,
      mlUserId: `DEMO-${session.inmobiliariaId.slice(0, 8)}`,
      mlNickname: `${slugClean}_INMO`,
      mlSiteId: "MLA",
      accessToken: "demo-access-token",
      refreshToken: "demo-refresh-token",
      expiraEn: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      modo: "simulacion",
      activa: true,
      actualizadoEn: new Date().toISOString(),
    });
    return NextResponse.redirect(`${origin}/integraciones?ml=demo`);
  }

  return NextResponse.json(
    {
      error:
        "Faltan ML_CLIENT_ID y ML_CLIENT_SECRET en .env. Podés conectar en modo prueba con ?simulate=1.",
    },
    { status: 400 }
  );
}
