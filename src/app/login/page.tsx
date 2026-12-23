import { redirect } from "next/navigation";
import Link from "next/link";
import { Building2, ExternalLink } from "lucide-react";
import { getSession } from "@/lib/auth";
import { listInmobiliariasPublicas } from "@/lib/db";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }
  const agencies = await listInmobiliariasPublicas();

  return (
    <main className="min-h-screen flex flex-col lg:flex-row">
      <section className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white p-12 flex-col justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Propi</span>
        </div>

        <div className="max-w-lg space-y-5">
          <p className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            MVP Fase 1 · Multi-tenant Argentina
          </p>
          <h2 className="text-4xl font-semibold tracking-tight leading-tight">
            Un solo CRM inmobiliario, datos aislados para cada cliente.
          </h2>
          <p className="text-slate-300 text-base leading-relaxed">
            Administrá propiedades, galería de fotos, leads y seguimiento por
            WhatsApp desde una única plataforma. Exponé el catálogo publicado de
            cada inmobiliaria mediante la capa desacoplada{" "}
            <code className="text-emerald-300">FuentePropiedades</code>.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Catálogos públicos activos
          </p>
          <div className="flex flex-wrap gap-2">
            {agencies.map((a) => (
              <Link
                key={a.id}
                href={`/sitio/${a.slug}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 transition-colors"
              >
                {a.nombre} ({a.ciudad})
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <LoginForm />
      </section>
    </main>
  );
}
