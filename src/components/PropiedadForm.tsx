"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Loader2,
  MessageCircle,
  Save,
} from "lucide-react";
import {
  ESTADO_PROPIEDAD_COLORS,
  ESTADO_PROPIEDAD_LABELS,
  OPERACION_LABELS,
  TIPO_INMUEBLE_LABELS,
} from "@/lib/format";
import type {
  EstadoPropiedad,
  FotoPropiedad,
  Moneda,
  Propiedad,
  TipoInmueble,
  TipoOperacion,
} from "@/lib/types";
import PropertyAmenitiesSection from "./propiedades/PropertyAmenitiesSection";
import PropertyPhotosSection from "./propiedades/PropertyPhotosSection";
import ShareWhatsAppModal from "./ShareWhatsAppModal";

interface Props {
  initial?: Propiedad;
  defaultCiudad: string;
  defaultProvincia: string;
  inmobiliariaSlug?: string;
  inmobiliariaNombre?: string;
}

/**
 * Formulario de alta y edición de propiedades.
 * Prioriza carga visual de fotos, selección en pills y acceso rápido a
 * ficha WhatsApp y exportación PDF.
 */
export default function PropiedadForm({
  initial,
  defaultCiudad,
  defaultProvincia,
  inmobiliariaSlug = "",
  inmobiliariaNombre = "",
}: Props) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const [codigo, setCodigo] = useState(initial?.codigo ?? "");
  const [titulo, setTitulo] = useState(initial?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(initial?.descripcion ?? "");
  const [estado, setEstado] = useState<EstadoPropiedad>(
    initial?.estado ?? "publicada"
  );
  const [operacion, setOperacion] = useState<TipoOperacion>(
    initial?.operacion ?? "venta"
  );
  const [tipo, setTipo] = useState<TipoInmueble>(initial?.tipo ?? "casa");
  const [precio, setPrecio] = useState(String(initial?.precio ?? ""));
  const [moneda, setMoneda] = useState<Moneda>(initial?.moneda ?? "USD");
  const [expensasArs, setExpensasArs] = useState(
    initial?.expensasArs ? String(initial.expensasArs) : ""
  );
  const [ubicacion, setUbicacion] = useState(initial?.ubicacion ?? "");
  const [barrio, setBarrio] = useState(initial?.barrio ?? "");
  const [ciudad, setCiudad] = useState(initial?.ciudad ?? defaultCiudad);
  const [provincia, setProvincia] = useState(
    initial?.provincia ?? defaultProvincia
  );
  const [ambientes, setAmbientes] = useState(String(initial?.ambientes ?? 0));
  const [dormitorios, setDormitorios] = useState(
    String(initial?.dormitorios ?? 0)
  );
  const [banos, setBanos] = useState(String(initial?.banos ?? 0));
  const [cocheras, setCocheras] = useState(String(initial?.cocheras ?? 0));
  const [superficieTotalM2, setSuperficieTotalM2] = useState(
    String(initial?.superficieTotalM2 ?? 0)
  );
  const [superficieCubiertaM2, setSuperficieCubiertaM2] = useState(
    String(initial?.superficieCubiertaM2 ?? 0)
  );
  const [amenities, setAmenities] = useState<string[]>(
    initial?.amenities ?? []
  );
  const [fotos, setFotos] = useState<FotoPropiedad[]>(initial?.fotos ?? []);
  const [destacada, setDestacada] = useState(initial?.destacada ?? false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showShare, setShowShare] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      codigo: codigo.trim() || undefined,
      titulo,
      descripcion,
      estado,
      operacion,
      tipo,
      precio: Number(precio || 0),
      moneda,
      expensasArs: expensasArs ? Number(expensasArs) : null,
      ubicacion,
      barrio,
      ciudad,
      provincia,
      ambientes: Number(ambientes || 0),
      dormitorios: Number(dormitorios || 0),
      banos: Number(banos || 0),
      cocheras: Number(cocheras || 0),
      superficieTotalM2: Number(superficieTotalM2 || 0),
      superficieCubiertaM2: Number(superficieCubiertaM2 || 0),
      amenities,
      fotos,
      destacada,
    };

    try {
      const url = isEdit
        ? `/api/propiedades/${initial!.id}`
        : "/api/propiedades";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "No se pudo guardar la propiedad");
        setSaving(false);
        return;
      }
      router.push("/propiedades");
      router.refresh();
    } catch {
      setError("Error de red al guardar");
      setSaving(false);
    }
  }

  const livePropPreview: Propiedad | null = initial
    ? {
        ...initial,
        titulo: titulo || initial.titulo,
        operacion,
        tipo,
        estado,
        precio: Number(precio || 0),
        moneda,
        expensasArs: expensasArs ? Number(expensasArs) : null,
        ubicacion,
        barrio,
        ciudad,
        ambientes: Number(ambientes || 0),
        dormitorios: Number(dormitorios || 0),
        superficieTotalM2: Number(superficieTotalM2 || 0),
        amenities,
        fotos,
      }
    : null;

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/propiedades"
              className="liquid-glass p-2.5 rounded-full text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
              aria-label="Volver a propiedades"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                {isEdit ? titulo || initial!.codigo : "Subir propiedad"}
              </h1>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                {estado === "publicada"
                  ? "Visible en tu vidriera web y lista para compartir."
                  : "Solo visible para tu equipo hasta que la publiques."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEdit && initial && (
              <Link
                href={`/propiedades/${initial.id}/ficha`}
                target="_blank"
                className="liquid-glass inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
              >
                <FileText className="h-4 w-4" />
                PDF
              </Link>
            )}

            {isEdit && livePropPreview && (
              <button
                type="button"
                onClick={() => setShowShare(true)}
                className="btn-pa-sage inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                Compartir ficha
              </button>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-pa-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isEdit ? "Guardar cambios" : "Guardar propiedad"}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <PropertyPhotosSection
              fotos={fotos}
              titulo={titulo}
              onChange={setFotos}
              onError={setError}
            />

            <section className="liquid-glass rounded-3xl p-6 space-y-5">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                ¿Qué propiedad es?
              </h2>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[var(--ink-muted)]">
                  Operación
                </label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(OPERACION_LABELS) as TipoOperacion[]).map(
                    (k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setOperacion(k)}
                        className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                          operacion === k
                            ? "btn-pa-primary"
                            : "liquid-glass text-[var(--ink-secondary)]"
                        }`}
                      >
                        {OPERACION_LABELS[k]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[var(--ink-muted)]">
                  Tipo de inmueble
                </label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(TIPO_INMUEBLE_LABELS) as TipoInmueble[]).map(
                    (k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setTipo(k)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                          tipo === k
                            ? "bg-[var(--pa-sage)] text-[var(--pa-accent-ink)] shadow-xs"
                            : "liquid-glass text-[var(--ink-secondary)]"
                        }`}
                      >
                        {TIPO_INMUEBLE_LABELS[k]}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                    Título *
                  </label>
                  <input
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej. Casa 4 ambientes con parque y pileta"
                    className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                    Código (opcional)
                  </label>
                  <input
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="ALD-105"
                    className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  Descripción
                </label>
                <textarea
                  rows={4}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Contá lo mejor de la propiedad: ambientes, luz, patio, cercanía a la estación..."
                  className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </section>

            <section className="liquid-glass rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Ubicación
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                    Dirección *
                  </label>
                  <input
                    required
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                    placeholder="Ej. Av. Ratti 1420"
                    className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                    Barrio *
                  </label>
                  <input
                    required
                    value={barrio}
                    onChange={(e) => setBarrio(e.target.value)}
                    placeholder="Ej. Ituzaingó Norte"
                    className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                    Ciudad *
                  </label>
                  <input
                    required
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                    Provincia
                  </label>
                  <input
                    value={provincia}
                    onChange={(e) => setProvincia(e.target.value)}
                    className="liquid-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="liquid-glass rounded-3xl p-6 space-y-3">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Estado
              </h2>
              <div className="flex flex-wrap gap-2">
                {(
                  Object.keys(ESTADO_PROPIEDAD_LABELS) as EstadoPropiedad[]
                ).map((k) => {
                  const active = estado === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setEstado(k)}
                      className={`mono-badge rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? `${ESTADO_PROPIEDAD_COLORS[k]} ring-1 ring-inset ring-black/10`
                          : "liquid-glass text-[var(--ink-muted)]"
                      }`}
                    >
                      {ESTADO_PROPIEDAD_LABELS[k]}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="liquid-glass rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Precio
              </h2>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-full bg-black/[0.05] p-1">
                  {(["USD", "ARS"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMoneda(m)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        moneda === m
                          ? "btn-pa-primary"
                          : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <input
                  required
                  type="number"
                  min={0}
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  placeholder="185000"
                  className="liquid-input flex-1 rounded-2xl px-3.5 py-2 text-sm font-semibold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  Expensas en ARS (opcional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={expensasArs}
                  onChange={(e) => setExpensasArs(e.target.value)}
                  placeholder="Ej. 85000"
                  className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm tabular-nums"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[var(--ink-secondary)] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={destacada}
                  onChange={(e) => setDestacada(e.target.checked)}
                  className="rounded border-stone-300"
                />
                Destacar en la vidriera
              </label>
            </section>

            <section className="liquid-glass rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                Medidas y ambientes
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Ambientes", val: ambientes, set: setAmbientes },
                  { label: "Dormitorios", val: dormitorios, set: setDormitorios },
                  { label: "Baños", val: banos, set: setBanos },
                  { label: "Cocheras", val: cocheras, set: setCocheras },
                  {
                    label: "Sup. total (m²)",
                    val: superficieTotalM2,
                    set: setSuperficieTotalM2,
                  },
                  {
                    label: "Sup. cubierta (m²)",
                    val: superficieCubiertaM2,
                    set: setSuperficieCubiertaM2,
                  },
                ].map((f) => (
                  <div key={f.label}>
                    <label className="block text-xs text-[var(--ink-muted)] mb-1">
                      {f.label}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={f.val}
                      onChange={(e) => f.set(e.target.value)}
                      className="liquid-input w-full rounded-2xl px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </section>

            <PropertyAmenitiesSection
              amenities={amenities}
              onChange={setAmenities}
            />
          </div>
        </div>
      </form>

      {showShare && livePropPreview && (
        <ShareWhatsAppModal
          propiedad={livePropPreview}
          inmobiliariaSlug={inmobiliariaSlug}
          inmobiliariaNombre={inmobiliariaNombre}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  );
}
