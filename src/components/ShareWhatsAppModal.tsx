"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, X } from "lucide-react";
import {
  buildSharePropertyMessage,
  buildWhatsAppShareUrl,
  formatPrecio,
  OPERACION_LABELS,
} from "@/lib/format";
import type { Propiedad } from "@/lib/types";

interface Props {
  propiedad: Propiedad | null;
  inmobiliariaSlug: string;
  inmobiliariaNombre: string;
  onClose: () => void;
}

export default function ShareWhatsAppModal({
  propiedad,
  inmobiliariaSlug,
  inmobiliariaNombre,
  onClose,
}: Props) {
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!propiedad) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const publicUrl =
      propiedad.estado === "publicada" && origin
        ? `${origin}/sitio/${inmobiliariaSlug}#prop-${propiedad.id}`
        : undefined;
    setMessage(
      buildSharePropertyMessage(propiedad, inmobiliariaNombre, publicUrl)
    );
    setCopied(false);
  }, [propiedad, inmobiliariaSlug, inmobiliariaNombre]);

  if (!propiedad) return null;

  const portada =
    propiedad.fotos.find((f) => f.portada)?.url ?? propiedad.fotos[0]?.url;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200/60">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-full bg-[var(--pa-sage-soft)] text-[var(--pa-sage)] flex items-center justify-center">
              <MessageCircle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                Compartir ficha por WhatsApp
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Listo para mandar a un cliente o grupo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Property mini preview */}
        <div className="px-6 pt-5 pb-4 space-y-4">
          <div className="liquid-glass flex items-center gap-3.5 rounded-2xl p-3">
            <div className="h-14 w-16 rounded-xl bg-black/[0.06] overflow-hidden shrink-0">
              {portada && (
                <img
                  src={portada}
                  alt={propiedad.titulo}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                {OPERACION_LABELS[propiedad.operacion]} · {propiedad.barrio}
              </p>
              <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                {propiedad.titulo}
              </p>
              <p className="text-xs font-semibold text-[var(--pa-accent)] tabular-nums">
                {formatPrecio(propiedad.precio, propiedad.moneda)}
              </p>
            </div>
          </div>

          {propiedad.estado !== "publicada" && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200/70 rounded-2xl px-3.5 py-2.5">
              Esta propiedad está en estado{" "}
              <strong className="capitalize">{propiedad.estado}</strong>, por
              eso el mensaje no incluye enlace público todavía.
            </p>
          )}

          {/* Editable WhatsApp message preview */}
          <div>
            <label
              htmlFor="wa-share-msg"
              className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5"
            >
              Mensaje armado (podés ajustarlo si querés)
            </label>
            <textarea
              id="wa-share-msg"
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="liquid-input w-full rounded-2xl px-4 py-3 text-sm leading-relaxed resize-none"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-stone-200/60 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="liquid-glass sm:flex-1 inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--pa-sage)]" />
                ¡Texto copiado!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copiar ficha
              </>
            )}
          </button>

          <a
            href={buildWhatsAppShareUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pa-primary sm:flex-1 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
          >
            <MessageCircle className="h-4 w-4" />
            Abrir WhatsApp
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
}
