import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById } from "@/lib/db";
import SupabaseWebClient from "@/components/SupabaseWebClient";

export default async function WebSupabasePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const inmobiliaria = await getInmobiliariaById(session.inmobiliariaId);
  if (!inmobiliaria) redirect("/login");

  const siteUrl =
    inmobiliaria.sitioUrl || `/sitio/${session.inmobiliariaSlug}`;

  return (
    <SupabaseWebClient
      siteUrl={siteUrl}
      agencyName={inmobiliaria.nombre}
    />
  );
}
