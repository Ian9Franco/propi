"use client";

import { PropiAnimatedMark } from "./PropiAnimatedMark";

interface PropiLogoProps {
  tone?: "auto" | "light" | "dark";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  withMark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: {
    mark: "h-6 w-6 rounded-md",
    title: "text-[13px] leading-[1.22]",
    sub: "text-[9px] leading-tight mt-[1px]",
    gap: "gap-2",
  },
  sm: {
    mark: "h-8 w-8 rounded-lg",
    title: "text-base leading-[1.22]",
    sub: "text-[10px] leading-tight mt-[2px]",
    gap: "gap-2.5",
  },
  md: {
    mark: "h-10 w-10 rounded-xl",
    title: "text-xl leading-[1.22]",
    sub: "text-[11px] leading-tight mt-[2px]",
    gap: "gap-3",
  },
  lg: {
    mark: "h-12 w-12 rounded-xl",
    title: "text-2xl leading-[1.22]",
    sub: "text-[11px] leading-tight mt-[3px]",
    gap: "gap-3.5",
  },
  xl: {
    mark: "h-14 w-14 rounded-2xl",
    title: "text-3xl leading-[1.22]",
    sub: "text-xs leading-tight mt-[4px]",
    gap: "gap-4",
  },
};

export default function PropiLogo({
  tone = "auto",
  size = "md",
  withMark = true,
  className = "",
}: PropiLogoProps) {
  const s = SIZE_MAP[size];

  const titleColor =
    tone === "light"
      ? "text-white"
      : tone === "dark"
        ? "text-[#2a0b15]"
        : "text-[var(--ink-primary)]";

  const subColor =
    tone === "light"
      ? "text-white/80"
      : tone === "dark"
        ? "text-[#6b1f42]"
        : "text-[var(--ink-muted)]";

  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      {withMark && (
        <PropiAnimatedMark
          className={`${s.mark} shadow-sm ${
            tone === "light"
              ? "ring-1 ring-white/25"
              : "ring-1 ring-black/10"
          }`}
        />
      )}
      <span className="inline-flex flex-col font-[family-name:var(--font-brand)]">
        <span
          className={`font-semibold tracking-[-0.03em] lowercase ${s.title} ${titleColor}`}
        >
          propi
        </span>
        <span className={`font-normal tracking-[0.01em] lowercase ${s.sub} ${subColor}`}>
          by <strong className="font-semibold">palo alto</strong>
        </span>
      </span>
    </span>
  );
}
