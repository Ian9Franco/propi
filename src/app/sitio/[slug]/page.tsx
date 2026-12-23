import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  MapPin,
  Maximize2,
  MessageCircle,
  BedDouble,
} from "lucide-react";
import { getInmobiliariaBySlug } from "@/lib/db";
import { obtenerFuentePropiedades } from "@/lib/fuentes";
import {
  buildWhatsAppUrl,
  formatPrecio,
  OPERACION_LABELS,
  TIPO_INMUEBLE_LABELS,
} from "@/lib/format";
import PublicInquiryForm from "@/components/PublicInquiryForm";

interface Params {
  params: Promise<{ slug: string }>;
}

export default async function SitioPublicoPage({ params }: Params) {
  const { slug } = await params;
  const inmobiliaria = await getInmobiliariaBySlug(slug);
  if (!inmobiliaria) {
    notFound();
  }

  const fuente = obtenerFuentePropiedades(inmobiliaria);
  const propiedades = await fuente.listarPublicadas(inmobiliaria);

  return (
    <div className="min-h-screen bg-[#f6f7f5]">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: inmobiliaria.colorMarca }}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-900">
                {inmobiliaria.nombre}
              </h1>
              <p className="text-xs text-slate-500">
                {inmobiliaria.direccion ?? inmobiliaria.ciudad} ·{" "}
                {inmobiliaria.telefono}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={buildWhatsAppUrl(
                inmobiliaria.whatsapp,
                `Hola ${inmobiliaria.nombre}, vi su catálogo web y quería hacer una consulta.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Acceso CRM
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Catálogo público ({propiedades.length} publicadas)
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 mt-1">
              Propiedades en {inmobiliaria.ciudad}
            </h2>
          </div>
          <a
            href={`/api/public/${inmobiliaria.slug}/propiedades`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-slate-500 hover:text-slate-800 underline"
          >
            JSON API: /api/public/{inmobiliaria.slug}/propiedades
          </a>
        </div>

        {propiedades.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            No hay propiedades publicadas en este momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {propiedades.map((p) => {
              const portada =
                p.fotos.find((f) => f.portada)?.url ?? p.fotos[0]?.url;
              return (
                <article
                  key={p.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col shadow-xs"
                >
                  <div className="relative h-52 bg-slate-100">
                    {portada ? (
                      <img
                        src={portada}
                        alt={p.titulo}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <Building2 className="h-8 w-8" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-[11px] font-medium text-white">
                      {OPERACION_LABELS[p.operacion]}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">
                        {p.codigo} · {TIPO_INMUEBLE_LABELS[p.tipo]}
                      </p>
                      <p className="text-xl font-semibold text-slate-900 tabular-nums mt-0.5">
                        {formatPrecio(p.precio, p.moneda)}
                      </p>
                      <h3 className="text-sm font-medium text-slate-800 mt-1 line-clamp-2">
                        {p.titulo}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {p.ubicacion}, {p.barrio}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      {p.ambientes > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                          {p.ambientes} amb
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                        {p.superficieTotalM2} m²
                      </span>
                    </div>

                    <div className="mt-auto pt-2">
                      <a
                        href={buildWhatsAppUrl(
                          inmobiliaria.whatsapp,
                          `Hola ${inmobiliaria.nombre}, me interesa la propiedad ${p.codigo}: "${p.titulo}" (${formatPrecio(p.precio, p.moneda)}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Consultar por WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <PublicInquiryForm
          slug={inmobiliaria.slug}
          colorMarca={inmobiliaria.colorMarca}
          propiedades={propiedades.map((p) => ({
            id: p.id,
            codigo: p.codigo,
            titulo: p.titulo,
          }))}
        />
      </main>
    </div>
  );
}
