"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

/**
 * Configuración de autenticación en dos pasos (TOTP RFC 6238) para el usuario
 * autenticado, con códigos de respaldo de un solo uso.
 */
export default function TwoFactorPanel() {
  const [loaded, setLoaded] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [secret, setSecret] = useState("");
  const [uri, setUri] = useState("");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState<string[]>([]);
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/2fa/setup")
      .then((r) => r.json())
      .then((data) => {
        setEnabled(Boolean(data.habilitado));
        setSecret(data.secret ?? "");
        setUri(data.otpauthUri ?? "");
        setRemaining(data.recoveryCodesRestantes ?? 0);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  }

  async function enable2fa(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/2fa/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo activar 2FA.");
        return;
      }
      setEnabled(true);
      setRecovery(data.recoveryCodes ?? []);
      setRemaining((data.recoveryCodes ?? []).length);
      setCode("");
    } finally {
      setBusy(false);
    }
  }

  async function disable2fa() {
    if (!window.confirm("¿Desactivar la autenticación en 2 pasos?")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/2fa/setup", { method: "DELETE" });
      if (res.ok) {
        setEnabled(false);
        setRecovery([]);
        const refresh = await fetch("/api/auth/2fa/setup").then((r) =>
          r.json()
        );
        setSecret(refresh.secret ?? "");
        setUri(refresh.otpauthUri ?? "");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="liquid-glass rounded-3xl p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-full bg-[var(--pa-sage-soft)] text-[var(--pa-sage)] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
              Autenticación en dos pasos (2FA)
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Protegé tu cuenta con códigos de 6 dígitos (Google Authenticator,
              Authy, 1Password o Apple Passwords).
            </p>
          </div>
        </div>

        {loaded && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              enabled
                ? "bg-[var(--pa-sage-soft)] text-[var(--ink-primary)] border border-[var(--pa-sage-border)]"
                : "liquid-glass text-[var(--ink-muted)]"
            }`}
          >
            {enabled ? "Activo" : "Desactivado"}
          </span>
        )}
      </div>

      {!loaded ? (
        <p className="text-xs text-[var(--ink-muted)]">Cargando estado...</p>
      ) : enabled ? (
        <div className="space-y-4">
          <p className="text-xs text-[var(--ink-secondary)]">
            Tu cuenta pide código TOTP en cada inicio de sesión. Códigos de
            respaldo disponibles: <strong>{remaining}</strong>.
          </p>

          {recovery.length > 0 && (
            <div className="rounded-2xl bg-[var(--pa-sage-soft)] border border-[var(--pa-sage-border)] p-4 space-y-2">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                Guardá estos códigos de respaldo (solo se muestran una vez):
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs text-[var(--ink-primary)]">
                {recovery.map((c) => (
                  <span
                    key={c}
                    className="rounded-xl bg-white/70 px-3 py-1.5 text-center"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={disable2fa}
            className="liquid-glass rounded-full px-4 py-2 text-xs font-medium text-rose-600 cursor-pointer"
          >
            Desactivar 2FA
          </button>
        </div>
      ) : (
        <form onSubmit={enable2fa} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-black/[0.04] p-4 space-y-2">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                1. Cargá esta clave en tu app autenticadora
              </p>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 font-mono text-xs text-[var(--ink-primary)]">
                <span className="truncate">{secret}</span>
                <button
                  type="button"
                  onClick={() => copyText("secret", secret)}
                  className="shrink-0 text-[var(--pa-accent)] font-sans font-semibold cursor-pointer"
                >
                  {copiedKey === "secret" ? "Copiada" : "Copiar"}
                </button>
              </div>
              {uri && (
                <button
                  type="button"
                  onClick={() => copyText("uri", uri)}
                  className="text-[11px] text-[var(--ink-muted)] underline cursor-pointer"
                >
                  {copiedKey === "uri"
                    ? "URI otpauth:// copiada"
                    : "Copiar enlace otpauth://"}
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-black/[0.04] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[var(--ink-primary)]">
                2. Ingresá el código de 6 dígitos para activar
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="000000"
                  className="liquid-input flex-1 rounded-full px-4 py-2 text-sm font-mono tracking-widest text-center"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="btn-pa-primary rounded-full px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {busy ? "..." : "Activar"}
                </button>
              </div>
              {error && <p className="text-xs text-rose-600">{error}</p>}
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
