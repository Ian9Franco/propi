import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { listPropiedades } from "@/lib/db";
import PropiedadesClient from "@/components/PropiedadesClient";

export default async function PropiedadesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const propiedades = await listPropiedades(session.inmobiliariaId);
  return <PropiedadesClient initialPropiedades={propiedades} />;
}
