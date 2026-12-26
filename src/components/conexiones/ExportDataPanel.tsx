"use client";

import Link from "next/link";
import { Database, Download, FileSpreadsheet, FileText } from "lucide-react";

interface Props {
  inmobiliariaNombre: string;
}

/**
 * Accesos de exportación portable (JSON, CSV, SQL) y catálogo PDF
 * estrictamente aislados al tenant autenticado.
 */
export default function ExportDataPanel({ inmobiliariaNombre }: Props) {
  return (
    <section className="liquid-glass rounded-3xl p-6 space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
          Exportación y PDFs (sin lock-in)
        </h2>
        <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
          Descargá toda la información de {inmobiliariaNombre} para migrar de
          CRM o base de datos, o generá catálogos en PDF.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <a
          href="/api/export?format=json"
          className="liquid-glass-card rounded-2xl p-4 flex flex-col gap-2"
        >
          <Download className="h-5 w-5 text-[var(--pa-accent)]" />
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            Backup JSON
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Todo tu tenant portable en un archivo
          </p>
        </a>

        <a
          href="/api/export?format=csv&entity=propiedades"
          className="liquid-glass-card rounded-2xl p-4 flex flex-col gap-2"
        >
          <FileSpreadsheet className="h-5 w-5 text-[var(--pa-sage)]" />
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            Propiedades CSV
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Compatible con Excel y Google Sheets
          </p>
        </a>

        <a
          href="/api/export?format=csv&entity=leads"
          className="liquid-glass-card rounded-2xl p-4 flex flex-col gap-2"
        >
          <FileSpreadsheet className="h-5 w-5 text-[var(--pa-sage)]" />
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            Consultas CSV
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Lista completa de interesados
          </p>
        </a>

        <a
          href="/api/export?format=sql"
          className="liquid-glass-card rounded-2xl p-4 flex flex-col gap-2"
        >
          <Database className="h-5 w-5 text-[var(--pa-accent)]" />
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            Dump SQL
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Inserts listos para PostgreSQL
          </p>
        </a>

        <Link
          href="/propiedades/catalogo-pdf"
          target="_blank"
          className="liquid-glass-card rounded-2xl p-4 flex flex-col gap-2"
        >
          <FileText className="h-5 w-5 text-[var(--pa-accent)]" />
          <p className="text-sm font-semibold text-[var(--ink-primary)]">
            Catálogo PDF
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Armado en A4 listo para imprimir
          </p>
        </Link>
      </div>
    </section>
  );
}
