"use client";

import { Printer } from "lucide-react";

export default function PrintPdfButton({ label = "Guardar como PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-pa-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium cursor-pointer print:hidden"
    >
      <Printer className="h-4 w-4" />
      {label}
    </button>
  );
}
