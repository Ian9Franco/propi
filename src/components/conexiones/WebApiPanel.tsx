"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Code2, Copy, ExternalLink, Globe } from "lucide-react";

interface Props {
  inmobiliariaNombre: string;
  inmobiliariaSlug: string;
}

/**
 * Muestra la vidriera web lista de la inmobiliaria y el endpoint CORS
 * para alimentar cualquier sitio externo hecho a medida.
 */
export default function WebApiPanel({
  inmobiliariaNombre,
  inmobiliariaSlug,
}: Props) {
  const [copied, setCopied] = useState(false);

  const publicApiPath = `/api/public/${inmobiliariaSlug}/propiedades`;
  const webSnippet = `const res = await fetch("https://TU-DOMINIO.com${publicApiPath}");\nconst { inmobiliaria, propiedades } = await res.json();`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(webSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <section className="liquid-glass rounded-3xl p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-full bg-[var(--pa-accent)] text-[var(--pa-accent-ink)] flex items-center justify-center shrink-0">
            <Globe className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
              Sitio web de {inmobiliariaNombre}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Consumí las propiedades publicadas desde cualquier sitio web
              propio o usá la vidriera lista.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={publicApiPath}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            <Code2 className="h-3.5 w-3.5" />
            Probar JSON
          </a>
          <Link
            href={`/sitio/${inmobiliariaSlug}`}
            target="_blank"
            className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            Abrir sitio web
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="relative rounded-2xl bg-[#1a1815] text-[#EFE8D2] p-4 text-xs font-mono overflow-x-auto">
        <pre>{webSnippet}</pre>
        <button
          type="button"
          onClick={handleCopy}
          className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-[#EFE8D2] hover:bg-white/20 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" />
              Copiado
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copiar
            </>
          )}
        </button>
      </div>
    </section>
  );
}
