import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Car,
  Check,
  MapPin,
  Maximize2,
  Phone,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById, getPropiedadById } from "@/lib/db";
import {
  ESTADO_PROPIEDAD_LABELS,
  formatPrecio,
  OPERACION_LABELS,
  TIPO_INMUEBLE_LABELS,
} from "@/lib/format";
import PrintPdfButton from "@/components/PrintPdfButton";

interface Params {
  params: Promise<{ id: string }>;
}

export default async function FichaPdfPage({ params }: Params) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const [prop, inmobiliaria] = await Promise.all([
    getPropiedadById(session.inmobiliariaId, id),
    getInmobiliariaById(session.inmobiliariaId),
  ]);

  if (!prop || !inmobiliaria) notFound();

  const portada = prop.fotos.find((f) => f.portada) ?? prop.fotos[0];
  const extras = prop.fotos.filter((f) => f.id !== portada?.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f6f1e2] text-[#2A0B15] py-8 px-4 print:bg-white print:p-0">
      {/* Action bar (hidden when printing to PDF) */}
      <div className="max-w-4xl mx-auto mb-5 flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/propiedades/${prop.id}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-4 py-2 text-xs font-medium text-[#2A0B15] hover:bg-stone-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a la propiedad
        </Link>
        <PrintPdfButton label="Guardar ficha en PDF" />
      </div>

      {/* A4 Printable Sheet */}
      <article className="max-w-4xl mx-auto bg-white rounded-3xl border border-[#D9A7A8]/40 shadow-sm overflow-hidden print:shadow-none print:border-0 print:rounded-none">
        {/* Agency header */}
        <header className="bg-[#4A1426] text-[#EFE8D2] px-8 py-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-[#EFE8D2] text-[#4A1426] flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight">
                {inmobiliaria.nombre}
              </p>
              <p className="text-xs text-[#D9A7A8]">
                {inmobiliaria.direccion ?? inmobiliaria.ciudad} ·{" "}
                {inmobiliaria.provincia}
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            <p className="font-semibold text-[#EFE8D2] inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#D9A7A8]" />
              {inmobiliaria.telefono}
            </p>
            <p className="text-[#D9A7A8] mt-0.5">{inmobiliaria.email}</p>
          </div>
        </header>

        <div className="p-8 space-y-6">
          {/* Title & Price */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#EFE8D2] pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B1F42]">
                <span>{OPERACION_LABELS[prop.operacion]}</span>
                <span>·</span>
                <span>{TIPO_INMUEBLE_LABELS[prop.tipo]}</span>
                <span>·</span>
                <span>{prop.codigo}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A0B15]">
                {prop.titulo}
              </h1>
              <p className="text-sm text-[#75545E] inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#6B1F42]" />
                {prop.ubicacion}, {prop.barrio} — {prop.ciudad}
              </p>
            </div>

            <div className="sm:text-right shrink-0">
              <p className="text-3xl font-bold text-[#4A1426] tabular-nums">
                {formatPrecio(prop.precio, prop.moneda)}
              </p>
              {prop.expensasArs ? (
                <p className="text-xs text-[#75545E] mt-0.5 tabular-nums">
                  + $ {new Intl.NumberFormat("es-AR").format(prop.expensasArs)}{" "}
                  expensas
                </p>
              ) : null}
              <p className="text-[11px] font-medium text-[#75545E] mt-1">
                Estado: {ESTADO_PROPIEDAD_LABELS[prop.estado]}
              </p>
            </div>
          </div>

          {/* Photos */}
          {portada && (
            <div className="space-y-3">
              <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#F6F1E2]">
                <img
                  src={portada.url}
                  alt={prop.titulo}
                  className="w-full h-full object-cover"
                />
              </div>
              {extras.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {extras.map((f) => (
                    <div
                      key={f.id}
                      className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F6F1E2]"
                    >
                      <img
                        src={f.url}
                        alt={f.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Key Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-2xl bg-[#F6F1E2] p-4 text-center">
            <div>
              <p className="text-[11px] text-[#75545E]">Ambientes</p>
              <p className="text-base font-bold text-[#2A0B15] mt-0.5 inline-flex items-center gap-1">
                <BedDouble className="h-4 w-4 text-[#6B1F42]" />
                {prop.ambientes}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#75545E]">Dormitorios</p>
              <p className="text-base font-bold text-[#2A0B15] mt-0.5">
                {prop.dormitorios}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#75545E]">Baños</p>
              <p className="text-base font-bold text-[#2A0B15] mt-0.5 inline-flex items-center gap-1">
                <Bath className="h-4 w-4 text-[#6B1F42]" />
                {prop.banos}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#75545E]">Cocheras</p>
              <p className="text-base font-bold text-[#2A0B15] mt-0.5 inline-flex items-center gap-1">
                <Car className="h-4 w-4 text-[#6B1F42]" />
                {prop.cocheras}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#75545E]">Superficie</p>
              <p className="text-base font-bold text-[#2A0B15] mt-0.5 inline-flex items-center gap-1">
                <Maximize2 className="h-4 w-4 text-[#6B1F42]" />
                {prop.superficieTotalM2} m²
              </p>
            </div>
          </div>

          {/* Description */}
          {prop.descripcion && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B1F42]">
                Descripción
              </h2>
              <p className="text-sm text-[#2A0B15]/90 leading-relaxed whitespace-pre-line">
                {prop.descripcion}
              </p>
            </div>
          )}

          {/* Amenities */}
          {prop.amenities.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B1F42]">
                Destacados y amenities
              </h2>
              <div className="flex flex-wrap gap-2">
                {prop.amenities.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE8D2] px-3 py-1 text-xs font-medium text-[#4A1426]"
                  >
                    <Check className="h-3 w-3 text-[#A09C3E]" />
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="pt-5 border-t border-[#EFE8D2] flex items-center justify-between text-[11px] text-[#75545E]">
            <span>
              {inmobiliaria.nombre} · WhatsApp {inmobiliaria.whatsapp}
            </span>
            <span>Propi by Palo Alto · Familia Companion by Ian</span>
          </footer>
        </div>
      </article>
    </div>
  );
}
