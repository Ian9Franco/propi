import type { Inmobiliaria, Usuario } from "../types";
import { mutateDb, readDb } from "./store";

export async function getInmobiliariaById(
  id: string
): Promise<Inmobiliaria | null> {
  const db = await readDb();
  return db.inmobiliarias.find((i) => i.id === id) ?? null;
}

export async function getInmobiliariaBySlug(
  slug: string
): Promise<Inmobiliaria | null> {
  const db = await readDb();
  return db.inmobiliarias.find((i) => i.slug === slug && i.activa) ?? null;
}

export async function listInmobiliariasPublicas(): Promise<
  Pick<
    Inmobiliaria,
    "id" | "slug" | "nombre" | "ciudad" | "provincia" | "colorMarca"
  >[]
> {
  const db = await readDb();
  return db.inmobiliarias
    .filter((i) => i.activa)
    .map(({ id, slug, nombre, ciudad, provincia, colorMarca }) => ({
      id,
      slug,
      nombre,
      ciudad,
      provincia,
      colorMarca,
    }));
}

export async function findUsuarioByEmail(
  email: string
): Promise<Usuario | null> {
  const normalized = email.trim().toLowerCase();
  const db = await readDb();
  return (
    db.usuarios.find((u) => u.email.toLowerCase() === normalized && u.activo) ??
    null
  );
}

export async function findUsuarioById(userId: string): Promise<Usuario | null> {
  const db = await readDb();
  return db.usuarios.find((u) => u.id === userId && u.activo) ?? null;
}

export async function listUsuariosByInmobiliaria(
  inmobiliariaId: string
): Promise<Omit<Usuario, "passwordHash">[]> {
  const db = await readDb();
  return db.usuarios
    .filter((u) => u.inmobiliariaId === inmobiliariaId)
    .map(({ passwordHash: _ignored, ...rest }) => rest);
}

/**
 * Activa o desactiva el segundo factor (TOTP) verificando pertenencia al tenant.
 */
export async function updateUsuarioMfa(
  userId: string,
  inmobiliariaId: string,
  input: {
    habilitado: boolean;
    secret: string | null;
    recoveryCodes: string[];
  }
): Promise<boolean> {
  return mutateDb((db) => {
    const idx = db.usuarios.findIndex(
      (u) => u.id === userId && u.inmobiliariaId === inmobiliariaId
    );
    if (idx === -1) return false;
    db.usuarios[idx] = {
      ...db.usuarios[idx],
      mfaHabilitado: input.habilitado,
      mfaSecret: input.secret,
      mfaRecoveryCodes: input.recoveryCodes,
    };
    return true;
  });
}

/**
 * Consume un código de respaldo 2FA (un solo uso).
 */
export async function consumeUsuarioRecoveryCode(
  userId: string,
  code: string
): Promise<boolean> {
  const clean = code.trim().toUpperCase();
  return mutateDb((db) => {
    const idx = db.usuarios.findIndex((u) => u.id === userId);
    if (idx === -1) return false;
    const codes = db.usuarios[idx].mfaRecoveryCodes ?? [];
    const foundIdx = codes.indexOf(clean);
    if (foundIdx === -1) return false;
    const next = [...codes];
    next.splice(foundIdx, 1);
    db.usuarios[idx] = {
      ...db.usuarios[idx],
      mfaRecoveryCodes: next,
    };
    return true;
  });
}
