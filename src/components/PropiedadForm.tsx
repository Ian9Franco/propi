"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
} from "lucide-react";
import {
  AMENITIES_SUGERIDOS,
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

interface Props {
  initial?: Propiedad;
  defaultCiudad: string;
  defaultProvincia: string;
}

export default function PropiedadForm({
  initial,
  defaultCiudad,
  defaultProvincia,
}: Props) {
  const router = useRouter();
  const isEdit = Boolean(initial);

  const [codigo, setCodigo] = useState(initial?.codigo ?? "");
  const [titulo, setTitulo] = useState(initial?.titulo ?? "");
  const [descripcion, setDescripcion] = useState(initial?.descripcion ?? "");
  const [estado, setEstado] = useState<EstadoPropiedad>(
    initial?.estado ?? "borrador"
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
  const [customAmenity, setCustomAmenity] = useState("");
  const [fotos, setFotos] = useState<FotoPropiedad[]>(initial?.fotos ?? []);
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [destacada, setDestacada] = useState(initial?.destacada ?? false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleAmenity(item: string) {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  }

  function addCustomAmenity() {
    const clean = customAmenity.trim();
    if (!clean) return;
    if (!amenities.includes(clean)) {
      setAmenities((prev) => [...prev, clean]);
    }
    setCustomAmenity("");
  }

  function addPhotoByUrl() {
    const clean = photoUrlInput.trim();
    if (!clean) return;
    const nueva: FotoPropiedad = {
      id: `f-${Date.now()}`,
      url: clean,
      alt: titulo || "Foto de propiedad",
      orden: fotos.length,
      portada: fotos.length === 0,
    };
    setFotos((prev) => [...prev, nueva]);
    setPhotoUrlInput("");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/uploads", {
          method: "POST",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error ?? "No se pudo subir la imagen");
        }
        setFotos((prev) => [
          ...prev,
          {
            id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            url: json.data.url,
            alt: file.name,
            orden: prev.length,
            portada: prev.length === 0,
          },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir fotos");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function setPortada(id: string) {
    setFotos((prev) => prev.map((f) => ({ ...f, portada: f.id === id })));
  }

  function removeFoto(id: string) {
    setFotos((prev) => {
      const next = prev.filter((f) => f.id !== id);
      if (next.length > 0 && !next.some((f) => f.portada)) {
        next[0] = { ...next[0], portada: true };
      }
      return next.map((f, i) => ({ ...f, orden: i }));
    });
  }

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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/propiedades"
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {isEdit ? `Editar ${initial!.codigo}` : "Nueva propiedad"}
            </h1>
            <p className="text-sm text-slate-500">
              Solo las propiedades en estado <strong>Publicada</strong> aparecen
              en el endpoint público.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Guardar propiedad
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Información principal */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Información general
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Código (opcional)
                </label>
                <input
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  placeholder="Ej. ALD-105"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Título de la publicación *
                </label>
                <input
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej. Casa 4 ambientes con parque y pileta"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Descripción
              </label>
              <textarea
                rows={4}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Detalle de ambientes, terminaciones, cercanía a transporte, etc."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Operación
                </label>
                <select
                  value={operacion}
                  onChange={(e) => setOperacion(e.target.value as TipoOperacion)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {(Object.keys(OPERACION_LABELS) as TipoOperacion[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {OPERACION_LABELS[k]}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tipo de inmueble
                </label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoInmueble)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {(Object.keys(TIPO_INMUEBLE_LABELS) as TipoInmueble[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {TIPO_INMUEBLE_LABELS[k]}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Estado
                </label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as EstadoPropiedad)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {(
                    Object.keys(ESTADO_PROPIEDAD_LABELS) as EstadoPropiedad[]
                  ).map((k) => (
                    <option key={k} value={k}>
                      {ESTADO_PROPIEDAD_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Ubicación */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Ubicación</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Dirección / ubicación *
                </label>
                <input
                  required
                  value={ubicacion}
                  onChange={(e) => setUbicacion(e.target.value)}
                  placeholder="Ej. Av. Ratti 1420"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Barrio *
                </label>
                <input
                  required
                  value={barrio}
                  onChange={(e) => setBarrio(e.target.value)}
                  placeholder="Ej. Ituzaingó Norte"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Ciudad *
                </label>
                <input
                  required
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Provincia
                </label>
                <input
                  value={provincia}
                  onChange={(e) => setProvincia(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Galería */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Galería de fotos
                </h2>
                <p className="text-xs text-slate-500">
                  Subí imágenes (object storage adapter) o agregá una URL.
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                Subir archivos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="https://... (pegar URL de foto)"
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addPhotoByUrl}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Agregar
              </button>
            </div>

            {fotos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center text-xs text-slate-500">
                Todavía no hay fotos cargadas en esta propiedad.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {fotos.map((f) => (
                  <div
                    key={f.id}
                    className={`group relative rounded-xl overflow-hidden border ${
                      f.portada ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-slate-200"
                    }`}
                  >
                    <img
                      src={f.url}
                      alt={f.alt}
                      className="h-32 w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-900/70 px-2 py-1.5 text-white">
                      <button
                        type="button"
                        onClick={() => setPortada(f.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium hover:text-emerald-300 cursor-pointer"
                      >
                        <Star
                          className={`h-3 w-3 ${
                            f.portada ? "fill-amber-400 text-amber-400" : ""
                          }`}
                        />
                        {f.portada ? "Portada" : "Hacer portada"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFoto(f.id)}
                        className="p-1 hover:text-rose-300 cursor-pointer"
                        title="Quitar foto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Precio</h2>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={moneda}
                onChange={(e) => setMoneda(e.target.value as Moneda)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white font-medium"
              >
                <option value="USD">USD</option>
                <option value="ARS">ARS</option>
              </select>
              <input
                required
                type="number"
                min={0}
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="Precio"
                className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Expensas en ARS (opcional)
              </label>
              <input
                type="number"
                min={0}
                value={expensasArs}
                onChange={(e) => setExpensasArs(e.target.value)}
                placeholder="Ej. 85000"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={destacada}
                onChange={(e) => setDestacada(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
              />
              Marcar como propiedad destacada
            </label>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Ambientes y superficie
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Ambientes
                </label>
                <input
                  type="number"
                  min={0}
                  value={ambientes}
                  onChange={(e) => setAmbientes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Dormitorios
                </label>
                <input
                  type="number"
                  min={0}
                  value={dormitorios}
                  onChange={(e) => setDormitorios(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">Baños</label>
                <input
                  type="number"
                  min={0}
                  value={banos}
                  onChange={(e) => setBanos(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Cocheras
                </label>
                <input
                  type="number"
                  min={0}
                  value={cocheras}
                  onChange={(e) => setCocheras(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Sup. total (m²)
                </label>
                <input
                  type="number"
                  min={0}
                  value={superficieTotalM2}
                  onChange={(e) => setSuperficieTotalM2(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Sup. cubierta (m²)
                </label>
                <input
                  type="number"
                  min={0}
                  value={superficieCubiertaM2}
                  onChange={(e) => setSuperficieCubiertaM2(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Amenities</h2>
            <div className="flex flex-wrap gap-1.5">
              {AMENITIES_SUGERIDOS.map((item) => {
                const active = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomAmenity();
                  }
                }}
                placeholder="Otro amenity..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={addCustomAmenity}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Sumar
              </button>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
