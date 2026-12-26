"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Loader2,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";
import {
  buildSharePropertyMessage,
  buildWhatsAppUrl,
  CANAL_LEAD_LABELS,
  ESTADO_LEAD_COLORS,
  ESTADO_LEAD_LABELS,
  formatPrecio,
  formatTiempoRelativo,
} from "@/lib/format";
import type { EstadoLead, LeadEnriquecido, Propiedad } from "@/lib/types";
import { getAvatarTone, getInitials } from "./avatar";

interface Props {
  lead: LeadEnriquecido | null;
  propiedad: Propiedad | null;
  inmobiliariaNombre: string;
  inmobiliariaSlug: string;
  updating: boolean;
  visibleOnMobile: boolean;
  onBackMobile: () => void;
  onChangeEstado: (leadId: string, estado: EstadoLead) => Promise<void>;
  onAddNota: (leadId: string, texto: string) => Promise<void>;
  onDelete: (leadId: string, nombre: string) => Promise<void>;
}

/**
 * Panel derecho de la bandeja: cabecera de contacto, acceso directo a WhatsApp,
 * ficha vinculada, línea de tiempo y caja rápida de notas internas.
 */
export default function LeadConversationDetail({
  lead,
  propiedad,
  inmobiliariaNombre,
  inmobiliariaSlug,
  updating,
  visibleOnMobile,
  onBackMobile,
  onChangeEstado,
  onAddNota,
  onDelete,
}: Props) {
  const [nota, setNota] = useState("");

  async function handleSubmitNota(e: React.FormEvent) {
    e.preventDefault();
    if (!lead || !nota.trim()) return;
    await onAddNota(lead.id, nota.trim());
    setNota("");
  }

  function handleWhatsAppReply(current: LeadEnriquecido) {
    if (current.estado === "nuevo") {
      void onChangeEstado(current.id, "contactado");
    }
  }

  function buildFichaWhatsAppUrl(current: LeadEnriquecido, prop: Propiedad) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const publicUrl =
      prop.estado === "publicada" && origin
        ? `${origin}/sitio/${inmobiliariaSlug}#prop-${prop.id}`
        : undefined;
    const ficha = buildSharePropertyMessage(prop, inmobiliariaNombre, publicUrl);
    return buildWhatsAppUrl(
      current.telefono,
      `Hola ${current.nombre.split(" ")[0]}, te paso la ficha completa de la propiedad que consultaste:\n\n${ficha}`
    );
  }

  return (
    <div
      className={`lg:col-span-7 xl:col-span-8 flex flex-col bg-[var(--pa-chat-bg)] ${
        visibleOnMobile ? "flex" : "hidden lg:flex"
      }`}
    >
      {!lead ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-2">
          <div className="liquid-glass h-12 w-12 rounded-2xl flex items-center justify-center text-[var(--ink-muted)]">
            <MessageCircle className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            Elegí una conversación
          </p>
          <p className="text-xs text-[var(--ink-muted)] max-w-xs">
            Desde acá podés responder directo por WhatsApp, mandar la ficha de
            la propiedad o dejar una nota rápida.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white/80 backdrop-blur-md border-b border-stone-200/70 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={onBackMobile}
                  className="lg:hidden p-1.5 -ml-1.5 rounded-full text-[var(--ink-muted)] hover:bg-black/5 cursor-pointer"
                  aria-label="Volver a consultas"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span
                  className={`mono-badge h-10 w-10 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${getAvatarTone(
                    lead.id
                  )}`}
                >
                  {getInitials(lead.nombre)}
                </span>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[var(--ink-primary)] truncate">
                    {lead.nombre}
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    {lead.telefono}
                    {lead.email ? ` · ${lead.email}` : ""} · vía{" "}
                    {CANAL_LEAD_LABELS[lead.canal]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={buildWhatsAppUrl(
                    lead.telefono,
                    `Hola ${lead.nombre.split(" ")[0]}, te escribo de ${inmobiliariaNombre}${
                      lead.propiedadTitulo
                        ? ` por tu consulta sobre "${lead.propiedadTitulo}"`
                        : ""
                    }.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleWhatsAppReply(lead)}
                  className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    Responder por WhatsApp
                  </span>
                  <span className="sm:hidden">WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => onDelete(lead.id, lead.nombre)}
                  className="p-2 rounded-full text-[var(--ink-muted)] hover:text-rose-600 transition-colors cursor-pointer"
                  title="Eliminar conversación"
                  aria-label="Eliminar conversación"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Pills rápidos de estado */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
              {(Object.keys(ESTADO_LEAD_LABELS) as EstadoLead[]).map((est) => {
                const active = lead.estado === est;
                return (
                  <button
                    key={est}
                    type="button"
                    disabled={updating}
                    onClick={() => onChangeEstado(lead.id, est)}
                    className={`mono-badge shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                      active
                        ? `${ESTADO_LEAD_COLORS[est]} ring-1 ring-inset ring-black/5`
                        : "border-stone-200/80 bg-white/70 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {ESTADO_LEAD_LABELS[est]}
                  </button>
                );
              })}
            </div>

            {/* Tarjeta compacta de la propiedad consultada */}
            {propiedad && (
              <div className="liquid-glass rounded-2xl p-3 flex items-center justify-between gap-3">
                <Link
                  href={`/propiedades/${propiedad.id}`}
                  className="flex items-center gap-3 min-w-0 group"
                >
                  <div className="h-12 w-14 rounded-xl bg-black/[0.06] overflow-hidden shrink-0">
                    {propiedad.fotos[0]?.url ? (
                      <img
                        src={
                          propiedad.fotos.find((f) => f.portada)?.url ??
                          propiedad.fotos[0].url
                        }
                        alt={propiedad.titulo}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-[var(--ink-muted)]">
                        <Building2 className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--pa-accent)] truncate">
                      {propiedad.titulo}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] truncate">
                      {formatPrecio(propiedad.precio, propiedad.moneda)} ·{" "}
                      {propiedad.barrio}
                    </p>
                  </div>
                </Link>

                <a
                  href={buildFichaWhatsAppUrl(lead, propiedad)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleWhatsAppReply(lead)}
                  className="btn-pa-sage shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold"
                >
                  Mandar ficha
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Línea de tiempo conversacional */}
          <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[420px]">
            {lead.mensajeInicial && (
              <div className="flex justify-start">
                <div className="liquid-glass max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 space-y-1">
                  <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
                    {lead.nombre} · vía {CANAL_LEAD_LABELS[lead.canal]}
                  </p>
                  <p className="text-sm text-[var(--ink-primary)] leading-relaxed whitespace-pre-line">
                    {lead.mensajeInicial}
                  </p>
                  <p className="text-[10px] text-[var(--ink-muted)] text-right">
                    {formatTiempoRelativo(lead.creadoEn)}
                  </p>
                </div>
              </div>
            )}

            {lead.notas && (
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--pa-sage-soft)] border border-[var(--pa-sage-border)] px-4 py-3 space-y-1">
                  <p className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                    Nota inicial
                  </p>
                  <p className="text-sm text-[var(--ink-primary)] leading-relaxed whitespace-pre-line">
                    {lead.notas}
                  </p>
                </div>
              </div>
            )}

            {lead.historial.map((item) => (
              <div key={item.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--pa-sage-soft)] border border-[var(--pa-sage-border)] px-4 py-3 space-y-1">
                  <p className="text-sm text-[var(--ink-primary)] leading-relaxed whitespace-pre-line">
                    {item.texto}
                  </p>
                  <p className="text-[10px] text-[var(--ink-muted)] text-right">
                    {item.autorNombre} · {formatTiempoRelativo(item.creadoEn)}
                  </p>
                </div>
              </div>
            ))}

            {!lead.mensajeInicial &&
              !lead.notas &&
              lead.historial.length === 0 && (
                <p className="text-center text-xs text-[var(--ink-muted)] py-8">
                  Todavía no hay notas en esta conversación. Escribí abajo para
                  acordarte de cómo siguió.
                </p>
              )}
          </div>

          <form
            onSubmit={handleSubmitNota}
            className="bg-white/80 backdrop-blur-md border-t border-stone-200/70 p-3.5 flex items-center gap-2.5"
          >
            <input
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Anotá algo rápido (ej: viene a verla el sábado 11hs)..."
              className="liquid-input flex-1 rounded-full px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={updating || !nota.trim()}
              className="btn-pa-primary h-10 w-10 rounded-full flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
              aria-label="Guardar nota"
            >
              {updating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
