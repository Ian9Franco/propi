import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById, listLeads, listPropiedades } from "@/lib/db";
import LeadsClient from "@/components/LeadsClient";

interface PageProps {
  searchParams: Promise<{ propiedad?: string }>;
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const [{ propiedad: initialPropiedadFilter }, leads, propiedades, inmobiliaria] =
    await Promise.all([
      searchParams,
      listLeads(session.inmobiliariaId),
      listPropiedades(session.inmobiliariaId),
      getInmobiliariaById(session.inmobiliariaId),
    ]);

  return (
    <LeadsClient
      initialLeads={leads}
      propiedades={propiedades}
      inmobiliariaNombre={inmobiliaria?.nombre ?? session.inmobiliariaNombre}
      inmobiliariaSlug={inmobiliaria?.slug ?? session.inmobiliariaSlug}
      initialPropiedadFilter={initialPropiedadFilter ?? ""}
    />
  );
}
