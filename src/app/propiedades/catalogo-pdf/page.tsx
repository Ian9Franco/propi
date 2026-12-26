import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Building2, MapPin } from "lucide-react";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById, listPropiedades } from "@/lib/db";
import {
  formatPrecio,
  OPERACION_LABELS,
  TIPO_INMUEBLE_LABELS,
} from "@/lib/format";
import PrintPdfButton from "@/components/PrintPdfButton";

export default async function CatalogoPdfPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [inmobiliaria, propiedades] = await Promise.all([
    getInmobiliariaById(session.inmobiliariaId),
    listPropiedades(session.inmobiliariaId, { estado: "publicada" }),
  ]);

  if (!inmobiliaria) redirect("/propiedades");

  return (
    <div className="min-h-screen bg-[#f6f1e2] text-[#2A0B15] py-8 px-4 print:bg-white print:p-0">
      <div className="max-w-5xl mx-auto mb-5 flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/integraciones"
          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-4 py-2 text-xs font-medium text-[#2A0B15] hover:bg-stone-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver
        </Link>
        <PrintPdfButton label="Exportar catálogo a PDF" />
      </div>

      <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-[#D9A7A8]/40 shadow-sm overflow-hidden print:shadow-none print:border-0 print:rounded-none">
        <header className="bg-[#4A1426] text-[#EFE8D2] px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-[#EFE8D2] text-[#4A1426] flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">
                {inmobiliaria.nombre}
              </h1>
              <p className="text-xs text-[#D9A7A8]">
                Catálogo de propiedades disponibles · {inmobiliaria.ciudad}
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold">{inmobiliaria.telefono}</p>
            <p className="text-[#D9A7A8]">{inmobiliaria.email}</p>
          </div>
        </header>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {propiedades.map((p) => {
              const portada =
                p.fotos.find((f) => f.portada)?.url ?? p.fotos[0]?.url;
              return (
                <article
                  key={p.id}
                  className="rounded-2xl border border-[#EFE8D2] overflow-hidden flex flex-col break-inside-avoid"
                >
                  {portada && (
                    <div className="aspect-[16/10] bg-[#F6F1E2]">
                      <img
                        src={portada}
                        alt={p.titulo}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-[#6B1F42]">
                      <span>
                        {OPERACION_LABELS[p.operacion]} ·{" "}
                        {TIPO_INMUEBLE_LABELS[p.tipo]}
                      </span>
                      <span>{p.codigo}</span>
                    </div>
                    <p className="text-lg font-bold text-[#4A1426] tabular-nums">
                      {formatPrecio(p.precio, p.moneda)}
                    </p>
                    <h2 className="text-sm font-semibold text-[#2A0B15]">
                      {p.titulo}
                    </h2>
                    <p className="text-xs text-[#75545E] inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {p.barrio} · {p.ubicacion}
                    </p>
                    <p className="text-xs text-[#75545E] pt-1">
                      {p.ambientes > 0 ? `${p.ambientes} amb · ` : ""}
                      {p.dormitorios > 0 ? `${p.dormitorios} dorm · ` : ""}
                      {p.superficieTotalM2} m² totales
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <footer className="pt-4 border-t border-[#EFE8D2] flex items-center justify-between text-[11px] text-[#75545E]">
            <span>
              {propiedades.length} propiedades publicadas ·{" "}
              {new Intl.DateTimeFormat("es-AR").format(new Date())}
            </span>
            <span>Propi by Palo Alto · Familia Companion by Ian</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
