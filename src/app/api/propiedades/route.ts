import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createPropiedad, listPropiedades } from "@/lib/db";
import type { EstadoPropiedad, Moneda, TipoInmueble, TipoOperacion } from "@/lib/types";
import { crearPropiedadSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const rows = await listPropiedades(session.inmobiliariaId, {
    estado: (sp.get("estado") as EstadoPropiedad) || undefined,
    operacion: (sp.get("operacion") as TipoOperacion) || undefined,
    tipo: (sp.get("tipo") as TipoInmueble) || undefined,
    moneda: (sp.get("moneda") as Moneda) || undefined,
    barrio: sp.get("barrio") || undefined,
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
    const parsed = crearPropiedadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Datos de propiedad inválidos",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const created = await createPropiedad(
      session.inmobiliariaId,
      session.userId,
      parsed.data
    );
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear la propiedad" },
      { status: 500 }
    );
  }
}
