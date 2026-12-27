"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  ExternalLink,
  Globe,
  Home,
  LogOut,
  MessageCircle,
  Plug,
  Plus,
} from "lucide-react";
import type { SessionPayload } from "@/lib/types";
import PropiLogo from "./PropiLogo";
import ThemeToggle from "./ThemeToggle";

interface Props {
  session: SessionPayload;
  colorMarca: string;
  ciudad: string;
  sitioUrl?: string;
  consultasSinResponder: number;
  children: React.ReactNode;
}

export default function CrmShell({
  session,
  colorMarca,
  ciudad,
  sitioUrl,
  consultasSinResponder,
  children,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const siteHref = sitioUrl?.trim() || `/sitio/${session.inmobiliariaSlug}`;
  const isExternalSite = Boolean(sitioUrl?.trim());
  const siteLabel = isExternalSite ? "Mi sitio web" : "Mi vidriera";

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const initials = session.nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const isPropiedades =
    pathname === "/propiedades" || pathname.startsWith("/propiedades/");
  const isConsultas = pathname === "/leads" || pathname.startsWith("/leads/");
  const isWebLive =
    pathname === "/web-supabase" || pathname.startsWith("/web-supabase/");
  const isConexiones =
    pathname === "/integraciones" || pathname.startsWith("/integraciones/");

  return (
    <div className="min-h-screen flex flex-col">
      {/* Floating Liquid Glass Navigation Bar */}
      <div className="sticky top-2.5 sm:top-3 z-30 w-full px-3 sm:px-6 lg:px-8">
        <header className="max-w-7xl mx-auto liquid-glass-strong rounded-full px-3 sm:px-5 h-14 sm:h-15 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand: Agency primary + Propi subtle secondary */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/propiedades"
              className="flex items-center gap-2.5 min-w-0 group"
            >
              <div
                className="brand-mark h-10 w-10 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm ring-1 ring-black/5 transition-transform group-hover:scale-[1.04]"
                style={{ backgroundColor: colorMarca }}
              >
                <Building2 className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0 hidden sm:block">
                <p className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)] truncate leading-tight">
                  {session.inmobiliariaNombre}
                </p>
                <p className="text-[11px] text-[var(--ink-muted)] truncate leading-tight mt-0.5">
                  {ciudad}
                </p>
              </div>
            </Link>

            <span
              aria-hidden="true"
              className="hidden xl:block h-6 w-px bg-[var(--glass-rim)] shrink-0"
            />
            <div className="hidden xl:flex items-center shrink-0 opacity-90 hover:opacity-100 transition-opacity">
              <PropiLogo tone="auto" size="xs" />
            </div>
          </div>

          {/* Center pill tabs (desktop) */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-black/[0.04] dark:bg-white/[0.05] p-1">
            <Link
              href="/propiedades"
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                isPropiedades
                  ? "liquid-glass text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Home className="h-4 w-4" />
              Propiedades
            </Link>

            <Link
              href="/leads"
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                isConsultas
                  ? "liquid-glass text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              Consultas
              {consultasSinResponder > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[var(--pa-accent)] text-[var(--pa-accent-ink)] text-[11px] font-semibold tabular-nums">
                  {consultasSinResponder}
                </span>
              )}
            </Link>

            <Link
              href="/web-supabase"
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                isWebLive
                  ? "liquid-glass text-[var(--ink-primary)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Globe className="h-4 w-4" />
              Web
            </Link>

            <a
              href={siteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
            >
              {siteLabel}
              <ExternalLink className="h-3.5 w-3.5 opacity-60" />
            </a>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />

            <Link
              href="/propiedades/nueva"
              className="btn-pa-primary inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">Subir propiedad</span>
              <span className="xl:hidden">Subir</span>
            </Link>

            {/* Compact user menu */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="liquid-glass inline-flex items-center gap-1.5 rounded-full pl-1 pr-2 py-1 transition-all cursor-pointer"
                aria-label="Menú de cuenta"
              >
                <span
                  className="brand-mark h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold text-white"
                  style={{ backgroundColor: colorMarca }}
                >
                  {initials || "IN"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2.5 w-60 rounded-3xl liquid-glass-strong py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-stone-200/60">
                    <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                      {session.nombre}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] truncate">
                      {session.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <a
                      href={siteHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-black/[0.04] transition-colors"
                    >
                      <span>{isExternalSite ? "Ir a mi sitio web" : "Ver mi vidriera web"}</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                    </a>

                    <Link
                      href="/web-supabase"
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-black/[0.04] transition-colors ${
                        isWebLive
                          ? "text-[var(--ink-primary)] font-medium"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      <Globe className="h-4 w-4 opacity-60" />
                      Web en vivo (Supabase)
                    </Link>

                    <Link
                      href="/integraciones"
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-black/[0.04] transition-colors ${
                        isConexiones
                          ? "text-[var(--ink-primary)] font-medium"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      <Plug className="h-4 w-4 opacity-60" />
                      Portales y conexiones
                    </Link>
                  </div>

                  <div className="pt-1 border-t border-stone-200/60">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-black/[0.04] transition-colors cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Salir
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
      </div>

      {/* Main content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8 pb-8">
        {children}
      </main>

      {/* Subtle ecosystem footer */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 md:pb-8">
        <div className="border-t border-[var(--glass-rim)] pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[var(--ink-muted)]">
          <PropiLogo tone="auto" size="sm" />
          <p>
            Parte de{" "}
            <span className="font-medium text-[var(--ink-secondary)]">
              Companion
            </span>
          </p>
        </div>
      </footer>

      {/* Mobile floating Liquid Glass bottom dock */}
      <div className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-30">
        <nav className="liquid-glass-strong rounded-full px-1.5 py-1.5">
          <div className="grid grid-cols-4 gap-0.5">
            <Link
              href="/propiedades"
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full text-[10px] font-medium transition-colors ${
                isPropiedades
                  ? "text-[var(--pa-accent)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <Home className="h-4.5 w-4.5" />
              Propiedades
            </Link>

            <Link
              href="/leads"
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full text-[10px] font-medium transition-colors ${
                isConsultas
                  ? "text-[var(--pa-accent)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <div className="relative">
                <MessageCircle className="h-4.5 w-4.5" />
                {consultasSinResponder > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--pa-accent)] text-[var(--pa-accent-ink)] text-[9px] font-semibold flex items-center justify-center">
                    {consultasSinResponder}
                  </span>
                )}
              </div>
              Consultas
            </Link>

            <Link
              href="/web-supabase"
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full text-[10px] font-medium transition-colors ${
                isWebLive
                  ? "text-[var(--pa-accent)]"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              <Globe className="h-4.5 w-4.5" />
              Publicar
            </Link>

            <a
              href={siteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-full text-[10px] font-medium text-[var(--ink-muted)]"
            >
              <ExternalLink className="h-4.5 w-4.5" />
              {isExternalSite ? "Mi sitio" : "Vidriera"}
            </a>
          </div>
        </nav>
      </div>
    </div>
  );
}
