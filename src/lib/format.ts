import type {
  CanalLead,
  EstadoLead,
  EstadoPropiedad,
  Moneda,
  TipoInmueble,
  TipoOperacion,
} from "./types";

export const ESTADO_PROPIEDAD_LABELS: Record<EstadoPropiedad, string> = {
  borrador: "Borrador",
  publicada: "Publicada",
  reservada: "Reservada",
  vendida: "Vendida",
  alquilada: "Alquilada",
};

export const ESTADO_PROPIEDAD_COLORS: Record<EstadoPropiedad, string> = {
  borrador: "bg-slate-100 text-slate-700 border-slate-200",
  publicada: "bg-emerald-50 text-emerald-700 border-emerald-200",
  reservada: "bg-amber-50 text-amber-800 border-amber-200",
  vendida: "bg-indigo-50 text-indigo-700 border-indigo-200",
  alquilada: "bg-sky-50 text-sky-700 border-sky-200",
};

export const OPERACION_LABELS: Record<TipoOperacion, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  temporario: "Temporario",
};

export const TIPO_INMUEBLE_LABELS: Record<TipoInmueble, string> = {
  casa: "Casa",
  departamento: "Departamento",
  ph: "PH",
  terreno: "Terreno",
  local: "Local",
  oficina: "Oficina",
  cochera: "Cochera",
  quinta: "Quinta",
};

export const CANAL_LEAD_LABELS: Record<CanalLead, string> = {
  web: "Sitio web",
  whatsapp: "WhatsApp",
  mercadolibre: "MercadoLibre",
  zonaprop: "Zonaprop",
  argenprop: "Argenprop",
  instagram: "Instagram",
  referido: "Referido",
  otro: "Otro",
};

export const ESTADO_LEAD_LABELS: Record<EstadoLead, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  visita_agendada: "Visita agendada",
  en_negociacion: "En negociación",
  cerrado: "Cerrado",
  descartado: "Descartado",
};

export const ESTADO_LEAD_COLORS: Record<EstadoLead, string> = {
  nuevo: "bg-rose-50 text-rose-700 border-rose-200",
  contactado: "bg-sky-50 text-sky-700 border-sky-200",
  visita_agendada: "bg-amber-50 text-amber-800 border-amber-200",
  en_negociacion: "bg-indigo-50 text-indigo-700 border-indigo-200",
  cerrado: "bg-emerald-50 text-emerald-700 border-emerald-200",
  descartado: "bg-slate-100 text-slate-500 border-slate-200",
};

export const AMENITIES_SUGERIDOS = [
  "Parrilla",
  "Pileta",
  "Cochera",
  "Balcón",
  "Patio",
  "Jardín",
  "Quincho",
  "Seguridad 24h",
  "Apto crédito",
  "Apto mascotas",
  "SUM",
  "Gimnasio",
  "Aire acondicionado",
  "Calefacción central",
  "Lavadero",
  "Baulera",
];

export function formatPrecio(precio: number, moneda: Moneda): string {
  const formatted = new Intl.NumberFormat("es-AR", {
    maximumFractionDigits: 0,
  }).format(precio);
  return moneda === "USD" ? `USD ${formatted}` : `$ ${formatted}`;
}

export function formatFechaCorta(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function normalizeWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("549")) return digits;
  if (digits.startsWith("54")) return `549${digits.slice(2)}`;
  if (digits.startsWith("0")) return `549${digits.slice(1)}`;
  return `549${digits}`;
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const normalized = normalizeWhatsApp(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
