import { getPropiedadById, listPropiedades } from "@/lib/db";
import type { Inmobiliaria, Propiedad } from "@/lib/types";
import type { FiltroCatalogo, FuentePropiedades } from "./types";

/**
 * Implementación nativa: lee las propiedades publicadas almacenadas en Propi CRM
 * aisladas estrictamente por inmobiliaria_id.
 */
export class FuentePropiedadesCRM implements FuentePropiedades {
  readonly origen = "crm" as const;

  async listarPublicadas(
    inmobiliaria: Inmobiliaria,
    filtros: FiltroCatalogo = {}
  ): Promise<Propiedad[]> {
    return listPropiedades(inmobiliaria.id, {
      ...filtros,
      estado: "publicada",
    });
  }

  async obtenerPublicada(
    inmobiliaria: Inmobiliaria,
    propiedadId: string
  ): Promise<Propiedad | null> {
    const prop = await getPropiedadById(inmobiliaria.id, propiedadId);
    if (!prop || prop.estado !== "publicada") return null;
    return prop;
  }
}

/**
 * Adaptador preparado para Fase 2: clientes que ya usan Mapaprop Pro+
 * (ej. Nardini Propiedades, ARS 29.900/mes) pueden seguir cargando en Mapaprop
 * y consumirse vía Express API sin obligarlos a migrar.
 */
export class FuentePropiedadesMapaprop implements FuentePropiedades {
  readonly origen = "mapaprop_express" as const;

  async listarPublicadas(
    inmobiliaria: Inmobiliaria,
    _filtros: FiltroCatalogo = {}
  ): Promise<Propiedad[]> {
    const baseUrl = process.env.MAPAPROP_EXPRESS_BASE_URL;
    if (!baseUrl || !inmobiliaria.mapapropAgencyId) {
      throw new Error(
        "Mapaprop Express API no configurada para esta inmobiliaria (Fase 2)."
      );
    }
    throw new Error(
      `Integración Mapaprop Express API preparada para agencyId=${inmobiliaria.mapapropAgencyId}. Pendiente de credenciales comerciales (Fase 2).`
    );
  }

  async obtenerPublicada(
    _inmobiliaria: Inmobiliaria,
    _propiedadId: string
  ): Promise<Propiedad | null> {
    throw new Error("Integración Mapaprop Express API pendiente (Fase 2).");
  }
}

export function obtenerFuentePropiedades(
  inmobiliaria: Inmobiliaria
): FuentePropiedades {
  if (inmobiliaria.fuenteCatalogo === "mapaprop_express") {
    return new FuentePropiedadesMapaprop();
  }
  return new FuentePropiedadesCRM();
}
