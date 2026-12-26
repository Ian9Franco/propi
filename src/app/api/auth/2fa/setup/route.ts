import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { findUsuarioById, updateUsuarioMfa } from "@/lib/db";
import {
  buildOtpAuthUri,
  generateRecoveryCodes,
  generateTotpSecret,
  verifyTotpCode,
} from "@/lib/totp";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const user = await findUsuarioById(session.userId);
  if (!user || user.inmobiliariaId !== session.inmobiliariaId) {
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  }

  if (user.mfaHabilitado && user.mfaSecret) {
    return NextResponse.json({
      habilitado: true,
      recoveryCodesRestantes: user.mfaRecoveryCodes?.length ?? 0,
    });
  }

  const secret = generateTotpSecret();
  const otpauthUri = buildOtpAuthUri(
    user.email,
    secret,
    `Propi (${session.inmobiliariaNombre})`
  );

  return NextResponse.json({
    habilitado: false,
    secret,
    otpauthUri,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = (await req.json()) as { secret?: string; code?: string };
  const secret = (body.secret ?? "").trim();
  const code = (body.code ?? "").trim();

  if (!secret || !code) {
    return NextResponse.json(
      { error: "Ingresá el código de 6 dígitos generado por tu app." },
      { status: 400 }
    );
  }

  if (!verifyTotpCode(secret, code)) {
    return NextResponse.json(
      { error: "El código no coincide. Verificá la hora de tu dispositivo." },
      { status: 400 }
    );
  }

  const recoveryCodes = generateRecoveryCodes(6);
  const ok = await updateUsuarioMfa(session.userId, session.inmobiliariaId, {
    habilitado: true,
    secret,
    recoveryCodes,
  });

  if (!ok) {
    return NextResponse.json(
      { error: "No se pudo activar la autenticación en 2 pasos." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    habilitado: true,
    recoveryCodes,
  });
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  await updateUsuarioMfa(session.userId, session.inmobiliariaId, {
    habilitado: false,
    secret: null,
    recoveryCodes: [],
  });

  return NextResponse.json({ habilitado: false });
}
