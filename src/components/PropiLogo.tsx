"use client";

import { PropiAnimatedMark } from "./PropiAnimatedMark";

interface PropiLogoProps {
  tone?: "auto" | "light" | "dark";
  size?: "sm" | "md" | "lg";
  withMark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    mark: "h-6 w-6 rounded-md",
    title: "text-sm leading-none",
    sub: "text-[10px] leading-none mt-0.5",
    gap: "gap-2",
  },
  md: {
    mark: "h-9 w-9 rounded-xl",
    title: "text-xl leading-none",
    sub: "text-[11px] leading-none mt-1",
    gap: "gap-2.5",
  },
  lg: {
    mark: "h-11 w-11 rounded-xl",
    title: "text-2xl leading-none",
    sub: "text-xs leading-none mt-1",
    gap: "gap-3",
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
      ? "text-white/75"
      : tone === "dark"
        ? "text-[#6b1f42]"
        : "text-[var(--ink-muted)]";

  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      {withMark && (
        <PropiAnimatedMark
          className={`${s.mark} ${
            tone === "light" ? "ring-1 ring-white/15" : ""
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
