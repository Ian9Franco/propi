import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById, getPropiedadById } from "@/lib/db";
import PropiedadForm from "@/components/PropiedadForm";

interface Params {
  params: Promise<{ id: string }>;
}

export default async function EditarPropiedadPage({ params }: Params) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const [propiedad, inmobiliaria] = await Promise.all([
    getPropiedadById(session.inmobiliariaId, id),
    getInmobiliariaById(session.inmobiliariaId),
  ]);

  if (!propiedad) {
    notFound();
  }

  return (
    <PropiedadForm
      initial={propiedad}
      defaultCiudad={inmobiliaria?.ciudad ?? "Ituzaingó"}
      defaultProvincia={inmobiliaria?.provincia ?? "Buenos Aires"}
      inmobiliariaSlug={inmobiliaria?.slug ?? session.inmobiliariaSlug}
      inmobiliariaNombre={inmobiliaria?.nombre ?? session.inmobiliariaNombre}
    />
  );
}
