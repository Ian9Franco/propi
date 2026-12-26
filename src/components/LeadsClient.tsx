"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import type { EstadoLead, LeadEnriquecido, Propiedad } from "@/lib/types";
import LeadConversationDetail from "./leads/LeadConversationDetail";
import LeadConversationList from "./leads/LeadConversationList";
import NewLeadModal from "./leads/NewLeadModal";

interface Props {
  initialLeads: LeadEnriquecido[];
  propiedades: Propiedad[];
  inmobiliariaNombre: string;
  inmobiliariaSlug: string;
  initialPropiedadFilter?: string;
}

/**
 * Bandeja de consultas estilo mensajería. Coordina filtros, selección activa
 * y mutaciones sobre `/api/leads`.
 */
export default function LeadsClient({
  initialLeads,
  propiedades,
  inmobiliariaNombre,
  inmobiliariaSlug,
  initialPropiedadFilter = "",
}: Props) {
  const [leads, setLeads] = useState<LeadEnriquecido[]>(initialLeads);
  const [q, setQ] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<EstadoLead | "">("");
  const [propiedadFilter, setPropiedadFilter] = useState(initialPropiedadFilter);
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (initialPropiedadFilter) {
      const match = initialLeads.find(
        (l) => l.propiedadId === initialPropiedadFilter
      );
      if (match) return match.id;
    }
    return initialLeads[0]?.id ?? null;
  });
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [updating, setUpdating] = useState(false);

  const propiedadesById = useMemo(() => {
    const map = new Map<string, Propiedad>();
    for (const p of propiedades) map.set(p.id, p);
    return map;
  }, [propiedades]);

  const nuevosCount = useMemo(
    () => leads.filter((l) => l.estado === "nuevo").length,
    [leads]
  );

  const filtrados = useMemo(() => {
    return leads.filter((l) => {
      if (estadoFilter && l.estado !== estadoFilter) return false;
      if (propiedadFilter && l.propiedadId !== propiedadFilter) return false;
      if (q.trim()) {
        const term = q.trim().toLowerCase();
        const hit =
          l.nombre.toLowerCase().includes(term) ||
          l.telefono.toLowerCase().includes(term) ||
          (l.email && l.email.toLowerCase().includes(term)) ||
          (l.mensajeInicial && l.mensajeInicial.toLowerCase().includes(term)) ||
          (l.propiedadCodigo &&
            l.propiedadCodigo.toLowerCase().includes(term)) ||
          (l.propiedadTitulo && l.propiedadTitulo.toLowerCase().includes(term));
        if (!hit) return false;
      }
      return true;
    });
  }, [leads, q, estadoFilter, propiedadFilter]);

  const selected = leads.find((l) => l.id === selectedId) ?? null;
  const selectedPropiedad = selected?.propiedadId
    ? propiedadesById.get(selected.propiedadId) ?? null
    : null;
  const filteredPropObj = propiedadFilter
    ? propiedadesById.get(propiedadFilter) ?? null
    : null;

  async function refreshLeads(selectId?: string) {
    const res = await fetch("/api/leads");
    if (res.ok) {
      const json = await res.json();
      setLeads(json.data);
      if (selectId) setSelectedId(selectId);
    }
  }

  async function patchLead(
    id: string,
    body: Record<string, string | null | undefined>
  ) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        await refreshLeads(id);
      }
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete(id: string, nombre: string) {
    if (!window.confirm(`¿Eliminar la conversación con "${nombre}"?`)) return;
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      const next = leads.filter((l) => l.id !== id);
      setLeads(next);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
        setMobileShowDetail(false);
      }
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Consultas
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
            {nuevosCount > 0
              ? `${nuevosCount} ${
                  nuevosCount === 1
                    ? "persona esperando respuesta"
                    : "personas esperando respuesta"
                }`
              : "Estás al día con todas tus conversaciones"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="btn-pa-primary inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Anotar consulta
        </button>
      </div>

      {filteredPropObj && (
        <div className="flex items-center gap-2">
          <span className="liquid-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)]">
            Viendo interesados en:{" "}
            <strong className="truncate max-w-[260px]">
              {filteredPropObj.titulo}
            </strong>
            <button
              type="button"
              onClick={() => setPropiedadFilter("")}
              className="p-0.5 rounded-full hover:bg-black/10 cursor-pointer"
              aria-label="Quitar filtro de propiedad"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      )}

      <div className="liquid-glass-strong rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        <LeadConversationList
          leads={filtrados}
          selectedId={selectedId}
          q={q}
          estadoFilter={estadoFilter}
          nuevosCount={nuevosCount}
          hiddenOnMobile={mobileShowDetail}
          onSearchChange={setQ}
          onEstadoFilterChange={setEstadoFilter}
          onSelect={(id) => {
            setSelectedId(id);
            setMobileShowDetail(true);
          }}
        />

        <LeadConversationDetail
          lead={selected}
          propiedad={selectedPropiedad}
          inmobiliariaNombre={inmobiliariaNombre}
          inmobiliariaSlug={inmobiliariaSlug}
          updating={updating}
          visibleOnMobile={mobileShowDetail}
          onBackMobile={() => setMobileShowDetail(false)}
          onChangeEstado={(id, estado) => patchLead(id, { estado })}
          onAddNota={(id, texto) =>
            patchLead(id, { nuevaNotaHistorial: texto })
          }
          onDelete={handleDelete}
        />
      </div>

      <NewLeadModal
        open={showNewModal}
        propiedades={propiedades}
        defaultPropiedadId={propiedadFilter}
        onClose={() => setShowNewModal(false)}
        onCreated={async (id) => {
          await refreshLeads(id);
          setMobileShowDetail(true);
        }}
      />
    </div>
  );
}
