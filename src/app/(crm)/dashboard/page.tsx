import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Building,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Plus,
  Users,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { getDashboardStats, getInmobiliariaById } from "@/lib/db";
import {
  buildWhatsAppUrl,
  CANAL_LEAD_LABELS,
  ESTADO_LEAD_COLORS,
  ESTADO_LEAD_LABELS,
  ESTADO_PROPIEDAD_COLORS,
  ESTADO_PROPIEDAD_LABELS,
  formatPrecio,
  OPERACION_LABELS,
} from "@/lib/format";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [stats, inmobiliaria] = await Promise.all([
    getDashboardStats(session.inmobiliariaId),
    getInmobiliariaById(session.inmobiliariaId),
  ]);

  const kpis = [
    {
      label: "Propiedades publicadas",
      value: stats.publicadas,
      hint: `de ${stats.totalPropiedades} cargadas`,
      icon: CheckCircle2,
      tone: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
    },
    {
      label: "Borradores / reservadas",
      value: stats.borradores + stats.reservadas,
      hint: `${stats.borradores} borrador · ${stats.reservadas} reservada`,
      icon: Building,
      tone: "text-amber-700 bg-amber-50 border-amber-200/70",
    },
    {
      label: "Leads activos",
      value: stats.leadsActivos,
      hint: `${stats.leadsVisitas} visita agendada`,
      icon: Users,
      tone: "text-slate-700 bg-slate-100 border-slate-200/70",
    },
    {
      label: "Leads nuevos",
      value: stats.leadsNuevos,
      hint: "pendientes de primer contacto",
      icon: MessageCircle,
      tone: "text-rose-700 bg-rose-50 border-rose-200/70",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Hola, {session.nombre.split(" ")[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Resumen operativo de {session.inmobiliariaNombre}
            {inmobiliaria ? ` · ${inmobiliaria.ciudad}` : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/sitio/${session.inmobiliariaSlug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Catálogo público
            <ExternalLink className="h-4 w-4 text-slate-400" />
          </Link>
          <Link
            href="/propiedades/nueva"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Nueva propiedad
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">{k.label}</p>
                <span
                  className={`h-8 w-8 rounded-lg border flex items-center justify-center ${k.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {k.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{k.hint}</p>
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">
              Propiedades recientes
            </h2>
            <Link
              href="/propiedades"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.propiedadesRecientes.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">
                Todavía no cargaste propiedades.
              </p>
            ) : (
              stats.propiedadesRecientes.map((prop) => {
                const portada =
                  prop.fotos.find((f) => f.portada)?.url ?? prop.fotos[0]?.url;
                return (
                  <Link
                    key={prop.id}
                    href={`/propiedades/${prop.id}`}
                    className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="h-14 w-20 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                      {portada ? (
                        <img
                          src={portada}
                          alt={prop.titulo}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-400">
                          <Building className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium text-slate-500">
                          {prop.codigo}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${ESTADO_PROPIEDAD_COLORS[prop.estado]}`}
                        >
                          {ESTADO_PROPIEDAD_LABELS[prop.estado]}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
                        {prop.titulo}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {OPERACION_LABELS[prop.operacion]} · {prop.barrio}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                      {formatPrecio(prop.precio, prop.moneda)}
                    </p>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">
              Leads recientes
            </h2>
            <Link
              href="/leads"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
            >
              Gestionar
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.leadsRecientes.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 text-center">
                Sin consultas registradas aún.
              </p>
            ) : (
              stats.leadsRecientes.map((lead) => {
                const waText = `Hola ${lead.nombre}, te escribimos de ${session.inmobiliariaNombre}${
                  lead.propiedadTitulo
                    ? ` por tu consulta sobre "${lead.propiedadTitulo}"`
                    : ""
                }.`;
                return (
                  <div
                    key={lead.id}
                    className="px-5 py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {lead.nombre}
                        </p>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${ESTADO_LEAD_COLORS[lead.estado]}`}
                        >
                          {ESTADO_LEAD_LABELS[lead.estado]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {lead.propiedadCodigo
                          ? `${lead.propiedadCodigo} · `
                          : ""}
                        {CANAL_LEAD_LABELS[lead.canal]}
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppUrl(lead.telefono, waText)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors shrink-0"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
