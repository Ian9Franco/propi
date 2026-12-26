import { NextResponse } from "next/server";
import {
  createSessionToken,
  createTwoFactorChallengeToken,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { findUsuarioByEmail, getInmobiliariaById } from "@/lib/db";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }

    const user = await findUsuarioByEmail(parsed.data.email);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email o contraseña incorrectos" },
        { status: 401 }
      );
    }

    const inmobiliaria = await getInmobiliariaById(user.inmobiliariaId);
    if (!inmobiliaria || !inmobiliaria.activa) {
      return NextResponse.json(
        { error: "La inmobiliaria asociada no está activa" },
        { status: 403 }
      );
    }

    // Segundo factor (2FA / TOTP) si está habilitado en el usuario
    if (user.mfaHabilitado && user.mfaSecret) {
      const challengeToken = createTwoFactorChallengeToken(
        user.id,
        inmobiliaria.id
      );
      return NextResponse.json({
        requires2fa: true,
        challengeToken,
        email: user.email,
      });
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
      requires2fa: false,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        inmobiliariaId: inmobiliaria.id,
        inmobiliariaSlug: inmobiliaria.slug,
        inmobiliariaNombre: inmobiliaria.nombre,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo procesar el inicio de sesión" },
      { status: 500 }
    );
  }
}
