import { z } from "zod";

export const estadoPropiedadSchema = z.enum([
  "borrador",
  "publicada",
  "reservada",
  "vendida",
  "alquilada",
]);

export const tipoOperacionSchema = z.enum(["venta", "alquiler", "temporario"]);

export const tipoInmuebleSchema = z.enum([
  "casa",
  "departamento",
  "ph",
  "terreno",
  "local",
  "oficina",
  "cochera",
  "quinta",
]);

export const monedaSchema = z.enum(["USD", "ARS"]);

export const canalLeadSchema = z.enum([
  "web",
  "whatsapp",
  "mercadolibre",
  "zonaprop",
  "argenprop",
  "instagram",
  "referido",
  "otro",
]);

export const estadoLeadSchema = z.enum([
  "nuevo",
  "contactado",
  "visita_agendada",
  "en_negociacion",
  "cerrado",
  "descartado",
]);

export const fotoPropiedadSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  alt: z.string().default(""),
  orden: z.number().int().min(0).default(0),
  portada: z.boolean().default(false),
});

export const loginSchema = z.object({
  email: z.string().email("Ingresá un email válido"),
  password: z.string().min(1, "Ingresá tu contraseña"),
});

export const crearPropiedadSchema = z.object({
  codigo: z.string().trim().min(2).max(32).optional(),
  titulo: z.string().trim().min(4, "El título debe tener al menos 4 caracteres").max(160),
  descripcion: z.string().trim().max(4000).default(""),
  estado: estadoPropiedadSchema.default("borrador"),
  operacion: tipoOperacionSchema,
  tipo: tipoInmuebleSchema,
  precio: z.coerce.number().min(0, "El precio no puede ser negativo"),
  moneda: monedaSchema.default("USD"),
  expensasArs: z.union([z.coerce.number().min(0), z.null(), z.literal("")]).optional().transform((v) =>
    v === "" || v === undefined ? null : v
  ),
  ubicacion: z.string().trim().min(3, "Ingresá la dirección o ubicación").max(200),
  barrio: z.string().trim().min(2, "Ingresá el barrio").max(100),
  ciudad: z.string().trim().min(2, "Ingresá la ciudad").max(100),
  provincia: z.string().trim().min(2).max(100).default("Buenos Aires"),
  ambientes: z.coerce.number().int().min(0).max(50).default(0),
  dormitorios: z.coerce.number().int().min(0).max(30).default(0),
  banos: z.coerce.number().int().min(0).max(20).default(0),
  cocheras: z.coerce.number().int().min(0).max(20).default(0),
  superficieTotalM2: z.coerce.number().min(0).max(1000000).default(0),
  superficieCubiertaM2: z.coerce.number().min(0).max(1000000).default(0),
  amenities: z.array(z.string().trim().min(1).max(60)).default([]),
  fotos: z.array(fotoPropiedadSchema).default([]),
  destacada: z.boolean().default(false),
});

export const actualizarPropiedadSchema = crearPropiedadSchema.partial();

export const crearLeadSchema = z.object({
  propiedadId: z.string().trim().optional().nullable().transform((v) => (v ? v : null)),
  nombre: z.string().trim().min(2, "Ingresá el nombre del interesado").max(120),
  email: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || z.string().email().safeParse(v).success, {
      message: "Email inválido",
    }),
  telefono: z.string().trim().min(6, "Ingresá un teléfono o WhatsApp válido").max(40),
  canal: canalLeadSchema.default("whatsapp"),
  estado: estadoLeadSchema.default("nuevo"),
  mensajeInicial: z.string().trim().max(2000).default(""),
  notas: z.string().trim().max(4000).default(""),
});

export const actualizarLeadSchema = z.object({
  propiedadId: z.string().trim().optional().nullable(),
  nombre: z.string().trim().min(2).max(120).optional(),
  email: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v)),
  telefono: z.string().trim().min(6).max(40).optional(),
  canal: canalLeadSchema.optional(),
  estado: estadoLeadSchema.optional(),
  mensajeInicial: z.string().trim().max(2000).optional(),
  notas: z.string().trim().max(4000).optional(),
  nuevaNotaHistorial: z.string().trim().min(1).max(1000).optional(),
});

export const filtroPublicoSchema = z.object({
  operacion: tipoOperacionSchema.optional(),
  tipo: tipoInmuebleSchema.optional(),
  barrio: z.string().trim().optional(),
  moneda: monedaSchema.optional(),
  precioMin: z.coerce.number().min(0).optional(),
  precioMax: z.coerce.number().min(0).optional(),
  ambientesMin: z.coerce.number().int().min(0).optional(),
  q: z.string().trim().optional(),
});

export const consultaPublicaSchema = z.object({
  propiedadId: z.string().trim().optional().nullable(),
  nombre: z.string().trim().min(2, "Ingresá tu nombre"),
  email: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || z.string().email().safeParse(v).success, {
      message: "Email inválido",
    }),
  telefono: z.string().trim().min(6, "Ingresá tu teléfono o WhatsApp"),
  mensaje: z.string().trim().max(1500).default(""),
});
