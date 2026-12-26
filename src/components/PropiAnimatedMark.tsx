"use client";

import React, { useEffect, useRef, useState } from "react";

interface PropiAnimatedMarkProps {
  alt?: string;
  className?: string;
  /** Intervalo en ms entre cada reproducción animada (default 4000ms) */
  intervalMs?: number;
  /** Duración visible de la animación antes de volver al estático (default 3000ms) */
  gifDurationMs?: number;
}

const STATIC_PATH = "/marca/propi-mark.jpg";
const ANIMATED_PATH = "/marca/propi-mark.webp";

/**
 * Misma técnica que CompanionLogo (companion_gest):
 * muestra `/marca/propi-mark.jpg` estático (5 KB) y cada 4 segundos reproduce
 * `/marca/propi-mark.webp` (62 KB, descargado una sola vez vía blob URL) sin saltos
 * ni re-descargas. Se pausa automáticamente en pestañas ocultas y con reduced-motion.
 */
export function PropiAnimatedMark({
  alt = "Propi",
  className = "h-10 w-10 rounded-xl",
  intervalMs = 4000,
  gifDurationMs = 3000,
}: PropiAnimatedMarkProps) {
  const [showAnim, setShowAnim] = useState(false);
  const [animBlobUrl, setAnimBlobUrl] = useState<string | null>(null);
  const animRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const controller = new AbortController();
    let objectUrl: string | null = null;

    void (async () => {
      try {
        const response = await fetch(ANIMATED_PATH, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        if (controller.signal.aborted) {
          URL.revokeObjectURL(url);
          return;
        }
        objectUrl = url;
        setAnimBlobUrl(url);
      } catch {
        /* ignore abort / network errors — static mark still renders */
      }
    })();

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  useEffect(() => {
    if (!animBlobUrl) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let hideTimer: number | null = null;
    let interval: number | null = null;

    const playCycle = () => {
      setShowAnim(true);
      hideTimer = window.setTimeout(() => {
        setShowAnim(false);
      }, gifDurationMs);
    };

    const clearTimers = () => {
      if (interval !== null) {
        window.clearInterval(interval);
        interval = null;
      }
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
    };

    const pause = () => {
      clearTimers();
      setShowAnim(false);
    };

    const resume = () => {
      if (interval !== null) return;
      interval = window.setInterval(playCycle, intervalMs + gifDurationMs);
    };

    const onVisibilityChange = () => {
      if (document.hidden) pause();
      else resume();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    if (!document.hidden) resume();

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      pause();
    };
  }, [animBlobUrl, intervalMs, gifDurationMs]);

  useEffect(() => {
    if (!showAnim || !animBlobUrl) return;
    const img = animRef.current;
    if (!img) return;
    img.src = "";
    img.src = animBlobUrl;
  }, [showAnim, animBlobUrl]);

  return (
    <span
      className={`relative inline-block overflow-hidden shrink-0 bg-[#141414] ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={STATIC_PATH}
        alt={alt}
        className="block h-full w-full object-cover"
      />
      {showAnim && animBlobUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={animRef}
          src={animBlobUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full object-cover"
        />
      )}
    </span>
  );
}
