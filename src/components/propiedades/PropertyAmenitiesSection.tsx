"use client";

import { useState } from "react";
import { AMENITIES_SUGERIDOS } from "@/lib/format";

interface Props {
  amenities: string[];
  onChange: (next: string[]) => void;
}

/**
 * Selector de amenities sugeridos y personalizados en formato pills.
 */
export default function PropertyAmenitiesSection({ amenities, onChange }: Props) {
  const [customAmenity, setCustomAmenity] = useState("");

  function toggleAmenity(item: string) {
    onChange(
      amenities.includes(item)
        ? amenities.filter((a) => a !== item)
        : [...amenities, item]
    );
  }

  function addCustomAmenity() {
    const clean = customAmenity.trim();
    if (!clean) return;
    if (!amenities.includes(clean)) {
      onChange([...amenities, clean]);
    }
    setCustomAmenity("");
  }

  return (
    <section className="liquid-glass rounded-3xl p-6 space-y-3">
      <h2 className="text-base font-semibold text-[var(--ink-primary)]">
        Destacados / Amenities
      </h2>
      <div className="flex flex-wrap gap-1.5">
        {AMENITIES_SUGERIDOS.map((item) => {
          const active = amenities.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggleAmenity(item)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--pa-sage-soft)] border-[var(--pa-sage-border)] text-[var(--ink-primary)]"
                  : "liquid-glass text-[var(--ink-secondary)]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2 pt-2">
        <input
          value={customAmenity}
          onChange={(e) => setCustomAmenity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustomAmenity();
            }
          }}
          placeholder="Agregar otro..."
          className="liquid-input flex-1 rounded-full px-3.5 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={addCustomAmenity}
          className="liquid-glass rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
        >
          Sumar
        </button>
      </div>
    </section>
  );
}
