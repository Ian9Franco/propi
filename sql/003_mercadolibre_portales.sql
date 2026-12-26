-- =====================================================================
-- 003_mercadolibre_portales.sql
-- Integración OAuth 2.0 con MercadoLibre (cuenta propia de cada inmobiliaria)
-- y tabla unificada de publicaciones en portales externos.
-- =====================================================================

DO $$ BEGIN
  CREATE TYPE portal_externo AS ENUM ('mercadolibre', 'zonaprop', 'argenprop', 'mapaprop');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_publicacion_portal AS ENUM ('pendiente', 'activa', 'pausada', 'cerrada', 'error');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Conexión OAuth 2.0 de MercadoLibre aislada por inmobiliaria
-- Regla de negocio: cada inmobiliaria conecta su propia cuenta y medio de pago.
CREATE TABLE IF NOT EXISTS integraciones_mercadolibre (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inmobiliaria_id UUID NOT NULL UNIQUE REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  ml_user_id TEXT NOT NULL,
  ml_nickname TEXT,
  ml_site_id TEXT NOT NULL DEFAULT 'MLA',
  access_token_enc TEXT NOT NULL,
  refresh_token_enc TEXT NOT NULL,
  scope TEXT,
  expira_en TIMESTAMPTZ NOT NULL,
  conectado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_ml_updated ON integraciones_mercadolibre;
CREATE TRIGGER trg_ml_updated
  BEFORE UPDATE ON integraciones_mercadolibre
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- Sincronización de cada propiedad con portales externos
CREATE TABLE IF NOT EXISTS publicaciones_portales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  propiedad_id UUID NOT NULL REFERENCES propiedades(id) ON DELETE CASCADE,
  portal portal_externo NOT NULL,
  external_id TEXT,
  permalink TEXT,
  categoria_portal TEXT,
  estado estado_publicacion_portal NOT NULL DEFAULT 'pendiente',
  ultimo_sync_en TIMESTAMPTZ,
  ultimo_error TEXT,
  payload_enviado JSONB,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (inmobiliaria_id, propiedad_id, portal)
);

CREATE INDEX IF NOT EXISTS idx_pub_portales_tenant_portal
  ON publicaciones_portales(inmobiliaria_id, portal, estado);
CREATE INDEX IF NOT EXISTS idx_pub_portales_propiedad
  ON publicaciones_portales(propiedad_id);

DROP TRIGGER IF EXISTS trg_pub_portales_updated ON publicaciones_portales;
CREATE TRIGGER trg_pub_portales_updated
  BEFORE UPDATE ON publicaciones_portales
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();
