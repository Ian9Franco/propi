"use client";

import type { PublicacionPortal } from "@/lib/types";
import ExportDataPanel from "./conexiones/ExportDataPanel";
import MercadoLibrePanel, {
  type PropiedadResumen,
  type SafeMercadoLibreIntegration,
} from "./conexiones/MercadoLibrePanel";
import TwoFactorPanel from "./conexiones/TwoFactorPanel";
import WebApiPanel from "./conexiones/WebApiPanel";

interface Props {
  inmobiliariaNombre: string;
  inmobiliariaSlug: string;
  publicadas: PropiedadResumen[];
  oauthConfigured: boolean;
  initialMl: SafeMercadoLibreIntegration | null;
  initialPublicaciones: PublicacionPortal[];
}

/**
 * Hub de integraciones, sitio web público, portabilidad de datos y 2FA.
 */
export default function ConexionesHubClient({
  inmobiliariaNombre,
  inmobiliariaSlug,
  publicadas,
  oauthConfigured,
  initialMl,
  initialPublicaciones,
}: Props) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Portales, sitio web y seguridad
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-1">
          Conectá MercadoLibre, alimentá el sitio web de {inmobiliariaNombre},
          exportá tus datos o activá el segundo factor (2FA).
        </p>
      </div>

      <MercadoLibrePanel
        publicadas={publicadas}
        oauthConfigured={oauthConfigured}
        initialMl={initialMl}
        initialPublicaciones={initialPublicaciones}
      />

      <WebApiPanel
        inmobiliariaNombre={inmobiliariaNombre}
        inmobiliariaSlug={inmobiliariaSlug}
      />

      <ExportDataPanel inmobiliariaNombre={inmobiliariaNombre} />

      <TwoFactorPanel />
    </div>
  );
}
