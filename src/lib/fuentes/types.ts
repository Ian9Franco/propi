import type {
  Inmobiliaria,
  Moneda,
  Propiedad,
  TipoInmueble,
  TipoOperacion,
} from "@/lib/types";

export interface FiltroCatalogo {
  operacion?: TipoOperacion;
  tipo?: TipoInmueble;
  barrio?: string;
  moneda?: Moneda;
  precioMin?: number;
  precioMax?: number;
  ambientesMin?: number;
  q?: string;
}

/**
 * Capa desacoplada para exponer el catálogo de propiedades de cada inmobiliaria.
 * Permite que un sitio web público consuma el catálogo de forma uniforme,
 * ya sea desde el CRM nativo (Propi) o desde una fuente externa en el futuro
 * (por ejemplo, Express API de Mapaprop para clientes que ya pagan Pro+).
 */
export interface FuentePropiedades {
  readonly origen: "crm" | "mapaprop_express";
  listarPublicadas(
    inmobiliaria: Inmobiliaria,
    filtros?: FiltroCatalogo
  ): Promise<Propiedad[]>;
  obtenerPublicada(
    inmobiliaria: Inmobiliaria,
    propiedadId: string
  ): Promise<Propiedad | null>;
}
