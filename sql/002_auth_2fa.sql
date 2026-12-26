-- =====================================================================
-- 002_auth_2fa.sql
-- Autenticación en dos pasos (2FA / TOTP RFC 6238) + auditoría de accesos
-- =====================================================================

-- Secreto TOTP por usuario (Google Authenticator, Authy, 1Password, Apple Passwords)
CREATE TABLE IF NOT EXISTS usuarios_mfa (
  usuario_id UUID PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  totp_secret_enc TEXT NOT NULL,
  recovery_codes_hashes TEXT[] NOT NULL DEFAULT '{}',
  verificado BOOLEAN NOT NULL DEFAULT FALSE,
  habilitado_en TIMESTAMPTZ,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_mfa_tenant ON usuarios_mfa(inmobiliaria_id);

DROP TRIGGER IF EXISTS trg_usuarios_mfa_updated ON usuarios_mfa;
CREATE TRIGGER trg_usuarios_mfa_updated
  BEFORE UPDATE ON usuarios_mfa
  FOR EACH ROW EXECUTE FUNCTION set_actualizado_en();

-- Desafíos efímeros de 2FA durante el login (expiran en 5 minutos)
CREATE TABLE IF NOT EXISTS auth_desafios_2fa (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  intentos INTEGER NOT NULL DEFAULT 0 CHECK (intentos >= 0),
  max_intentos INTEGER NOT NULL DEFAULT 5,
  usado BOOLEAN NOT NULL DEFAULT FALSE,
  expira_en TIMESTAMPTZ NOT NULL,
  ip_origen INET,
  user_agent TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_desafios_2fa_usuario ON auth_desafios_2fa(usuario_id, expira_en DESC);
CREATE INDEX IF NOT EXISTS idx_desafios_2fa_expira ON auth_desafios_2fa(expira_en) WHERE usado = FALSE;

-- Auditoría de sesiones y accesos por inmobiliaria
CREATE TABLE IF NOT EXISTS sesiones_auditoria (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  inmobiliaria_id UUID NOT NULL REFERENCES inmobiliarias(id) ON DELETE CASCADE,
  usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  evento TEXT NOT NULL CHECK (evento IN ('login_ok', 'login_2fa_pendiente', 'login_2fa_ok', 'login_fallido', '2fa_activado', '2fa_desactivado', 'logout')),
  ip_origen INET,
  user_agent TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sesiones_auditoria_tenant
  ON sesiones_auditoria(inmobiliaria_id, creado_en DESC);
