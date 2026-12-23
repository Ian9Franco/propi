import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { getInmobiliariaById } from "@/lib/db";

export default async function IntegracionesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const inmobiliaria = await getInmobiliariaById(session.inmobiliariaId);
  if (!inmobiliaria) redirect("/login");

  const publicApiPath = `/api/public/${inmobiliaria.slug}/propiedades`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Integraciones y API pública
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Capa desacoplada <code className="text-slate-700">FuentePropiedades</code>{" "}
          y hoja de ruta de portales para {inmobiliaria.nombre}.
        </p>
      </div>

      {/* Endpoint activo */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 space-y-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Code2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Endpoint público de lectura (Fase 1 activo)
              </h2>
              <p className="text-xs text-slate-600">
                Expone únicamente propiedades en estado <strong>publicada</strong>{" "}
                con CORS habilitado.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={publicApiPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50"
            >
              Probar JSON
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              href={`/sitio/${inmobiliaria.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
            >
              Ver catálogo web
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900 text-emerald-300 px-4 py-3 text-xs font-mono overflow-x-auto">
          GET {publicApiPath}?operacion=venta&amp;barrio=centro&amp;moneda=USD
        </div>

        <p className="text-xs text-slate-600">
          Fuente actual configurada:{" "}
          <strong className="text-slate-900">
            {inmobiliaria.fuenteCatalogo === "crm"
              ? "CRM nativo (Propi)"
              : "Mapaprop Express API"}
          </strong>
          {inmobiliaria.mapapropAgencyId
            ? ` · ID Mapaprop registrado: ${inmobiliaria.mapapropAgencyId}`
            : ""}
        </p>
      </section>

      {/* Estrategia Fase 2 */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Portales pagos (Fase 2 — diferida para no frenar el MVP)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Los abonos de portales pagos los contrata y paga cada inmobiliaria
            directamente a cada plataforma con sus propias cuentas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                MercadoLibre
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-medium text-sky-700">
                <Clock className="h-3 w-3" />
                Próxima (Fase 2)
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Primera integración directa viable desde el CRM: API REST pública,
              OAuth 2.0 y documentación abierta en{" "}
              <code className="text-slate-800">
                developers.mercadolibre.com.ar
              </code>
              .
            </p>
            <p className="text-[11px] text-slate-500">
              Cuenta y facturación a nombre de {inmobiliaria.nombre}.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Zonaprop / Argenprop
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-600">
                Diferida (Fase 2)
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sin portal de desarrolladores abierto: requieren homologación
              comercial y mapeo de barrios/atributos. Opciones previstas: feeds
              XML propios o conexión única a Mapaprop Property API para
              plataformas.
            </p>
            <p className="text-[11px] text-slate-500">
              Sin abrir un plan individual de Mapaprop a cada cliente.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Mapaprop Express API
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                Adapter listo
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Clientes que ya pagan Mapaprop Pro+ (ej. ARS 29.900/mes) pueden
              seguir cargando allí y consumirse mediante{" "}
              <code>FuentePropiedadesMapaprop</code> sin obligarlos a migrar.
            </p>
            <p className="text-[11px] text-slate-500">
              {inmobiliaria.mapapropAgencyId
                ? `Preparado para agencyId: ${inmobiliaria.mapapropAgencyId}`
                : "Sin agencyId asociado actualmente."}
            </p>
          </div>
        </div>
      </section>

      {/* Reglas del negocio */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 flex items-start gap-3.5">
        <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-xs text-slate-600">
          <h3 className="text-sm font-semibold text-slate-900">
            Reglas de titularidad y facturación
          </h3>
          <p>
            Todas las cuentas externas (portales, dominios, línea de WhatsApp y
            medios de pago) quedan siempre a nombre y email de cada inmobiliaria.
          </p>
          <p>
            Monetización del CRM: setup inicial + abono mensual por inmobiliaria
            (independiente de cualquier costo de portales). Referencia actual:{" "}
            <strong className="text-slate-800">
              Setup $ {new Intl.NumberFormat("es-AR").format(inmobiliaria.setupInicialArs)}
            </strong>{" "}
            ·{" "}
            <strong className="text-slate-800">
              Abono $ {new Intl.NumberFormat("es-AR").format(inmobiliaria.planMensualArs)}/mes
            </strong>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
