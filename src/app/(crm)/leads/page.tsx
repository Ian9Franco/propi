import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { listLeads, listPropiedades } from "@/lib/db";
import LeadsClient from "@/components/LeadsClient";

export default async function LeadsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [leads, propiedades] = await Promise.all([
    listLeads(session.inmobiliariaId),
    listPropiedades(session.inmobiliariaId),
  ]);

  return (
    <LeadsClient
      initialLeads={leads}
      propiedades={propiedades.map((p) => ({
        id: p.id,
        codigo: p.codigo,
        titulo: p.titulo,
        operacion: p.operacion,
        precio: p.precio,
        moneda: p.moneda,
      }))}
      inmobiliariaNombre={session.inmobiliariaNombre}
    />
  );
}
