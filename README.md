# Propi — by Palo Alto (Familia Companion)

Plataforma inmobiliaria multi-tenant diseñada para sentirse como una **vidriera visual + bandeja de WhatsApp**, sin la fricción de un CRM tradicional. Pensada para inmobiliarias pequeñas y medianas de Argentina.

## Características principales

- **Multi-tenancy estricto (`inmobiliaria_id`)** con esquema PostgreSQL completo y políticas RLS en [sql/](file:///d:/.CodeProjects/propi/sql/README.md).
- **Autenticación segura + 2FA (TOTP RFC 6238)** compatible con Google Authenticator, Authy, 1Password y Apple Passwords, más códigos de respaldo.
- **Cartera visual + WhatsApp en 1 clic:** galería de propiedades con cambio rápido de estado, filtro por operación/estado y generador de ficha lista para compartir por WhatsApp.
- **Bandeja de consultas estilo mensajería:** historial de notas, respuesta directa por WhatsApp y envío de ficha de propiedad al interesado.
- **Exportación portable y PDFs (sin lock-in):** descarga en JSON, CSV (Excel), SQL PostgreSQL, ficha individual en PDF (`/propiedades/[id]/ficha`) y catálogo completo en PDF (`/propiedades/catalogo-pdf`).
- **Backend de MercadoLibre (OAuth 2.0 por inmobiliaria)** + **API pública CORS** para alimentar el sitio web propio de cada inmobiliaria (`/sitio/[slug]` y `/api/public/[slug]/propiedades`).
- **Identidad Palo Alto + Liquid Glass + Modo nocturno monocromático automático** (preservando las fotos a color real).

## Puesta en marcha local

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000`. Sin `DATABASE_URL`, arranca inmediatamente con datos demo locales en `data/propi-db.json`.

### Cuentas demo

| Inmobiliaria | Ciudad | Email | Contraseña |
|---|---|---|---|
| Gustavo Aldana Propiedades | Ituzaingó | `admin@aldana.com.ar` | `Aldana2026!` |
| Nardini Propiedades | El Palomar | `admin@nardini.com.ar` | `Nardini2026!` |

## Documentación técnica

- [docs/ARQUITECTURA.md](file:///d:/.CodeProjects/propi/docs/ARQUITECTURA.md) — Estructura modular, flujos de seguridad 2FA, contratos de API pública y MercadoLibre.
- [sql/README.md](file:///d:/.CodeProjects/propi/sql/README.md) — Orden de ejecución de migraciones PostgreSQL / Supabase / Neon.
