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
import ThemeToggle from "@/components/ThemeToggle";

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
    <div className="min-h-screen">
      <div className="sticky top-3 z-20 px-4 sm:px-6">
        <header className="max-w-6xl mx-auto liquid-glass-strong rounded-full px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="brand-mark h-9 w-9 rounded-full flex items-center justify-center text-white shadow-xs shrink-0"
              style={{ backgroundColor: inmobiliaria.colorMarca }}
            >
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-semibold text-[var(--ink-primary)] truncate">
                {inmobiliaria.nombre}
              </h1>
              <p className="text-[11px] text-[var(--ink-muted)] truncate">
                {inmobiliaria.direccion ?? inmobiliaria.ciudad} ·{" "}
                {inmobiliaria.telefono}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle compact />
            <a
              href={buildWhatsAppUrl(
                inmobiliaria.whatsapp,
                `Hola ${inmobiliaria.nombre}, vi sus propiedades en la web y quería hacer una consulta.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <Link
              href="/login"
              className="liquid-glass rounded-full px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
            >
              Ingresar
            </Link>
          </div>
        </header>
      </div>

      <main className="max-w-6xl mx-auto px-5 py-10 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              {propiedades.length}{" "}
              {propiedades.length === 1
                ? "propiedad disponible"
                : "propiedades disponibles"}
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[var(--ink-primary)] mt-1">
              Propiedades en {inmobiliaria.ciudad}
            </h2>
          </div>
        </div>

        {propiedades.length === 0 ? (
          <div className="liquid-glass rounded-3xl p-12 text-center text-sm text-[var(--ink-secondary)]">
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
                  id={`prop-${p.id}`}
                  className="scroll-mt-24 liquid-glass-card rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-black/[0.06]">
                    {portada ? (
                      <img
                        src={portada}
                        alt={p.titulo}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-[var(--ink-muted)]">
                        <Building2 className="h-8 w-8" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-black/55 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-medium text-white">
                      {OPERACION_LABELS[p.operacion]}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                        {TIPO_INMUEBLE_LABELS[p.tipo]} · {p.codigo}
                      </p>
                      <p className="text-xl font-semibold text-[var(--ink-primary)] tabular-nums mt-0.5">
                        {formatPrecio(p.precio, p.moneda)}
                      </p>
                      <h3 className="text-sm font-medium text-[var(--ink-primary)] mt-1 line-clamp-2">
                        {p.titulo}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                      <span className="truncate">
                        {p.barrio} · {p.ubicacion}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-[var(--ink-secondary)] pt-2 border-t border-stone-200/60">
                      {p.ambientes > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                          {p.ambientes} amb
                        </span>
                      )}
                      {p.superficieTotalM2 > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                          {p.superficieTotalM2} m²
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-2">
                      <a
                        href={buildWhatsAppUrl(
                          inmobiliaria.whatsapp,
                          `Hola ${inmobiliaria.nombre}, me interesa la propiedad "${p.titulo}" (${formatPrecio(p.precio, p.moneda)}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-pa-sage w-full inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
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

        <footer className="pt-6 border-t border-[var(--glass-rim)] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
          <span>
            <strong className="text-[var(--ink-secondary)]">Propi</strong> by
            Palo Alto
          </span>
          <span>
            Familia{" "}
            <strong className="text-[var(--ink-secondary)]">Companion</strong>{" "}
            by Ian
          </span>
        </footer>
      </main>
    </div>
  );
}
