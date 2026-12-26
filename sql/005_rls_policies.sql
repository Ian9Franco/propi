-- =====================================================================
-- 005_rls_policies.sql
-- Row Level Security (RLS) estricto por inmobiliaria_id.
-- Cada request autenticado en Postgres debe ejecutar dentro de su
-- transacción:
--   SELECT set_config('app.current_inmobiliaria_id', '<uuid>', true);
-- =====================================================================

CREATE OR REPLACE FUNCTION current_inmobiliaria_id()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('app.current_inmobiliaria_id', true), '')::uuid;
$$;

-- Habilitar RLS en todas las tablas multi-tenant
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE propiedades ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios_mfa ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_desafios_2fa ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones_auditoria ENABLE ROW LEVEL SECURITY;
ALTER TABLE integraciones_mercadolibre ENABLE ROW LEVEL SECURITY;
ALTER TABLE publicaciones_portales ENABLE ROW LEVEL SECURITY;
ALTER TABLE exportaciones_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE sitios_web_config ENABLE ROW LEVEL SECURITY;

-- Políticas de aislamiento estricto (SELECT / INSERT / UPDATE / DELETE)
DROP POLICY IF EXISTS aislamiento_usuarios ON usuarios;
CREATE POLICY aislamiento_usuarios ON usuarios
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_propiedades ON propiedades;
CREATE POLICY aislamiento_propiedades ON propiedades
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

-- Lectura pública exclusiva para propiedades en estado 'publicada' (sitios web)
DROP POLICY IF EXISTS lectura_publica_propiedades ON propiedades;
CREATE POLICY lectura_publica_propiedades ON propiedades
  FOR SELECT
  USING (estado = 'publicada');

DROP POLICY IF EXISTS aislamiento_leads ON leads;
CREATE POLICY aislamiento_leads ON leads
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_usuarios_mfa ON usuarios_mfa;
CREATE POLICY aislamiento_usuarios_mfa ON usuarios_mfa
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_desafios_2fa ON auth_desafios_2fa;
CREATE POLICY aislamiento_desafios_2fa ON auth_desafios_2fa
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_auditoria ON sesiones_auditoria;
CREATE POLICY aislamiento_auditoria ON sesiones_auditoria
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_ml ON integraciones_mercadolibre;
CREATE POLICY aislamiento_ml ON integraciones_mercadolibre
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_pub_portales ON publicaciones_portales;
CREATE POLICY aislamiento_pub_portales ON publicaciones_portales
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_exportaciones ON exportaciones_log;
CREATE POLICY aislamiento_exportaciones ON exportaciones_log
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));

DROP POLICY IF EXISTS aislamiento_sitios_web ON sitios_web_config;
CREATE POLICY aislamiento_sitios_web ON sitios_web_config
  USING (inmobiliaria_id = (SELECT current_inmobiliaria_id()))
  WITH CHECK (inmobiliaria_id = (SELECT current_inmobiliaria_id()));
