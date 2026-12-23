import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getDatabaseMode, getInmobiliariaById } from "@/lib/db";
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

  const inmobiliaria = await getInmobiliariaById(session.inmobiliariaId);
  if (!inmobiliaria) {
    redirect("/login");
  }

  return (
    <CrmShell
      session={session}
      colorMarca={inmobiliaria.colorMarca}
      ciudad={inmobiliaria.ciudad}
      dbMode={getDatabaseMode()}
    >
      {children}
    </CrmShell>
  );
}
