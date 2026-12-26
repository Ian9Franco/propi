"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Unplug,
} from "lucide-react";
import { formatPrecio } from "@/lib/format";
import type {
  IntegracionMercadoLibre,
  Propiedad,
  PublicacionPortal,
} from "@/lib/types";

export type PropiedadResumen = Pick<
  Propiedad,
  "id" | "codigo" | "titulo" | "precio" | "moneda" | "barrio" | "operacion"
>;

export type SafeMercadoLibreIntegration = Omit<
  IntegracionMercadoLibre,
  "accessToken" | "refreshToken"
>;

interface Props {
  publicadas: PropiedadResumen[];
  oauthConfigured: boolean;
  initialMl: SafeMercadoLibreIntegration | null;
  initialPublicaciones: PublicacionPortal[];
}

/**
 * Panel de conexión OAuth 2.0 y sincronización de propiedades con MercadoLibre.
 * Cada inmobiliaria conecta su propia cuenta y abono.
 */
export default function MercadoLibrePanel({
  publicadas,
  oauthConfigured,
  initialMl,
  initialPublicaciones,
}: Props) {
  const [ml, setMl] = useState(initialMl);
  const [publicaciones, setPublicaciones] =
    useState<PublicacionPortal[]>(initialPublicaciones);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function disconnect() {
    if (!window.confirm("¿Desconectar la cuenta de MercadoLibre?")) return;
    const res = await fetch("/api/mercadolibre/status", { method: "DELETE" });
    if (res.ok) {
      setMl(null);
      setMsg("Cuenta de MercadoLibre desconectada.");
    }
  }

  async function publish(propiedadId: string) {
    setBusyId(propiedadId);
    setError(null);
    setMsg(null);
    try {
      const res = await fetch("/api/mercadolibre/publicar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propiedadId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo publicar en MercadoLibre.");
        return;
      }
      setPublicaciones((prev) => [
        data.publicacion,
        ...prev.filter((p) => p.propiedadId !== propiedadId),
      ]);
      setMsg(
        data.simulado
          ? `Publicado en modo prueba (${data.publicacion.externalId}). Cargá MERCADOLIBRE_CLIENT_ID y MERCADOLIBRE_CLIENT_SECRET en .env para publicar en vivo.`
          : `Publicado en MercadoLibre (${data.publicacion.externalId}).`
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="liquid-glass rounded-3xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
              MercadoLibre Inmuebles
            </h2>
            {ml ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--pa-sage-soft)] border border-[var(--pa-sage-border)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-primary)]">
                <CheckCircle2 className="h-3 w-3 text-[var(--pa-sage)]" />
                Conectado ({ml.mlNickname})
                {ml.modo === "simulacion" ? " · Prueba" : ""}
              </span>
            ) : (
              <span className="rounded-full border border-stone-200 px-2.5 py-0.5 text-[11px] text-[var(--ink-muted)]">
                Sin conectar
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            Cada inmobiliaria conecta su propia cuenta OAuth 2.0 (
            <code>developers.mercadolibre.com.ar</code>) con su propio abono.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ml ? (
            <button
              type="button"
              onClick={disconnect}
              className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-rose-600 cursor-pointer"
            >
              <Unplug className="h-3.5 w-3.5" />
              Desconectar
            </button>
          ) : oauthConfigured ? (
            <a
              href="/api/mercadolibre/auth"
              className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              Conectar cuenta MercadoLibre
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <a
              href="/api/mercadolibre/auth?simulate=1"
              className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              Conectar MercadoLibre (modo prueba)
            </a>
          )}
        </div>
      </div>

      {msg && (
        <p className="rounded-2xl bg-[var(--pa-sage-soft)] border border-[var(--pa-sage-border)] px-4 py-2.5 text-xs text-[var(--ink-primary)]">
          {msg}
        </p>
      )}
      {error && (
        <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </p>
      )}

      {ml && (
        <div className="space-y-2.5 pt-2 border-t border-[var(--glass-rim)]">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Propiedades publicadas listas para sincronizar ({publicadas.length})
          </p>
          {publicadas.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              Publicá al menos una propiedad en tu cartera para enviarla a
              MercadoLibre.
            </p>
          ) : (
            <div className="divide-y divide-stone-200/50">
              {publicadas.map((prop) => {
                const pub = publicaciones.find(
                  (p) =>
                    p.propiedadId === prop.id && p.portal === "mercadolibre"
                );
                const busy = busyId === prop.id;
                return (
                  <div
                    key={prop.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--ink-primary)] truncate">
                        {prop.titulo}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {prop.codigo} · {prop.barrio} ·{" "}
                        {formatPrecio(prop.precio, prop.moneda)}
                        {pub?.externalId ? ` · ML: ${pub.externalId}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {pub?.permalink && (
                        <a
                          href={pub.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="liquid-glass inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          Ver aviso
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => publish(prop.id)}
                        className="btn-pa-sage inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                        {pub ? "Actualizar en ML" : "Publicar en ML"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
