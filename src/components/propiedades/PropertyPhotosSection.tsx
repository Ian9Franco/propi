"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Plus, Star, Trash2 } from "lucide-react";
import type { FotoPropiedad } from "@/lib/types";

interface Props {
  fotos: FotoPropiedad[];
  titulo: string;
  onChange: (fotos: FotoPropiedad[]) => void;
  onError: (message: string | null) => void;
}

/**
 * Sección de galería de fotos en el editor de propiedad:
 * carga directa a `/api/uploads`, alta por URL, portada y eliminación.
 */
export default function PropertyPhotosSection({
  fotos,
  titulo,
  onChange,
  onError,
}: Props) {
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);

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
    onChange([...fotos, nueva]);
    setPhotoUrlInput("");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    onError(null);
    try {
      const next = [...fotos];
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
        next.push({
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: json.data.url,
          alt: file.name,
          orden: next.length,
          portada: next.length === 0,
        });
      }
      onChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Error al subir fotos");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function setPortada(id: string) {
    onChange(fotos.map((f) => ({ ...f, portada: f.id === id })));
  }

  function removeFoto(id: string) {
    const next = fotos.filter((f) => f.id !== id);
    if (next.length > 0 && !next.some((f) => f.portada)) {
      next[0] = { ...next[0], portada: true };
    }
    onChange(next.map((f, i) => ({ ...f, orden: i })));
  }

  return (
    <section className="liquid-glass rounded-3xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Fotos de la propiedad
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Elegí la portada con la estrella. Son lo primero que ven tus
            clientes.
          </p>
        </div>
        <label className="btn-pa-primary inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium cursor-pointer">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5" />
          )}
          Subir fotos
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {fotos.length === 0 ? (
        <label className="block rounded-2xl border-2 border-dashed border-[var(--glass-rim)] bg-black/[0.02] py-10 text-center cursor-pointer hover:border-[var(--pa-accent)] transition-colors">
          <ImagePlus className="h-7 w-7 text-[var(--ink-muted)] mx-auto mb-2" />
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            Tocá acá para elegir fotos desde tu compu o celular
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            También podés pegar un enlace de imagen abajo
          </p>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {fotos.map((f) => (
            <div
              key={f.id}
              className={`group relative rounded-2xl overflow-hidden border ${
                f.portada
                  ? "border-[var(--pa-accent)] ring-2 ring-[var(--pa-accent-soft)]"
                  : "border-stone-200"
              }`}
            >
              <img
                src={f.url}
                alt={f.alt}
                className="h-36 w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 backdrop-blur-xs px-2.5 py-1.5 text-white">
                <button
                  type="button"
                  onClick={() => setPortada(f.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium hover:text-amber-300 cursor-pointer"
                >
                  <Star
                    className={`h-3 w-3 ${
                      f.portada ? "fill-amber-400 text-amber-400" : ""
                    }`}
                  />
                  {f.portada ? "Portada" : "Usar de portada"}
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

      <div className="flex gap-2">
        <input
          type="url"
          value={photoUrlInput}
          onChange={(e) => setPhotoUrlInput(e.target.value)}
          placeholder="O pegá el link de una foto (https://...)"
          className="liquid-input flex-1 rounded-full px-4 py-2 text-xs"
        />
        <button
          type="button"
          onClick={addPhotoByUrl}
          className="liquid-glass inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Agregar
        </button>
      </div>
    </section>
  );
}
