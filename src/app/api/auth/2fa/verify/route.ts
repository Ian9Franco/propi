import { NextResponse } from "next/server";
import {
  createSessionToken,
  setSessionCookie,
  verifyTwoFactorChallengeToken,
} from "@/lib/auth";
import {
  consumeUsuarioRecoveryCode,
  findUsuarioById,
  getInmobiliariaById,
} from "@/lib/db";
import { verifyTotpCode } from "@/lib/totp";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      challengeToken?: string;
      code?: string;
    };

    const challenge = verifyTwoFactorChallengeToken(body.challengeToken);
    if (!challenge) {
      return NextResponse.json(
        { error: "La verificación expiró. Volvé a ingresar tus datos." },
        { status: 401 }
      );
    }

    const code = (body.code ?? "").trim();
    if (!code) {
      return NextResponse.json(
        { error: "Ingresá el código de 6 dígitos o un código de respaldo." },
        { status: 400 }
      );
    }

    const user = await findUsuarioById(challenge.userId);
    if (
      !user ||
      user.inmobiliariaId !== challenge.inmobiliariaId ||
      !user.mfaHabilitado ||
      !user.mfaSecret
    ) {
      return NextResponse.json(
        { error: "Usuario no válido para verificación 2FA." },
        { status: 401 }
      );
    }

    const validTotp = verifyTotpCode(user.mfaSecret, code);
    let validRecovery = false;
    if (!validTotp) {
      validRecovery = await consumeUsuarioRecoveryCode(user.id, code);
    }

    if (!validTotp && !validRecovery) {
      return NextResponse.json(
        { error: "Código incorrecto. Revisá tu app autenticadora." },
        { status: 401 }
      );
    }

    const inmobiliaria = await getInmobiliariaById(user.inmobiliariaId);
    if (!inmobiliaria || !inmobiliaria.activa) {
      return NextResponse.json(
        { error: "La inmobiliaria asociada no está activa." },
        { status: 403 }
      );
    }

    const token = createSessionToken({
      userId: user.id,
      inmobiliariaId: inmobiliaria.id,
      inmobiliariaSlug: inmobiliaria.slug,
      inmobiliariaNombre: inmobiliaria.nombre,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      ok: true,
      usedRecoveryCode: validRecovery,
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo verificar el segundo factor." },
      { status: 500 }
    );
  }
}
