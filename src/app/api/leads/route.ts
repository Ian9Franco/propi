import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createLead, listLeads } from "@/lib/db";
import type { CanalLead, EstadoLead } from "@/lib/types";
import { crearLeadSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const rows = await listLeads(session.inmobiliariaId, {
    estado: (sp.get("estado") as EstadoLead) || undefined,
    canal: (sp.get("canal") as CanalLead) || undefined,
    propiedadId: sp.get("propiedadId") || undefined,
    q: sp.get("q") || undefined,
  });

  return NextResponse.json({ data: rows });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = crearLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Datos inválidos",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const created = await createLead(
      session.inmobiliariaId,
      {
        ...parsed.data,
        asignadoA: session.userId,
      },
      session.nombre
    );
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo crear el lead";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
