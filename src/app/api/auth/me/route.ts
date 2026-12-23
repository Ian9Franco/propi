import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  const inmobiliaria = await getInmobiliariaById(session.inmobiliariaId);
  return NextResponse.json({ session, inmobiliaria });
}
