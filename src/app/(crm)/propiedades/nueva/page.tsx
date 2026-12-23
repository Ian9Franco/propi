import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById } from "@/lib/db";
import PropiedadForm from "@/components/PropiedadForm";

export default async function NuevaPropiedadPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const inmobiliaria = await getInmobiliariaById(session.inmobiliariaId);
  return (
    <PropiedadForm
      defaultCiudad={inmobiliaria?.ciudad ?? "Ituzaingó"}
      defaultProvincia={inmobiliaria?.provincia ?? "Buenos Aires"}
    />
  );
}
