import Link from "next/link";
import { Building2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#f6f7f5]">
      <div className="max-w-sm w-full rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
        <div className="h-11 w-11 rounded-xl bg-slate-900 text-white flex items-center justify-center mx-auto">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-900">
            Página no encontrada
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            El recurso que buscás no existe o no pertenece a tu inmobiliaria.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
