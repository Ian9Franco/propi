-- =====================================================================
-- 004_exportaciones_y_sitios.sql
-- Auditoría de exportaciones portables (JSON/CSV/SQL/PDF) y tokens
-- opcionales para sitios web externos que consumen la API de Propi.
-- =====================================================================

-- Registro de exportaciones para portabilidad / migración de CRM o DB
CREATE TABLE IF NOT EXISTS exportaciones_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  formato TEXT NOT NULL CHECK (formato IN ('json', 'csv_propiedades', 'csv_leads', 'sql', 'pdf_ficha', 'pdf_catalogo')),
  cantidad_registros INTEGER NOT NULL DEFAULT 0,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exportaciones_tenant
  ON exportaciones_log(inmobiliaria_id, creado_en DESC);

-- Orígenes permitidos / tokens de lectura para sitios web externos por inmobiliaria
CREATE TABLE IF NOT EXISTS sitios_web_config (
  inmobiliaria_id UUID PRIMARY KEY REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  dominios_permitidos TEXT[] NOT NULL DEFAULT '{}',
  webhook_nueva_consulta TEXT,
  mostrar_precios BOOLEAN NOT NULL DEFAULT TRUE,
  titulo_seo TEXT,
  descripcion_seo TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_sitios_web_updated ON sitios_web_config;
CREATE TRIGGER trg_sitios_web_updated
  BEFORE UPDATE ON sitios_web_config
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- Función helper para exportar todo un tenant en un solo JSON desde Postgres
CREATE OR REPLACE FUNCTION exportar_tenant_json(p_inmobiliaria_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT jsonb_build_object(
    'exportado_en', NOW(),
    'version_esquema', '1.0',
    'inmobiliaria', (
      SELECT to_jsonb(i) FROM inmobiliarias i WHERE i.id = p_inmobiliaria_id
    ),
    'propiedades', COALESCE((
      SELECT jsonb_agg(to_jsonb(p) ORDER BY p.creado_en DESC)
      FROM propiedades p
      WHERE p.inmobiliaria_id = p_inmobiliaria_id
    ), '[]'::jsonb),
    'leads', COALESCE((
      SELECT jsonb_agg(to_jsonb(l) ORDER BY l.creado_en DESC)
      FROM leads l
      WHERE l.inmobiliaria_id = p_inmobiliaria_id
    ), '[]'::jsonb),
    'publicaciones_portales', COALESCE((
      SELECT jsonb_agg(to_jsonb(pp))
      FROM publicaciones_portales pp
      WHERE pp.inmobiliaria_id = p_inmobiliaria_id
    ), '[]'::jsonb)
  );
$$;
