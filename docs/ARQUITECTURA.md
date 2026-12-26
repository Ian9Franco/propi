# Arquitectura — Propi (by Palo Alto · Familia Companion)

Documento técnico de referencia para mantener, escalar y desplegar **Propi** sin sobre-ingeniería.

## 1. Principios de diseño

- **Aislamiento multi-tenant estricto (`inmobiliaria_id`):** ninguna lectura o escritura de propiedades, consultas, integraciones o exportaciones opera sin resolver primero `session.inmobiliariaId` desde la cookie firmada `HttpOnly`. En PostgreSQL, además, cada tabla aplica Row Level Security (`sql/005_rls_policies.sql`).
- **Modularidad por dominio, no por ceremonia:** cada archivo cumple una responsabilidad clara (objetivo < 300–350 líneas). Sin capas de abstracción innecesarias ni state managers externos.
- **Portabilidad total (sin lock-in):** cualquier inmobiliaria puede exportar el 100% de sus datos en JSON, CSV (Excel) o SQL PostgreSQL desde `/api/export`.
- **Titularidad del cliente:** cuentas de portales (MercadoLibre, Zonaprop, Argenprop), dominios y líneas de WhatsApp siempre pertenecen a cada inmobiliaria.

## 2. Mapa de módulos

```text
sql/
  001_core_multitenant.sql      # inmobiliarias, usuarios, propiedades, leads + índices + triggers
  002_auth_2fa.sql              # usuarios_mfa (TOTP), auth_desafios_2fa, sesiones_auditoria
  003_mercadolibre_portales.sql # integraciones_mercadolibre (OAuth), publicaciones_portales
  004_exportaciones_y_sitios.sql# exportaciones_log, sitios_web_config, exportar_tenant_json()
  005_rls_policies.sql          # RLS por app.current_inmobiliaria_id + lectura pública publicada

src/lib/
  auth.ts                       # scrypt password hash, cookie HMAC-SHA256, tokens 2FA y OAuth state
  totp.ts                       # TOTP RFC 6238 en Node puro (Google Auth, Authy, 1Password)
  mercadolibre.ts               # OAuth 2.0, mapeo de categorías MLA y publicador de inmuebles
  storage.ts                    # Interfaz AlmacenamientoImagenes (local -> listo para S3/R2/Supabase)
  fuentes/                      # Interfaz FuentePropiedades (CRM nativo + adaptador Mapaprop Express)
  db.ts                         # Barrel re-export de la capa de datos
  db/
    store.ts                    # Persistencia local JSON serializada (fallback si no hay DATABASE_URL)
    tenants.ts                  # Inmobiliarias, usuarios y 2FA
    propiedades.ts              # CRUD aislado de propiedades
    leads.ts                    # CRUD aislado de consultas + estadísticas
    portales.ts                 # Conexiones MercadoLibre y publicaciones sincronizadas

src/components/
  CrmShell.tsx                  # Barra flotante Liquid Glass + dock mobile + footer Companion
  ThemeToggle.tsx               # Toggle Auto / Día Palo Alto / Noche Monocromático
  ShareWhatsAppModal.tsx        # Generador de ficha lista para WhatsApp + copiar
  PropiedadesClient.tsx         # Cartera visual (compone propiedades/PropertyCard)
  PropiedadForm.tsx             # Editor (compone PropertyPhotosSection + PropertyAmenitiesSection)
  LeadsClient.tsx               # Bandeja chat (compone LeadConversationList, Detail, NewLeadModal)
  ConexionesHubClient.tsx       # Hub (compone MercadoLibre, WebApi, ExportData, TwoFactor panels)
```

## 3. Flujo de autenticación y 2FA

1. `POST /api/auth/login` valida email y contraseña (`scrypt` + `timingSafeEqual`).
2. Si `mfaHabilitado` es `false`, emite cookie `propi_session` (`HttpOnly`, `SameSite=Lax`, HMAC-SHA256).
3. Si `mfaHabilitado` es `true`, devuelve `{ requires2fa: true, challengeToken }` (TTL 5 min) sin emitir sesión todavía.
4. `POST /api/auth/2fa/verify` valida el código TOTP (ventana ±30s) o un código de respaldo de un solo uso, y recién ahí emite la cookie de sesión.
5. `GET / POST / DELETE /api/auth/2fa/setup` permite a cada usuario activar o desactivar su 2FA de forma autónoma.

## 4. Consumo desde sitios web externos

Cada inmobiliaria tiene un `slug` único. Cualquier sitio web (Next.js, Astro, React, etc.) puede consumir sus propiedades publicadas sin credenciales privadas:

- `GET /api/public/:slug/propiedades` — Lista solo propiedades con `estado = "publicada"` (CORS `*`). Filtros: `operacion`, `tipo`, `barrio`, `moneda`, `precioMin`, `precioMax`, `ambientesMin`, `q`.
- `GET /api/public/:slug/propiedades/:propiedadId` — Detalle de una propiedad publicada.
- `POST /api/public/:slug/consultas` — Registra una consulta desde el formulario web directo en la bandeja de esa inmobiliaria.

## 5. Integración MercadoLibre

- Cada inmobiliaria inicia OAuth 2.0 en `GET /api/mercadolibre/auth` (con `state` firmado conteniendo `inmobiliariaId`).
- El callback `GET /api/mercadolibre/callback` guarda los tokens exclusivamente bajo ese tenant.
- `POST /api/mercadolibre/publicar` mapea la propiedad a la categoría MLA correspondiente (Casa/Depto/PH/Terreno/Local/Oficina/Cochera/Quinta × Venta/Alquiler/Temporario) y sincroniza el aviso.
- Si `MERCADOLIBRE_CLIENT_ID` y `MERCADOLIBRE_CLIENT_SECRET` no están definidos en `.env`, se habilita un modo prueba transparente (`?simulate=1`) para validar el flujo completo antes de pasar a credenciales productivas.

## 6. Sistema visual

- **Día (Palo Alto oficial):** Bordó ciruela `#4A1426`, Vino violáceo `#6B1F42`, Oliva `#A09C3E`, Crema `#F6F1E2` / `#EFE8D2`, Rosa empolvado `#D9A7A8` + superficies Liquid Glass.
- **Noche (Monocromático automático):** se activa automáticamente entre las 19:00 y las 07:00 (o si el sistema prefiere modo oscuro). Toda la UI pasa a monocromático sobre vidrio ahumado `#070707`, **manteniendo las fotos de propiedades a color real**.
