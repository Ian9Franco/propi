"use client";

import Link from "next/link";
import {
  BedDouble,
  Building2,
  Edit3,
  FileText,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  MessageCircle,
  Trash2,
  Users,
} from "lucide-react";
import {
  ESTADO_PROPIEDAD_COLORS,
  ESTADO_PROPIEDAD_LABELS,
  formatPrecio,
  OPERACION_LABELS,
  TIPO_INMUEBLE_LABELS,
} from "@/lib/format";
import type { EstadoPropiedad, Propiedad } from "@/lib/types";

interface Props {
  propiedad: Propiedad;
  leadInfo?: { total: number; nuevos: number };
  busy: boolean;
  onChangeEstado: (id: string, estado: EstadoPropiedad) => void;
  onShare: (propiedad: Propiedad) => void;
  onDelete: (id: string, titulo: string) => void;
}

/**
 * Tarjeta visual de propiedad en la cartera: portada 4:3, selector inline
 * de estado, contador de interesados, ficha WhatsApp y exportación PDF.
 */
export default function PropertyCard({
  propiedad: prop,
  leadInfo,
  busy,
  onChangeEstado,
  onShare,
  onDelete,
}: Props) {
  const portada =
    prop.fotos.find((f) => f.portada)?.url ?? prop.fotos[0]?.url;

  return (
    <article className="group liquid-glass-card rounded-3xl overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] bg-black/[0.06] overflow-hidden">
        <Link href={`/propiedades/${prop.id}`} className="block h-full w-full">
          {portada ? (
            <img
              src={portada}
              alt={prop.titulo}
              className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center gap-1.5 text-[var(--ink-muted)]">
              <Building2 className="h-8 w-8" />
              <span className="text-xs">Sin fotos todavía</span>
            </div>
          )}
        </Link>

        {/* Selector inline de estado */}
        <div className="absolute top-3 left-3">
          <select
            aria-label={`Estado de ${prop.titulo}`}
            disabled={busy}
            value={prop.estado}
            onChange={(e) =>
              onChangeEstado(prop.id, e.target.value as EstadoPropiedad)
            }
            className={`mono-badge rounded-full border px-3 py-1 text-xs font-semibold shadow-xs backdrop-blur-md focus:outline-none cursor-pointer ${ESTADO_PROPIEDAD_COLORS[prop.estado]}`}
          >
            {(Object.keys(ESTADO_PROPIEDAD_LABELS) as EstadoPropiedad[]).map(
              (key) => (
                <option key={key} value={key}>
                  {ESTADO_PROPIEDAD_LABELS[key]}
                </option>
              )
            )}
          </select>
        </div>

        {/* Operación */}
        <span className="absolute top-3 right-3 rounded-full bg-black/55 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-medium text-white">
          {OPERACION_LABELS[prop.operacion]}
        </span>

        {/* Cantidad de fotos */}
        {prop.fotos.length > 0 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
            <ImageIcon className="h-3 w-3" />
            {prop.fotos.length}
          </span>
        )}

        {/* Personas interesadas */}
        {leadInfo && leadInfo.total > 0 && (
          <Link
            href={`/leads?propiedad=${prop.id}`}
            className="liquid-glass-strong absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)] transition-transform hover:scale-[1.03]"
          >
            {leadInfo.nuevos > 0 ? (
              <span className="h-2 w-2 rounded-full bg-[var(--pa-accent)]" />
            ) : (
              <Users className="h-3 w-3 text-[var(--ink-muted)]" />
            )}
            {leadInfo.total} {leadInfo.total === 1 ? "consulta" : "consultas"}
          </Link>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col gap-3">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] tabular-nums">
              {formatPrecio(prop.precio, prop.moneda)}
            </p>
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              {TIPO_INMUEBLE_LABELS[prop.tipo]} · {prop.codigo}
            </span>
          </div>

          {prop.expensasArs ? (
            <p className="text-xs text-[var(--ink-muted)] tabular-nums">
              + $ {new Intl.NumberFormat("es-AR").format(prop.expensasArs)}{" "}
              expensas
            </p>
          ) : null}

          <Link
            href={`/propiedades/${prop.id}`}
            className="mt-1.5 block text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--pa-accent)] line-clamp-1 transition-colors"
          >
            {prop.titulo}
          </Link>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
          <span className="truncate">
            {prop.barrio} · {prop.ubicacion}
          </span>
        </div>

        <div className="flex items-center gap-3.5 text-xs text-[var(--ink-secondary)] pt-1">
          {prop.ambientes > 0 && (
            <span className="inline-flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              {prop.ambientes} amb
            </span>
          )}
          {prop.superficieTotalM2 > 0 && (
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              {prop.superficieTotalM2} m²
            </span>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-stone-200/60 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShare(prop)}
            className="btn-pa-sage flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Compartir ficha
          </button>

          <Link
            href={`/propiedades/${prop.id}/ficha`}
            target="_blank"
            className="liquid-glass p-2 rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
            title="Ficha en PDF"
            aria-label="Ficha en PDF"
          >
            <FileText className="h-4 w-4" />
          </Link>

          <Link
            href={`/propiedades/${prop.id}`}
            className="liquid-glass p-2 rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
            title="Editar propiedad"
            aria-label="Editar propiedad"
          >
            <Edit3 className="h-4 w-4" />
          </Link>

          <button
            type="button"
            disabled={busy}
            onClick={() => onDelete(prop.id, prop.titulo)}
            className="liquid-glass p-2 rounded-full text-[var(--ink-muted)] hover:text-rose-600 transition-colors cursor-pointer"
            title="Eliminar propiedad"
            aria-label="Eliminar propiedad"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
