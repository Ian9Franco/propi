"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

interface Props {
  slug: string;
  propiedades: { id: string; codigo: string; titulo: string }[];
  colorMarca: string;
}

export default function PublicInquiryForm({
  slug,
  propiedades,
  colorMarca,
}: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [propiedadId, setPropiedadId] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/public/${slug}/consultas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          telefono,
          email: email || undefined,
          propiedadId: propiedadId || null,
          mensaje,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "No se pudo enviar tu consulta");
        return;
      }
      setSent(true);
      setNombre("");
      setTelefono("");
      setEmail("");
      setPropiedadId("");
      setMensaje("");
    } catch {
      setError("Error de conexión");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-2">
        <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
        <p className="text-sm font-semibold text-emerald-900">
          ¡Recibimos tu consulta!
        </p>
        <p className="text-xs text-emerald-700">
          Ya ingresó directamente al CRM de la inmobiliaria para seguimiento.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-2 text-xs font-medium text-emerald-800 underline cursor-pointer"
        >
          Enviar otra consulta
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Dejanos tu consulta
        </h2>
        <p className="text-xs text-slate-500">
          Este formulario envía el lead directo al CRM aislado de la
          inmobiliaria.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          required
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre completo *"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          required
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="Teléfono / WhatsApp *"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email (opcional)"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={propiedadId}
          onChange={(e) => setPropiedadId(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Consulta general</option>
          {propiedades.map((p) => (
            <option key={p.id} value={p.id}>
              {p.codigo} — {p.titulo}
            </option>
          ))}
        </select>
      </div>

      <textarea
        rows={3}
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        placeholder="Contanos qué estás buscando o cuándo te gustaría visitar..."
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
      />

      {error && (
        <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        style={{ backgroundColor: colorMarca }}
      >
        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
        Enviar consulta
      </button>
    </form>
  );
}
