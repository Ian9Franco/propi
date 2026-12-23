-- =====================================================================
-- Propi CRM — Esquema PostgreSQL (Neon / Supabase) Multi-tenant
-- Aislamiento estricto por inmobiliaria_id + políticas RLS opcionales
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enumeraciones
CREATE TYPE rol_usuario AS ENUM ('admin', 'agente');
CREATE TYPE estado_propiedad AS ENUM ('borrador', 'publicada', 'reservada', 'vendida', 'alquilada');
CREATE TYPE tipo_operacion AS ENUM ('venta', 'alquiler', 'temporario');
CREATE TYPE tipo_inmueble AS ENUM ('casa', 'departamento', 'ph', 'terreno', 'local', 'oficina', 'cochera', 'quinta');
CREATE TYPE moneda AS ENUM ('USD', 'ARS');
CREATE TYPE canal_lead AS ENUM ('web', 'whatsapp', 'mercadolibre', 'zonaprop', 'argenprop', 'instagram', 'referido', 'otro');
CREATE TYPE estado_lead AS ENUM ('nuevo', 'contactado', 'visita_agendada', 'en_negociacion', 'cerrado', 'descartado');
CREATE TYPE fuente_catalogo AS ENUM ('crm', 'mapaprop_express');

-- Organizaciones (Inmobiliarias)
CREATE TABLE inmobiliarias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  razon_social TEXT,
  cuit TEXT,
  ciudad TEXT NOT NULL,
  provincia TEXT NOT NULL DEFAULT 'Buenos Aires',
  direccion TEXT,
  telefono TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  email TEXT NOT NULL,
  color_marca TEXT NOT NULL DEFAULT '#0E7C66',
  fuente_catalogo fuente_catalogo NOT NULL DEFAULT 'crm',
  mapaprop_agency_id TEXT,
  plan_mensual_ars INTEGER NOT NULL DEFAULT 45000,
  setup_inicial_ars INTEGER NOT NULL DEFAULT 150000,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Usuarios por inmobiliaria
CREATE TABLE usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol rol_usuario NOT NULL DEFAULT 'agente',
  telefono TEXT,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_usuarios_inmobiliaria ON usuarios(inmobiliaria_id);

-- Propiedades
CREATE TABLE propiedades (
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
  expensas_ars INTEGER,
  ubicacion TEXT NOT NULL,
  barrio TEXT NOT NULL,
  ciudad TEXT NOT NULL,
  provincia TEXT NOT NULL DEFAULT 'Buenos Aires',
  ambientes INTEGER NOT NULL DEFAULT 0,
  dormitorios INTEGER NOT NULL DEFAULT 0,
  banos INTEGER NOT NULL DEFAULT 0,
  cocheras INTEGER NOT NULL DEFAULT 0,
  superficie_total_m2 NUMERIC(10, 2) NOT NULL DEFAULT 0,
  superficie_cubierta_m2 NUMERIC(10, 2) NOT NULL DEFAULT 0,
  amenities TEXT[] NOT NULL DEFAULT '{}',
  fotos JSONB NOT NULL DEFAULT '[]'::jsonb,
  destacada BOOLEAN NOT NULL DEFAULT FALSE,
  creado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (inmobiliaria_id, codigo)
);

CREATE INDEX idx_propiedades_inmobiliaria_estado ON propiedades(inmobiliaria_id, estado);
CREATE INDEX idx_propiedades_inmobiliaria_operacion ON propiedades(inmobiliaria_id, operacion, tipo);
CREATE INDEX idx_propiedades_barrio ON propiedades(inmobiliaria_id, barrio);

-- Leads / Consultas
CREATE TABLE leads (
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
  asignado_a UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  ultimo_contacto_en TIMESTAMPTZ,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leads_inmobiliaria_estado ON leads(inmobiliaria_id, estado);
CREATE INDEX idx_leads_propiedad ON leads(propiedad_id);

-- =====================================================================
-- Row Level Security (Supabase / Postgres con app.current_inmobiliaria_id)
-- =====================================================================
ALTER TABLE propiedades ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY aislamiento_propiedades ON propiedades
  USING (inmobiliaria_id = current_setting('app.current_inmobiliaria_id', true)::uuid)
  WITH CHECK (inmobiliaria_id = current_setting('app.current_inmobiliaria_id', true)::uuid);

CREATE POLICY aislamiento_leads ON leads
  USING (inmobiliaria_id = current_setting('app.current_inmobiliaria_id', true)::uuid)
  WITH CHECK (inmobiliaria_id = current_setting('app.current_inmobiliaria_id', true)::uuid);

CREATE POLICY aislamiento_usuarios ON usuarios
  USING (inmobiliaria_id = current_setting('app.current_inmobiliaria_id', true)::uuid)
  WITH CHECK (inmobiliaria_id = current_setting('app.current_inmobiliaria_id', true)::uuid);

-- Política de solo lectura para catálogo público de propiedades publicadas
CREATE POLICY lectura_publica_propiedades ON propiedades
  FOR SELECT
  USING (estado = 'publicada');
