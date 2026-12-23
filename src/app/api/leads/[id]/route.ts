import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteLead, getLeadById, updateLead } from "@/lib/db";
import { actualizarLeadSchema } from "@/lib/validation";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const { id } = await params;
  const lead = await getLeadById(session.inmobiliariaId, id);
  if (!lead) {
    return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 });
  }
  return NextResponse.json({ data: lead });
}

export async function PATCH(req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = actualizarLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }

    const updated = await updateLead(
      session.inmobiliariaId,
      id,
      parsed.data,
      session.nombre
    );
    if (!updated) {
      return NextResponse.json(
        { error: "Lead no encontrado" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo actualizar el lead";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const { id } = await params;
  const deleted = await deleteLead(session.inmobiliariaId, id);
  if (!deleted) {
    return NextResponse.json({ error: "Lead no encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
