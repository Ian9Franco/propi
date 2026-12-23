"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plug,
  X,
} from "lucide-react";
import type { SessionPayload } from "@/lib/types";

interface Props {
  session: SessionPayload;
  colorMarca: string;
  ciudad: string;
  dbMode: "postgres" | "local-json";
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Resumen", icon: LayoutDashboard },
  { href: "/propiedades", label: "Propiedades", icon: Home },
  { href: "/leads", label: "Leads", icon: MessageSquare },
  { href: "/integraciones", label: "Integraciones", icon: Plug },
];

export default function CrmShell({
  session,
  colorMarca,
  ciudad,
  dbMode,
  children,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: colorMarca }}
          >
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {session.inmobiliariaNombre}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {ciudad} · Propi CRM
            </p>
          </div>
        </Link>
        <button
          type="button"
          className="lg:hidden p-1 text-slate-400 hover:text-white"
          onClick={() => setMobileOpen(false)}
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-800">
          <Link
            href={`/sitio/${session.inmobiliariaSlug}`}
            target="_blank"
            className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-emerald-300 hover:bg-emerald-500/10 transition-colors"
          >
            <span>Ver catálogo público</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </Link>
        </div>
      </nav>

      <div className="px-4 py-4 border-t border-slate-800 space-y-3">
        <div className="rounded-xl bg-slate-800/70 px-3 py-2.5 text-xs">
          <p className="font-medium text-white truncate">{session.nombre}</p>
          <p className="text-slate-400 truncate">
            {session.rol === "admin" ? "Administrador" : "Agente"} ·{" "}
            {session.email}
          </p>
          <p className="mt-1.5 text-[10px] uppercase tracking-wider text-slate-400">
            DB: {dbMode === "postgres" ? "PostgreSQL" : "Local JSON (Demo)"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-slate-900 truncate">
            {session.inmobiliariaNombre}
          </span>
          <span className="w-8" />
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
