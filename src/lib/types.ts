export type RolUsuario = "admin" | "agente";

export type EstadoPropiedad =
  | "borrador"
  | "publicada"
  | "reservada"
  | "vendida"
  | "alquilada";

export type TipoOperacion = "venta" | "alquiler" | "temporario";

export type TipoInmueble =
  | "casa"
  | "departamento"
  | "ph"
  | "terreno"
  | "local"
  | "oficina"
  | "cochera"
  | "quinta";

export type Moneda = "USD" | "ARS";

export type CanalLead =
  | "web"
  | "whatsapp"
  | "mercadolibre"
  | "zonaprop"
  | "argenprop"
  | "instagram"
  | "referido"
  | "otro";

export type EstadoLead =
  | "nuevo"
  | "contactado"
  | "visita_agendada"
  | "en_negociacion"
  | "cerrado"
  | "descartado";

export type FuenteCatalogo = "crm" | "mapaprop_express";

export interface FotoPropiedad {
  id: string;
  url: string;
  alt: string;
  orden: number;
  portada: boolean;
}

export interface Inmobiliaria {
  id: string;
  slug: string;
  nombre: string;
  razonSocial?: string;
  cuit?: string;
  ciudad: string;
  provincia: string;
  direccion?: string;
  telefono: string;
  whatsapp: string;
  email: string;
  colorMarca: string;
  /** URL del sitio web externo de la inmobiliaria (si tiene sitio propio). */
  sitioUrl?: string;
  fuenteCatalogo: FuenteCatalogo;
  mapapropAgencyId?: string;
  planMensualArs: number;
  setupInicialArs: number;
  activa: boolean;
  creadoEn: string;
  actualizadoEn: string;
}

export interface Usuario {
  id: string;
  inmobiliariaId: string;
  nombre: string;
  email: string;
  passwordHash: string;
  rol: RolUsuario;
  telefono?: string;
  mfaHabilitado?: boolean;
  mfaSecret?: string | null;
  mfaRecoveryCodes?: string[];
  activo: boolean;
  creadoEn: string;
}

export type UsuarioPublico = Omit<
  Usuario,
  "passwordHash" | "mfaSecret" | "mfaRecoveryCodes"
>;

export interface Propiedad {
  id: string;
  inmobiliariaId: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  estado: EstadoPropiedad;
  operacion: TipoOperacion;
  tipo: TipoInmueble;
  precio: number;
  moneda: Moneda;
  expensasArs?: number | null;
  ubicacion: string;
  barrio: string;
  ciudad: string;
  provincia: string;
  ambientes: number;
  dormitorios: number;
  banos: number;
  cocheras: number;
  superficieTotalM2: number;
  superficieCubiertaM2: number;
  amenities: string[];
  fotos: FotoPropiedad[];
  destacada: boolean;
  creadoPor?: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface NotaSeguimiento {
  id: string;
  texto: string;
  autorNombre: string;
  creadoEn: string;
}

export interface Lead {
  id: string;
  inmobiliariaId: string;
  propiedadId?: string | null;
  nombre: string;
  email?: string | null;
  telefono: string;
  canal: CanalLead;
  estado: EstadoLead;
  mensajeInicial: string;
  notas: string;
  historial: NotaSeguimiento[];
  asignadoA?: string | null;
  ultimoContactoEn?: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface LeadEnriquecido extends Lead {
  propiedadTitulo?: string | null;
  propiedadCodigo?: string | null;
  propiedadOperacion?: TipoOperacion | null;
  propiedadPrecio?: number | null;
  propiedadMoneda?: Moneda | null;
}

export type PortalExterno =
  | "mercadolibre"
  | "zonaprop"
  | "argenprop"
  | "mapaprop";

export type EstadoPublicacionPortal =
  | "pendiente"
  | "activa"
  | "pausada"
  | "cerrada"
  | "error";

export interface IntegracionMercadoLibre {
  inmobiliariaId: string;
  mlUserId: string;
  mlNickname: string;
  mlSiteId: string;
  accessToken: string;
  refreshToken: string;
  expiraEn: string;
  modo: "oauth" | "simulacion";
  activa: boolean;
  actualizadoEn: string;
}

export interface PublicacionPortal {
  id: string;
  inmobiliariaId: string;
  propiedadId: string;
  portal: PortalExterno;
  externalId: string;
  permalink: string;
  categoriaPortal: string;
  estado: EstadoPublicacionPortal;
  ultimoSyncEn: string;
  ultimoError?: string | null;
}

export interface SessionPayload {
  userId: string;
  inmobiliariaId: string;
  inmobiliariaSlug: string;
  inmobiliariaNombre: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
  exp: number;
}
