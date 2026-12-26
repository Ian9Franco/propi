"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    nombre: "Gustavo Aldana Propiedades",
    ciudad: "Ituzaingó",
    email: "admin@aldana.com.ar",
    pass: "Aldana2026!",
    color: "bg-[#4A1426]",
  },
  {
    nombre: "Nardini Propiedades",
    ciudad: "El Palomar",
    email: "admin@nardini.com.ar",
    pass: "Nardini2026!",
    color: "bg-[#A09C3E]",
  },
];

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@aldana.com.ar");
  const [password, setPassword] = useState("Aldana2026!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 2FA step state
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "No se pudo iniciar sesión");
        setLoading(false);
        return;
      }

      if (data.requires2fa && data.challengeToken) {
        setChallengeToken(data.challengeToken);
        setLoading(false);
        return;
      }

      router.push("/propiedades");
      router.refresh();
    } catch {
      setError("Error de conexión. Intentá nuevamente.");
      setLoading(false);
    }
  }

  async function handleVerify2fa(e: React.FormEvent) {
    e.preventDefault();
    if (!challengeToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeToken,
          code: twoFactorCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Código inválido");
        setLoading(false);
        return;
      }
      router.push("/propiedades");
      router.refresh();
    } catch {
      setError("Error de conexión al verificar el código.");
      setLoading(false);
    }
  }

  if (challengeToken) {
    return (
      <div className="w-full max-w-md">
        <div className="liquid-glass-strong rounded-3xl p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[var(--pa-accent)] text-[var(--pa-accent-ink)] flex items-center justify-center shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                Verificación en 2 pasos
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Ingresá el código de 6 dígitos de tu app autenticadora
              </p>
            </div>
          </div>

          <form onSubmit={handleVerify2fa} className="space-y-4">
            <div>
              <label
                htmlFor="totp-code"
                className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5"
              >
                Código de verificación o respaldo
              </label>
              <input
                id="totp-code"
                type="text"
                required
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                placeholder="123456"
                className="liquid-input w-full rounded-2xl px-4 py-3 text-center text-xl tracking-[0.35em] font-semibold tabular-nums"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-pa-primary w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Confirmar ingreso
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setChallengeToken(null);
                setTwoFactorCode("");
                setError(null);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] py-1 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver al email y contraseña
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-5">
      <div className="liquid-glass-strong rounded-3xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-full bg-[var(--pa-accent)] text-[var(--pa-accent-ink)] flex items-center justify-center shadow-xs">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Propi
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              by Palo Alto · Acceso a tu cartera
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="liquid-input w-full rounded-2xl px-4 py-2.5 text-sm"
              placeholder="usuario@inmobiliaria.com.ar"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[var(--ink-secondary)] mb-1.5"
            >
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="liquid-input w-full rounded-2xl px-4 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-pa-primary w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Ver mi cartera
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <Lock className="h-3.5 w-3.5 text-[var(--pa-sage)] shrink-0" />
          <span>Datos aislados por inmobiliaria · Compatible con 2FA.</span>
        </div>
      </div>

      <div className="liquid-glass rounded-3xl p-5">
        <p className="text-xs font-medium text-[var(--ink-muted)] mb-3">
          Probar con una inmobiliaria de ejemplo
        </p>
        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.pass);
                setError(null);
              }}
              className="liquid-glass-card w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`mono-badge h-2.5 w-2.5 rounded-full shrink-0 ${acc.color}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--ink-primary)] truncate">
                    {acc.nombre}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {acc.ciudad} · {acc.email}
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-[var(--ink-secondary)] shrink-0">
                Elegir
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
