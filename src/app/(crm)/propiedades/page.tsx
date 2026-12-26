import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById, listLeads, listPropiedades } from "@/lib/db";
import PropiedadesClient from "@/components/PropiedadesClient";

export default async function PropiedadesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [propiedades, leads, inmobiliaria] = await Promise.all([
    listPropiedades(session.inmobiliariaId),
    listLeads(session.inmobiliariaId),
    getInmobiliariaById(session.inmobiliariaId),
  ]);

  const leadsPorPropiedad: Record<string, { total: number; nuevos: number }> =
    {};
  let consultasSinResponder = 0;

  for (const lead of leads) {
    if (lead.estado === "nuevo") consultasSinResponder += 1;
    if (lead.propiedadId) {
      const current = leadsPorPropiedad[lead.propiedadId] ?? {
        total: 0,
        nuevos: 0,
      };
      current.total += 1;
      if (lead.estado === "nuevo") current.nuevos += 1;
      leadsPorPropiedad[lead.propiedadId] = current;
    }
  }

  return (
    <PropiedadesClient
      initialPropiedades={propiedades}
      leadsPorPropiedad={leadsPorPropiedad}
      consultasSinResponder={consultasSinResponder}
      inmobiliariaSlug={inmobiliaria?.slug ?? session.inmobiliariaSlug}
      inmobiliariaNombre={inmobiliaria?.nombre ?? session.inmobiliariaNombre}
      firstName={session.nombre.split(" ")[0]}
    />
  );
}
