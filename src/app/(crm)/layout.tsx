import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getDashboardStats, getInmobiliariaById } from "@/lib/db";
import CrmShell from "@/components/CrmShell";

export default async function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [inmobiliaria, stats] = await Promise.all([
    getInmobiliariaById(session.inmobiliariaId),
    getDashboardStats(session.inmobiliariaId),
  ]);

  if (!inmobiliaria) {
    redirect("/login");
  }

  return (
    <CrmShell
      session={session}
      colorMarca={inmobiliaria.colorMarca}
      ciudad={inmobiliaria.ciudad}
      sitioUrl={inmobiliaria.sitioUrl}
      consultasSinResponder={stats.leadsNuevos}
    >
      {children}
    </CrmShell>
  );
}
