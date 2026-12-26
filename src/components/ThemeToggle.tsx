"use client";

import { useEffect, useState } from "react";
import { Moon, Sparkles, Sun } from "lucide-react";

export type ThemeMode = "auto" | "day" | "night";

const STORAGE_KEY = "propi-theme-mode";

function shouldBeNightNow(): boolean {
  if (typeof window === "undefined") return false;
  const hour = new Date().getHours();
  const isNightHour = hour >= 19 || hour < 7;
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return isNightHour || prefersDark;
}

function applyTheme(mode: ThemeMode): boolean {
  if (typeof document === "undefined") return false;
  const isNight = mode === "night" || (mode === "auto" && shouldBeNightNow());
  document.documentElement.classList.toggle("night-mono", isNight);
  return isNight;
}

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<ThemeMode>("auto");
  const [isNightActive, setIsNightActive] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ?? "auto";
    const valid: ThemeMode =
      saved === "day" || saved === "night" || saved === "auto" ? saved : "auto";
    setMode(valid);
    setIsNightActive(applyTheme(valid));

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleAutoCheck = () => {
      const current = (localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ?? "auto";
      if (current === "auto") {
        setIsNightActive(applyTheme("auto"));
      }
    };

    media.addEventListener("change", handleAutoCheck);
    const interval = window.setInterval(handleAutoCheck, 60_000);

    return () => {
      media.removeEventListener("change", handleAutoCheck);
      window.clearInterval(interval);
    };
  }, []);

  function cycleMode() {
    const next: ThemeMode =
      mode === "auto" ? "night" : mode === "night" ? "day" : "auto";
    setMode(next);
    localStorage.setItem(STORAGE_KEY, next);
    setIsNightActive(applyTheme(next));
  }

  const label =
    mode === "auto"
      ? isNightActive
        ? "Auto · Noche"
        : "Auto · Día"
      : mode === "night"
      ? "Noche mono"
      : "Palo Alto";

  const title =
    mode === "auto"
      ? "Modo automático según horario/sistema (clic para cambiar)"
      : mode === "night"
      ? "Modo nocturno monocromático (clic para cambiar)"
      : "Modo día Palo Alto (clic para cambiar)";

  return (
    <button
      type="button"
      onClick={cycleMode}
      title={title}
      aria-label={title}
      className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shrink-0"
    >
      {mode === "auto" ? (
        <Sparkles className="h-3.5 w-3.5 text-[var(--pa-accent)]" />
      ) : mode === "night" ? (
        <Moon className="h-3.5 w-3.5" />
      ) : (
        <Sun className="h-3.5 w-3.5 text-[var(--pa-accent)]" />
      )}
      {!compact && <span className="hidden sm:inline">{label}</span>}
    </button>
  );
}
