"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Loader2, ShieldCheck } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    nombre: "Gustavo Aldana Propiedades",
    ciudad: "Ituzaingó",
    email: "admin@aldana.com.ar",
    pass: "Aldana2026!",
    badge: "Fuente: CRM nativo",
    color: "bg-emerald-600",
  },
  {
    nombre: "Nardini Propiedades",
    ciudad: "El Palomar",
    email: "admin@nardini.com.ar",
    pass: "Nardini2026!",
    badge: "Mapaprop compatible",
    color: "bg-blue-700",
  },
];

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@aldana.com.ar");
  const [password, setPassword] = useState("Aldana2026!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Error de conexión. Intentá nuevamente.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="h-10 w-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Propi CRM
            </h1>
            <p className="text-xs text-slate-500">
              Acceso aislado por inmobiliaria
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Email de usuario
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              placeholder="usuario@inmobiliaria.com.ar"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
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
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Ingresar al CRM
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            Cada sesión resuelve estrictamente los datos de su{" "}
            <code className="text-slate-700">inmobiliaria_id</code>.
          </span>
        </div>
      </div>

      <div className="bg-white/80 rounded-2xl border border-slate-200/80 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Inmobiliarias demo (Fase 1)
        </p>
        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword(acc.pass);
                setError(null);
              }}
              className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left hover:border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${acc.color}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {acc.nombre}
                  </p>
                  <p className="text-xs text-slate-500">
                    {acc.ciudad} · {acc.email}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-slate-500 shrink-0">
                Usar
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
