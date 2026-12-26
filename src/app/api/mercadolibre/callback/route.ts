import { NextRequest, NextResponse } from "next/server";
import { verifySignedState } from "@/lib/auth";
import { saveMercadoLibreIntegration } from "@/lib/db";
import {
  exchangeMercadoLibreCode,
  getMercadoLibreRedirectUri,
} from "@/lib/mercadolibre";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const code = req.nextUrl.searchParams.get("code");
  const stateParam = req.nextUrl.searchParams.get("state");

  const state = verifySignedState(stateParam);
  if (!code || !state?.inmobiliariaId || state.purpose !== "ml_oauth") {
    return NextResponse.redirect(`${origin}/integraciones?ml=error_state`);
  }

  try {
    const redirectUri = getMercadoLibreRedirectUri(origin);
    const tokens = await exchangeMercadoLibreCode(code, redirectUri);

    await saveMercadoLibreIntegration({
      inmobiliariaId: state.inmobiliariaId,
      mlUserId: tokens.userId,
      mlNickname: tokens.nickname,
      mlSiteId: "MLA",
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiraEn: new Date(Date.now() + tokens.expiresIn * 1000).toISOString(),
      modo: "oauth",
      activa: true,
      actualizadoEn: new Date().toISOString(),
    });

    return NextResponse.redirect(`${origin}/integraciones?ml=ok`);
  } catch {
    return NextResponse.redirect(`${origin}/integraciones?ml=error_token`);
  }
}
