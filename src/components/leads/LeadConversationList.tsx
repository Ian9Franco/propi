"use client";

import { Search } from "lucide-react";
import {
  CANAL_LEAD_LABELS,
  ESTADO_LEAD_COLORS,
  ESTADO_LEAD_LABELS,
  formatTiempoRelativo,
} from "@/lib/format";
import type { EstadoLead, LeadEnriquecido } from "@/lib/types";
import { getAvatarTone, getInitials } from "./avatar";

interface Props {
  leads: LeadEnriquecido[];
  selectedId: string | null;
  q: string;
  estadoFilter: EstadoLead | "";
  nuevosCount: number;
  hiddenOnMobile: boolean;
  onSearchChange: (value: string) => void;
  onEstadoFilterChange: (value: EstadoLead | "") => void;
  onSelect: (id: string) => void;
}

/**
 * Panel izquierdo de la bandeja de consultas: búsqueda, filtros rápidos
 * y listado estilo conversación.
 */
export default function LeadConversationList({
  leads,
  selectedId,
  q,
  estadoFilter,
  nuevosCount,
  hiddenOnMobile,
  onSearchChange,
  onEstadoFilterChange,
  onSelect,
}: Props) {
  return (
    <div
      className={`lg:col-span-5 xl:col-span-4 border-r border-stone-200/60 flex flex-col ${
        hiddenOnMobile ? "hidden lg:flex" : "flex"
      }`}
    >
      <div className="p-4 border-b border-stone-200/60 space-y-3">
        <div className="relative">
          <Search className="h-4 w-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={q}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar persona, teléfono o propiedad..."
            className="liquid-input w-full rounded-full pl-10 pr-4 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { value: "", label: "Todas" },
              { value: "nuevo", label: `Sin responder (${nuevosCount})` },
              { value: "contactado", label: "En charla" },
              { value: "visita_agendada", label: "Visitas" },
              { value: "en_negociacion", label: "Negociando" },
            ] as const
          ).map((pill) => {
            const active = estadoFilter === pill.value;
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => onEstadoFilterChange(pill.value)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "btn-pa-primary"
                    : "liquid-glass text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-stone-100/80 max-h-[640px]">
        {leads.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[var(--ink-primary)]">
              No hay consultas acá
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Cuando alguien escriba desde tu vidriera o anotes una consulta de
              WhatsApp, aparece acá.
            </p>
          </div>
        ) : (
          leads.map((lead) => {
            const active = lead.id === selectedId;
            const isNew = lead.estado === "nuevo";
            return (
              <button
                key={lead.id}
                type="button"
                onClick={() => onSelect(lead.id)}
                className={`w-full p-4 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                  active ? "bg-black/[0.04]" : "hover:bg-black/[0.02]"
                }`}
              >
                <div className="relative shrink-0">
                  <span
                    className={`mono-badge h-11 w-11 rounded-full flex items-center justify-center text-xs font-semibold ${getAvatarTone(
                      lead.id
                    )}`}
                  >
                    {getInitials(lead.nombre)}
                  </span>
                  {isNew && (
                    <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-[var(--pa-accent)] ring-2 ring-white" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p
                      className={`text-sm truncate ${
                        isNew
                          ? "font-semibold text-[var(--ink-primary)]"
                          : "font-medium text-[var(--ink-primary)]"
                      }`}
                    >
                      {lead.nombre}
                    </p>
                    <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                      {formatTiempoRelativo(lead.creadoEn)}
                    </span>
                  </div>

                  {lead.propiedadTitulo ? (
                    <p className="text-xs font-medium text-[var(--pa-sage)] truncate mt-0.5">
                      {lead.propiedadTitulo}
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                      Consulta general
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs text-[var(--ink-secondary)] truncate">
                      {lead.mensajeInicial ||
                        lead.notas ||
                        `${CANAL_LEAD_LABELS[lead.canal]} · ${lead.telefono}`}
                    </p>
                    <span
                      className={`mono-badge shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${ESTADO_LEAD_COLORS[lead.estado]}`}
                    >
                      {ESTADO_LEAD_LABELS[lead.estado]}
                    </span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
