"use client";

import { useMemo, useState } from "react";
import {
  Loader2,
  MessageCircle,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  CANAL_LEAD_LABELS,
  ESTADO_LEAD_COLORS,
  ESTADO_LEAD_LABELS,
  formatFechaCorta,
  formatPrecio,
} from "@/lib/format";
import type {
  CanalLead,
  EstadoLead,
  LeadEnriquecido,
  Propiedad,
} from "@/lib/types";

interface Props {
  initialLeads: LeadEnriquecido[];
  propiedades: Pick<
    Propiedad,
    "id" | "codigo" | "titulo" | "operacion" | "precio" | "moneda"
  >[];
  inmobiliariaNombre: string;
}

export default function LeadsClient({
  initialLeads,
  propiedades,
  inmobiliariaNombre,
}: Props) {
  const [leads, setLeads] = useState<LeadEnriquecido[]>(initialLeads);
  const [q, setQ] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<EstadoLead | "">("");
  const [canalFilter, setCanalFilter] = useState<CanalLead | "">("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialLeads[0]?.id ?? null
  );
  const [showNewModal, setShowNewModal] = useState(false);

  // Nuevo lead state
  const [newNombre, setNewNombre] = useState("");
  const [newTelefono, setNewTelefono] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCanal, setNewCanal] = useState<CanalLead>("whatsapp");
  const [newPropiedadId, setNewPropiedadId] = useState("");
  const [newMensaje, setNewMensaje] = useState("");
  const [newNotas, setNewNotas] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Detalle state
  const [notaHistorial, setNotaHistorial] = useState("");
  const [updating, setUpdating] = useState(false);

  const filtrados = useMemo(() => {
    return leads.filter((l) => {
      if (estadoFilter && l.estado !== estadoFilter) return false;
      if (canalFilter && l.canal !== canalFilter) return false;
      if (q.trim()) {
        const term = q.trim().toLowerCase();
        const hit =
          l.nombre.toLowerCase().includes(term) ||
          l.telefono.toLowerCase().includes(term) ||
          (l.email && l.email.toLowerCase().includes(term)) ||
          (l.propiedadCodigo &&
            l.propiedadCodigo.toLowerCase().includes(term)) ||
          (l.propiedadTitulo && l.propiedadTitulo.toLowerCase().includes(term));
        if (!hit) return false;
      }
      return true;
    });
  }, [leads, q, estadoFilter, canalFilter]);

  const selected = leads.find((l) => l.id === selectedId) ?? null;

  async function refreshLeads(selectId?: string) {
    const res = await fetch("/api/leads");
    if (res.ok) {
      const json = await res.json();
      setLeads(json.data);
      if (selectId) setSelectedId(selectId);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: newNombre,
          telefono: newTelefono,
          email: newEmail || null,
          canal: newCanal,
          propiedadId: newPropiedadId || null,
          mensajeInicial: newMensaje,
          notas: newNotas,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCreateError(json.error ?? "No se pudo guardar el lead");
        return;
      }
      setShowNewModal(false);
      setNewNombre("");
      setNewTelefono("");
      setNewEmail("");
      setNewPropiedadId("");
      setNewMensaje("");
      setNewNotas("");
      await refreshLeads(json.data.id);
    } finally {
      setCreating(false);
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

  async function handleAddNota(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !notaHistorial.trim()) return;
    await patchLead(selected.id, { nuevaNotaHistorial: notaHistorial.trim() });
    setNotaHistorial("");
  }

  async function handleDelete(id: string, nombre: string) {
    if (!window.confirm(`¿Eliminar el lead de "${nombre}"?`)) return;
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      if (selectedId === id) setSelectedId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Leads y consultas
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filtrados.length} de {leads.length} interesados registrados
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Registrar lead
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, teléfono, email o propiedad..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <select
          value={estadoFilter}
          onChange={(e) => setEstadoFilter(e.target.value as EstadoLead | "")}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm bg-white"
        >
          <option value="">Todos los estados</option>
          {(Object.keys(ESTADO_LEAD_LABELS) as EstadoLead[]).map((k) => (
            <option key={k} value={k}>
              {ESTADO_LEAD_LABELS[k]}
            </option>
          ))}
        </select>
        <select
          value={canalFilter}
          onChange={(e) => setCanalFilter(e.target.value as CanalLead | "")}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm bg-white"
        >
          <option value="">Todos los canales</option>
          {(Object.keys(CANAL_LEAD_LABELS) as CanalLead[]).map((k) => (
            <option key={k} value={k}>
              {CANAL_LEAD_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-100">
          {filtrados.length === 0 ? (
            <p className="p-10 text-center text-sm text-slate-500">
              No hay leads para los filtros seleccionados.
            </p>
          ) : (
            filtrados.map((lead) => {
              const active = lead.id === selectedId;
              const waText = `Hola ${lead.nombre}, te escribimos de ${inmobiliariaNombre}${
                lead.propiedadTitulo
                  ? ` por tu consulta sobre "${lead.propiedadTitulo}"`
                  : ""
              }.`;
              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedId(lead.id)}
                  className={`p-4 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                    active ? "bg-emerald-50/50" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-900">
                        {lead.nombre}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${ESTADO_LEAD_COLORS[lead.estado]}`}
                      >
                        {ESTADO_LEAD_LABELS[lead.estado]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {lead.telefono} · {CANAL_LEAD_LABELS[lead.canal]} ·{" "}
                      {formatFechaCorta(lead.creadoEn)}
                    </p>
                    {lead.propiedadCodigo && (
                      <p className="text-xs text-emerald-700 font-medium mt-1 truncate">
                        {lead.propiedadCodigo} — {lead.propiedadTitulo}
                      </p>
                    )}
                  </div>

                  <a
                    href={buildWhatsAppUrl(lead.telefono, waText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 shrink-0"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 sticky top-6">
          {!selected ? (
            <p className="text-sm text-slate-500 text-center py-8">
              Seleccioná un lead para ver el detalle y registrar seguimiento.
            </p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {selected.nombre}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selected.telefono}
                    {selected.email ? ` · ${selected.email}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id, selected.nombre)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  title="Eliminar lead"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={buildWhatsAppUrl(
                    selected.telefono,
                    `Hola ${selected.nombre}, te escribimos de ${inmobiliariaNombre}${
                      selected.propiedadTitulo
                        ? ` por tu consulta sobre "${selected.propiedadTitulo}"`
                        : ""
                    }.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Abrir chat de WhatsApp
                </a>

                <select
                  disabled={updating}
                  value={selected.estado}
                  onChange={(e) =>
                    patchLead(selected.id, { estado: e.target.value })
                  }
                  className={`rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${ESTADO_LEAD_COLORS[selected.estado]}`}
                >
                  {(Object.keys(ESTADO_LEAD_LABELS) as EstadoLead[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {ESTADO_LEAD_LABELS[k]}
                      </option>
                    )
                  )}
                </select>
              </div>

              {selected.propiedadTitulo && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-0.5">
                  <p className="text-slate-500">Propiedad de interés</p>
                  <p className="font-semibold text-slate-900">
                    {selected.propiedadCodigo} — {selected.propiedadTitulo}
                  </p>
                  {selected.propiedadPrecio != null &&
                    selected.propiedadMoneda && (
                      <p className="text-emerald-700 font-medium tabular-nums">
                        {formatPrecio(
                          selected.propiedadPrecio,
                          selected.propiedadMoneda
                        )}
                      </p>
                    )}
                </div>
              )}

              {selected.mensajeInicial && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-500">
                    Mensaje inicial ({CANAL_LEAD_LABELS[selected.canal]})
                  </p>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                    {selected.mensajeInicial}
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500">
                  Notas internas
                </label>
                <textarea
                  key={selected.id}
                  rows={3}
                  defaultValue={selected.notas}
                  onBlur={(e) => {
                    if (e.target.value !== selected.notas) {
                      patchLead(selected.id, { notas: e.target.value });
                    }
                  }}
                  placeholder="Requisitos, disponibilidad horaria, presupuesto..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Seguimiento
                </p>
                <form onSubmit={handleAddNota} className="flex gap-2">
                  <input
                    value={notaHistorial}
                    onChange={(e) => setNotaHistorial(e.target.value)}
                    placeholder="Agregar avance (ej. se envió tasación)..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={updating || !notaHistorial.trim()}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>

                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {selected.historial.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Sin movimientos registrados todavía.
                    </p>
                  ) : (
                    selected.historial.map((h) => (
                      <div
                        key={h.id}
                        className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-xs"
                      >
                        <p className="text-slate-800">{h.texto}</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {h.autorNombre} · {formatFechaCorta(h.creadoEn)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal nuevo lead */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">
                Registrar nuevo lead
              </h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Nombre *
                  </label>
                  <input
                    required
                    value={newNombre}
                    onChange={(e) => setNewNombre(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    required
                    value={newTelefono}
                    onChange={(e) => setNewTelefono(e.target.value)}
                    placeholder="11 5555-1234"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Email (opcional)
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Canal de origen
                  </label>
                  <select
                    value={newCanal}
                    onChange={(e) => setNewCanal(e.target.value as CanalLead)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {(Object.keys(CANAL_LEAD_LABELS) as CanalLead[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {CANAL_LEAD_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Propiedad vinculada (opcional)
                </label>
                <select
                  value={newPropiedadId}
                  onChange={(e) => setNewPropiedadId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Consulta general</option>
                  {propiedades.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.titulo}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Mensaje inicial
                </label>
                <textarea
                  rows={2}
                  value={newMensaje}
                  onChange={(e) => setNewMensaje(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Notas
                </label>
                <textarea
                  rows={2}
                  value={newNotas}
                  onChange={(e) => setNewNotas(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {createError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {createError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                  Guardar lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
