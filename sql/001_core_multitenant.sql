-- =====================================================================
-- 001_core_multitenant.sql
-- Propi (by Palo Alto / Familia Companion)
-- Esquema base multi-tenant para PostgreSQL (Supabase / Neon)
-- Aislamiento estricto por inmobiliaria_id
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Función reutilizable para actualizar timestamps
CREATE OR REPLACE FUNCTION set_actualizado_en()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$;

-- Enumeraciones de dominio
DO $$ BEGIN
  CREATE TYPE rol_usuario AS ENUM ('admin', 'agente');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_propiedad AS ENUM ('borrador', 'publicada', 'reservada', 'vendida', 'alquilada');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_operacion AS ENUM ('venta', 'alquiler', 'temporario');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tipo_inmueble AS ENUM ('casa', 'departamento', 'ph', 'terreno', 'local', 'oficina', 'cochera', 'quinta');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE moneda AS ENUM ('USD', 'ARS');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE canal_lead AS ENUM ('web', 'whatsapp', 'mercadolibre', 'zonaprop', 'argenprop', 'instagram', 'referido', 'otro');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE estado_lead AS ENUM ('nuevo', 'contactado', 'visita_agendada', 'en_negociacion', 'cerrado', 'descartado');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE fuente_catalogo AS ENUM ('crm', 'mapaprop_express');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------------
-- Organizaciones (Inmobiliarias) — Tenant raíz
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inmobiliarias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  nombre TEXT NOT NULL,
  razon_social TEXT,
  cuit TEXT,
  ciudad TEXT NOT NULL,
  provincia TEXT NOT NULL DEFAULT 'Buenos Aires',
  direccion TEXT,
  telefono TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  dominio_web TEXT UNIQUE,
  color_marca TEXT NOT NULL DEFAULT '#4A1426',
  fuente_catalogo fuente_catalogo NOT NULL DEFAULT 'crm',
  mapaprop_agency_id TEXT,
  plan_mensual_ars INTEGER NOT NULL DEFAULT 45000 CHECK (plan_mensual_ars >= 0),
  setup_inicial_ars INTEGER NOT NULL DEFAULT 150000 CHECK (setup_inicial_ars >= 0),
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_inmobiliarias_updated ON inmobiliarias;
CREATE TRIGGER trg_inmobiliarias_updated
  BEFORE UPDATE ON inmobiliarias
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- ---------------------------------------------------------------------
-- Usuarios (siempre pertenecientes a una única inmobiliaria)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol rol_usuario NOT NULL DEFAULT 'agente',
  telefono TEXT,
  mfa_habilitado BOOLEAN NOT NULL DEFAULT FALSE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  ultimo_acceso_en TIMESTAMPTZ,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_inmobiliaria ON usuarios(inmobiliaria_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_email_lower ON usuarios(LOWER(email));

DROP TRIGGER IF EXISTS trg_usuarios_updated ON usuarios;
CREATE TRIGGER trg_usuarios_updated
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- ---------------------------------------------------------------------
-- Propiedades (aisladas por inmobiliaria_id, sin solapamiento de códigos)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS propiedades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  codigo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  estado estado_propiedad NOT NULL DEFAULT 'borrador',
  operacion tipo_operacion NOT NULL,
  tipo tipo_inmueble NOT NULL,
  precio NUMERIC(14, 2) NOT NULL CHECK (precio >= 0),
  moneda moneda NOT NULL DEFAULT 'USD',
  expensas_ars INTEGER CHECK (expensas_ars IS NULL OR expensas_ars >= 0),
  ubicacion TEXT NOT NULL,
  barrio TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  provincia TEXT NOT NULL DEFAULT 'Buenos Aires',
  ambientes INTEGER NOT NULL DEFAULT 0 CHECK (ambientes >= 0),
  dormitorios INTEGER NOT NULL DEFAULT 0 CHECK (dormitorios >= 0),
  banos INTEGER NOT NULL DEFAULT 0 CHECK (banos >= 0),
  cocheras INTEGER NOT NULL DEFAULT 0 CHECK (cocheras >= 0),
  superficie_total_m2 NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (superficie_total_m2 >= 0),
  superficie_cubierta_m2 NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (superficie_cubierta_m2 >= 0),
  amenities TEXT[] NOT NULL DEFAULT '{}',
  fotos JSONB NOT NULL DEFAULT '[]'::jsonb,
  destacada BOOLEAN NOT NULL DEFAULT FALSE,
  creado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (inmobiliaria_id, codigo)
);

CREATE INDEX IF NOT EXISTS idx_propiedades_tenant_estado
  ON propiedades(inmobiliaria_id, estado, actualizado_en DESC);
CREATE INDEX IF NOT EXISTS idx_propiedades_tenant_operacion
  ON propiedades(inmobiliaria_id, operacion, tipo);
CREATE INDEX IF NOT EXISTS idx_propiedades_tenant_barrio
  ON propiedades(inmobiliaria_id, barrio);
CREATE INDEX IF NOT EXISTS idx_propiedades_publicadas_web
  ON propiedades(inmobiliaria_id, destacada DESC, actualizado_en DESC)
  WHERE estado = 'publicada';

DROP TRIGGER IF EXISTS trg_propiedades_updated ON propiedades;
CREATE TRIGGER trg_propiedades_updated
  BEFORE UPDATE ON propiedades
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- ---------------------------------------------------------------------
-- Consultas / Leads
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  propiedad_id UUID REFERENCES propiedades(id) ON DELETE SET NULL,
  nombre TEXT NOT NULL,
  email TEXT,
  telefono TEXT NOT NULL,
  canal canal_lead NOT NULL DEFAULT 'whatsapp',
  estado estado_lead NOT NULL DEFAULT 'nuevo',
  mensaje_inicial TEXT NOT NULL DEFAULT '',
  notas TEXT NOT NULL DEFAULT '',
  historial JSONB NOT NULL DEFAULT '[]'::jsonb,
  asignado_a UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  ultimo_contacto_en TIMESTAMPTZ,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_tenant_estado
  ON leads(inmobiliaria_id, estado, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_leads_propiedad
  ON leads(propiedad_id) WHERE propiedad_id IS NOT NULL;

DROP TRIGGER IF EXISTS trg_leads_updated ON leads;
CREATE TRIGGER trg_leads_updated
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();
