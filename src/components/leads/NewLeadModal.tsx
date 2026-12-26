"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { CANAL_LEAD_LABELS, formatPrecio } from "@/lib/format";
import type { CanalLead, Propiedad } from "@/lib/types";

interface Props {
  open: boolean;
  propiedades: Propiedad[];
  defaultPropiedadId?: string;
  onClose: () => void;
  onCreated: (newLeadId: string) => Promise<void>;
}

/**
 * Modal liviano para registrar manualmente una consulta recibida por WhatsApp,
 * teléfono, Instagram o referido.
 */
export default function NewLeadModal({
  open,
  propiedades,
  defaultPropiedadId = "",
  onClose,
  onCreated,
}: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [canal, setCanal] = useState<CanalLead>("whatsapp");
  const [propiedadId, setPropiedadId] = useState(defaultPropiedadId);
  const [mensajeInicial, setMensajeInicial] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          telefono,
          email: email || null,
          canal,
          propiedadId: propiedadId || null,
          mensajeInicial,
          notas: "",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "No se pudo guardar la consulta");
        return;
      }
      setNombre("");
      setTelefono("");
      setEmail("");
      setMensajeInicial("");
      await onCreated(json.data.id);
      onClose();
    } finally {
      setCreating(false);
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
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200/60">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Anotar consulta
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                ¿Quién preguntó? *
              </label>
              <input
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Martín Gómez"
                className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                WhatsApp / Teléfono *
              </label>
              <input
                required
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+54 9 11 ..."
                className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                ¿Por dónde escribió?
              </label>
              <select
                value={canal}
                onChange={(e) => setCanal(e.target.value as CanalLead)}
                className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              >
                {(Object.keys(CANAL_LEAD_LABELS) as CanalLead[]).map((k) => (
                  <option key={k} value={k}>
                    {CANAL_LEAD_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                Email (opcional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@mail.com"
                className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
              ¿Por qué propiedad?
            </label>
            <select
              value={propiedadId}
              onChange={(e) => setPropiedadId(e.target.value)}
              className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
            >
              <option value="">Consulta general</option>
              {propiedades.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.titulo} — {formatPrecio(p.precio, p.moneda)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
              ¿Qué consultó o qué acordaron?
            </label>
            <textarea
              rows={3}
              value={mensajeInicial}
              onChange={(e) => setMensajeInicial(e.target.value)}
              placeholder="Ej: Preguntó si acepta crédito y quiere coordinar visita..."
              className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm resize-none"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="liquid-glass rounded-full px-4 py-2.5 text-sm font-medium text-[var(--ink-secondary)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating}
              className="btn-pa-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-60 cursor-pointer"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Guardar consulta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
