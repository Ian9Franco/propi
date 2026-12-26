"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Building2, Plus, Search, X } from "lucide-react";
import { TIPO_INMUEBLE_LABELS } from "@/lib/format";
import type {
  EstadoPropiedad,
  Propiedad,
  TipoOperacion,
} from "@/lib/types";
import PropertyCard from "./propiedades/PropertyCard";
import ShareWhatsAppModal from "./ShareWhatsAppModal";

interface Props {
  initialPropiedades: Propiedad[];
  leadsPorPropiedad: Record<string, { total: number; nuevos: number }>;
  consultasSinResponder: number;
  inmobiliariaSlug: string;
  inmobiliariaNombre: string;
  firstName: string;
}

type EstadoFiltro = "" | "publicada" | "borrador" | "reservada" | "cerradas";

/**
 * Vista principal de cartera visual: buscador, filtros en pills y grilla
 * de propiedades con acciones rápidas (estado, WhatsApp, PDF, edición).
 */
export default function PropiedadesClient({
  initialPropiedades,
  leadsPorPropiedad,
  consultasSinResponder,
  inmobiliariaSlug,
  inmobiliariaNombre,
  firstName,
}: Props) {
  const [items, setItems] = useState<Propiedad[]>(initialPropiedades);
  const [q, setQ] = useState("");
  const [operacion, setOperacion] = useState<TipoOperacion | "">("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoFiltro>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [shareProp, setShareProp] = useState<Propiedad | null>(null);

  const counts = useMemo(() => {
    let publicadas = 0;
    let borradores = 0;
    let reservadas = 0;
    let cerradas = 0;
    for (const p of items) {
      if (p.estado === "publicada") publicadas++;
      else if (p.estado === "borrador") borradores++;
      else if (p.estado === "reservada") reservadas++;
      else cerradas++;
    }
    return { publicadas, borradores, reservadas, cerradas };
  }, [items]);

  const filtradas = useMemo(() => {
    return items.filter((p) => {
      if (operacion && p.operacion !== operacion) return false;
      if (estadoFiltro === "cerradas") {
        if (p.estado !== "vendida" && p.estado !== "alquilada") return false;
      } else if (estadoFiltro && p.estado !== estadoFiltro) {
        return false;
      }
      if (q.trim()) {
        const term = q.trim().toLowerCase();
        const hit =
          p.titulo.toLowerCase().includes(term) ||
          p.codigo.toLowerCase().includes(term) ||
          p.barrio.toLowerCase().includes(term) ||
          p.ubicacion.toLowerCase().includes(term) ||
          TIPO_INMUEBLE_LABELS[p.tipo].toLowerCase().includes(term);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, q, operacion, estadoFiltro]);

  async function cambiarEstado(id: string, nuevoEstado: EstadoPropiedad) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/propiedades/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (res.ok) {
        const json = await res.json();
        setItems((prev) => prev.map((p) => (p.id === id ? json.data : p)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function eliminar(id: string, titulo: string) {
    if (!window.confirm(`¿Eliminar "${titulo}" de tu cartera?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/propiedades/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((p) => p.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Hola, {firstName}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1">
            {counts.publicadas}{" "}
            {counts.publicadas === 1
              ? "propiedad publicada"
              : "propiedades publicadas"}{" "}
            en tu vidriera
            {counts.reservadas > 0
              ? ` · ${counts.reservadas} reservada${counts.reservadas > 1 ? "s" : ""}`
              : ""}
            {counts.borradores > 0 ? ` · ${counts.borradores} en borrador` : ""}
          </p>
        </div>

        {consultasSinResponder > 0 && (
          <Link
            href="/leads"
            className="liquid-glass-card inline-flex items-center justify-between sm:justify-start gap-3 rounded-full px-4 py-2.5 text-sm group"
          >
            <span className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--pa-accent)] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--pa-accent)]" />
              </span>
              <span className="font-medium text-[var(--ink-primary)]">
                {consultasSinResponder}{" "}
                {consultasSinResponder === 1
                  ? "consulta sin responder"
                  : "consultas sin responder"}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)] transition-all" />
          </Link>
        )}
      </div>

      {/* Buscador + filtros en pills */}
      <div className="space-y-3">
        <div className="relative max-w-2xl">
          <Search className="h-4 w-4 text-[var(--ink-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por barrio, dirección, tipo o código..."
            className="liquid-input w-full rounded-full pl-11 pr-10 py-3 text-sm"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { value: "", label: "Todas" },
              { value: "venta", label: "Venta" },
              { value: "alquiler", label: "Alquiler" },
              { value: "temporario", label: "Temporario" },
            ] as const
          ).map((op) => {
            const active = operacion === op.value;
            return (
              <button
                key={op.label}
                type="button"
                onClick={() => setOperacion(op.value)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "btn-pa-primary"
                    : "liquid-glass text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {op.label}
              </button>
            );
          })}

          <span className="h-4 w-px bg-stone-400/30 mx-1 shrink-0" />

          {(
            [
              { value: "", label: `Todos los estados (${items.length})` },
              { value: "publicada", label: `Publicadas (${counts.publicadas})` },
              { value: "reservada", label: `Reservadas (${counts.reservadas})` },
              { value: "borrador", label: `Borradores (${counts.borradores})` },
              { value: "cerradas", label: `Cerradas (${counts.cerradas})` },
            ] as const
          ).map((st) => {
            const active = estadoFiltro === st.value;
            return (
              <button
                key={st.label}
                type="button"
                onClick={() => setEstadoFiltro(st.value)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--pa-sage)] text-[var(--pa-accent-ink)] shadow-xs"
                    : "liquid-glass text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtradas.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-12 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-black/[0.05] text-[var(--ink-muted)] flex items-center justify-center">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-base font-semibold text-[var(--ink-primary)]">
              No encontramos propiedades con ese filtro
            </p>
            <p className="text-sm text-[var(--ink-secondary)] mt-1">
              Probá limpiar la búsqueda o cargá una nueva propiedad en tu
              cartera.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            {(q || operacion || estadoFiltro) && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setOperacion("");
                  setEstadoFiltro("");
                }}
                className="liquid-glass rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-primary)] cursor-pointer"
              >
                Ver todas
              </button>
            )}
            <Link
              href="/propiedades/nueva"
              className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium"
            >
              <Plus className="h-4 w-4" />
              Subir propiedad
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtradas.map((prop) => (
            <PropertyCard
              key={prop.id}
              propiedad={prop}
              leadInfo={leadsPorPropiedad[prop.id]}
              busy={busyId === prop.id}
              onChangeEstado={cambiarEstado}
              onShare={setShareProp}
              onDelete={eliminar}
            />
          ))}
        </div>
      )}

      <ShareWhatsAppModal
        propiedad={shareProp}
        inmobiliariaSlug={inmobiliariaSlug}
        inmobiliariaNombre={inmobiliariaNombre}
        onClose={() => setShareProp(null)}
      />
    </div>
  );
}
