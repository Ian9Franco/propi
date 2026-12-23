import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  deletePropiedad,
  getPropiedadById,
  updatePropiedad,
} from "@/lib/db";
import { actualizarPropiedadSchema } from "@/lib/validation";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const { id } = await params;
  const propiedad = await getPropiedadById(session.inmobiliariaId, id);
  if (!propiedad) {
    return NextResponse.json(
      { error: "Propiedad no encontrada" },
      { status: 404 }
    );
  }
  return NextResponse.json({ data: propiedad });
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = actualizarPropiedadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Datos inválidos",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const updated = await updatePropiedad(
      session.inmobiliariaId,
      id,
      parsed.data
    );
    if (!updated) {
      return NextResponse.json(
        { error: "Propiedad no encontrada" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: updated });
  } catch {
    return NextResponse.json(
      { error: "No se pudo actualizar la propiedad" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const { id } = await params;
  const deleted = await deletePropiedad(session.inmobiliariaId, id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Propiedad no encontrada" },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
