/**
 * Punto de entrada de la capa de datos de Propi.
 * Re-exporta módulos separados por dominio (tenants, propiedades, leads, portales)
 * manteniendo compatibilidad de imports (`@/lib/db`).
 */
export { getDatabaseMode } from "./db/store";
export {
  consumeUsuarioRecoveryCode,
  findUsuarioByEmail,
  findUsuarioById,
  getInmobiliariaById,
  getInmobiliariaBySlug,
  listInmobiliariasPublicas,
  listUsuariosByInmobiliaria,
  updateUsuarioMfa,
} from "./db/tenants";
export {
  createPropiedad,
  deletePropiedad,
  getPropiedadById,
  listPropiedades,
  updatePropiedad,
  type CrearPropiedadInput,
  type PropiedadFilters,
} from "./db/propiedades";
export {
  createLead,
  deleteLead,
  getDashboardStats,
  getLeadById,
  listLeads,
  updateLead,
  type CrearLeadInput,
  type LeadFilters,
} from "./db/leads";
export {
  deleteMercadoLibreIntegration,
  getMercadoLibreIntegration,
  listPublicacionesPortales,
  saveMercadoLibreIntegration,
  upsertPublicacionPortal,
} from "./db/portales";
