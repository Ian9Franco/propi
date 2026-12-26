import type {
  CanalLead,
  EstadoLead,
  EstadoPropiedad,
  Moneda,
  Propiedad,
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
  borrador: "bg-stone-100 text-stone-700 border-stone-200/80",
  publicada: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  reservada: "bg-amber-50 text-amber-800 border-amber-200/80",
  vendida: "bg-violet-50 text-violet-800 border-violet-200/80",
  alquilada: "bg-sky-50 text-sky-800 border-sky-200/80",
};

export const OPERACION_LABELS: Record<TipoOperacion, string> = {
  venta: "Venta",
  alquiler: "Alquiler",
  temporario: "Temporario",
};

export const TIPO_INMUEBLE_LABELS: Record<TipoInmueble, string> = {
  casa: "Casa",
  departamento: "Depto",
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
  nuevo: "Sin responder",
  contactado: "En charla",
  visita_agendada: "Visita agendada",
  en_negociacion: "Negociando",
  cerrado: "Cerrada",
  descartado: "Archivada",
};

export const ESTADO_LEAD_COLORS: Record<EstadoLead, string> = {
  nuevo: "bg-rose-50 text-rose-700 border-rose-200/80",
  contactado: "bg-sky-50 text-sky-800 border-sky-200/80",
  visita_agendada: "bg-amber-50 text-amber-800 border-amber-200/80",
  en_negociacion: "bg-violet-50 text-violet-800 border-violet-200/80",
  cerrado: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  descartado: "bg-stone-100 text-stone-500 border-stone-200/80",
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

export function formatTiempoRelativo(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Ahora";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Hace ${diffHours} h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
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

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildSharePropertyMessage(
  prop: Pick<
    Propiedad,
    | "id"
    | "titulo"
    | "operacion"
    | "tipo"
    | "precio"
    | "moneda"
    | "expensasArs"
    | "ubicacion"
    | "barrio"
    | "ciudad"
    | "ambientes"
    | "dormitorios"
    | "superficieTotalM2"
    | "amenities"
  >,
  inmobiliariaNombre: string,
  publicUrl?: string
): string {
  const lines: string[] = [];
  lines.push(
    `*${OPERACION_LABELS[prop.operacion].toUpperCase()} · ${prop.titulo}*`
  );
  lines.push(
    `Precio: ${formatPrecio(prop.precio, prop.moneda)}${
      prop.expensasArs
        ? ` (+ $ ${new Intl.NumberFormat("es-AR").format(prop.expensasArs)} expensas)`
        : ""
    }`
  );
  lines.push(`Ubicación: ${prop.ubicacion}, ${prop.barrio} (${prop.ciudad})`);

  const specs: string[] = [];
  if (prop.ambientes > 0) specs.push(`${prop.ambientes} amb`);
  if (prop.dormitorios > 0) specs.push(`${prop.dormitorios} dorm`);
  if (prop.superficieTotalM2 > 0) specs.push(`${prop.superficieTotalM2} m²`);
  if (specs.length > 0) {
    lines.push(`Detalles: ${specs.join(" · ")}`);
  }

  if (prop.amenities.length > 0) {
    lines.push(`Destacado: ${prop.amenities.slice(0, 4).join(", ")}`);
  }

  if (publicUrl) {
    lines.push("");
    lines.push(`Ver ficha y fotos: ${publicUrl}`);
  }

  lines.push("");
  lines.push(`— ${inmobiliariaNombre}`);
  return lines.join("\n");
}
