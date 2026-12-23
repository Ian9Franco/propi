# Propi CRM — Multi-Tenant Inmobiliario (MVP Fase 1)

CRM inmobiliario multi-tenant construido con **Next.js (App Router) + React + TypeScript + Zod**, pensado para inmobiliarias pequeñas y medianas de Argentina (semillado con **Gustavo Aldana Propiedades** en Ituzaingó y **Nardini Propiedades** en El Palomar).

## Arquitectura

- **Multi-tenancy estricto por `inmobiliaria_id`**: cada sesión firmada (`HttpOnly` HMAC-SHA256) contiene `inmobiliariaId`. Todas las consultas y mutaciones filtran por el tenant autenticado.
- **PostgreSQL listo (`sql/schema.sql`)**: esquema completo para Neon / Supabase con índices y políticas Row Level Security (RLS).
  - Si `DATABASE_URL` no está definida, el MVP funciona de inmediato con persistencia local en `data/propi-db.json` (semillado automáticamente en el primer arranque).
- **Object Storage desacoplado (`src/lib/storage.ts`)**: interfaz `AlmacenamientoImagenes` con adaptador local (`public/uploads`) listo para reemplazar por R2 / S3 / Supabase Storage.
- **Capa desacoplada de catálogo (`src/lib/fuentes/`)**: interfaz `FuentePropiedades` con:
  - `FuentePropiedadesCRM`: lee propiedades en estado `publicada` de este CRM.
  - `FuentePropiedadesMapaprop`: adaptador preparado para Fase 2 (clientes con Mapaprop Pro+ vía Express API).

## Puesta en marcha local

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000`.

### Cuentas demo para probar aislamiento multi-tenant

| Inmobiliaria | Ciudad | Email | Contraseña |
|---|---|---|---|
| Gustavo Aldana Propiedades | Ituzaingó | `admin@aldana.com.ar` | `Aldana2026!` |
| Gustavo Aldana Propiedades (Agente) | Ituzaingó | `lucia@aldana.com.ar` | `Aldana2026!` |
| Nardini Propiedades | El Palomar | `admin@nardini.com.ar` | `Nardini2026!` |
| Nardini Propiedades (Agente) | El Palomar | `sofia@nardini.com.ar` | `Nardini2026!` |

## Endpoints públicos (por inmobiliaria)

- `GET /api/public/:slug/propiedades` — Lista solo propiedades `publicada` (CORS habilitado). Soporta `?operacion=`, `?tipo=`, `?barrio=`, `?moneda=`, `?precioMin=`, `?precioMax=`, `?ambientesMin=`, `?q=`.
- `GET /api/public/:slug/propiedades/:propiedadId` — Detalle de una propiedad publicada.
- `POST /api/public/:slug/consultas` — Registra una consulta web como lead en el CRM de esa inmobiliaria.
- Vista previa web: `/sitio/gustavo-aldana` y `/sitio/nardini-propiedades`.

## Estrategia de portales (Fase 2)

- **MercadoLibre**: primera integración directa (API REST pública + OAuth 2.0, `developers.mercadolibre.com.ar`).
- **Zonaprop / Argenprop**: diferida (homologación comercial / feeds XML o Mapaprop Property API para plataformas).
- **Regla de negocio**: las cuentas y abonos de portales, dominios y WhatsApp siempre pertenecen a cada inmobiliaria.
