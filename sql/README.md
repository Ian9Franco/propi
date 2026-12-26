# SQL de Propi (by Palo Alto / Familia Companion)

Ejecutá los scripts en este orden en **Supabase SQL Editor**, **Neon** o cualquier **PostgreSQL 15+**:

1. `001_core_multitenant.sql` — Organizaciones (`inmobiliarias`), `usuarios`, `propiedades` y `leads` aislados por `inmobiliaria_id`, con índices compuestos y triggers de `actualizado_en`.
2. `002_auth_2fa.sql` — Autenticación en dos pasos TOTP (`usuarios_mfa`), desafíos temporales (`auth_desafios_2fa`) y auditoría de accesos (`sesiones_auditoria`).
3. `003_mercadolibre_portales.sql` — Conexión OAuth 2.0 por inmobiliaria (`integraciones_mercadolibre`) y publicaciones sincronizadas (`publicaciones_portales`).
4. `004_exportaciones_y_sitios.sql` — Log de exportaciones, configuración de sitios web externos y función SQL `exportar_tenant_json(inmobiliaria_id)` para migraciones rápidas.
5. `005_rls_policies.sql` — Políticas de Row Level Security (`app.current_inmobiliaria_id`) para garantizar aislamiento total entre inmobiliarias.

> Nota: `schema.sql` se mantiene como referencia resumida; para producción corré los archivos numerados `001` a `005`.
