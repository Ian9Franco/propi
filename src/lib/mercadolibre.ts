import { createSignedState } from "./auth";
import type {
  IntegracionMercadoLibre,
  Propiedad,
  TipoInmueble,
  TipoOperacion,
} from "./types";

const ML_AUTH_BASE = "https://auth.mercadolibre.com.ar/authorization";
const ML_API_BASE = "https://api.mercadolibre.com";

function getMlClientId(): string {
  return process.env.MERCADOLIBRE_CLIENT_ID || process.env.ML_CLIENT_ID || "";
}

function getMlClientSecret(): string {
  return (
    process.env.MERCADOLIBRE_CLIENT_SECRET || process.env.ML_CLIENT_SECRET || ""
  );
}

export function isMercadoLibreConfigured(): boolean {
  return Boolean(getMlClientId() && getMlClientSecret());
}

export function getMercadoLibreRedirectUri(origin: string): string {
  return (
    process.env.MERCADOLIBRE_REDIRECT_URI ||
    process.env.ML_REDIRECT_URI ||
    `${origin}/api/mercadolibre/callback`
  );
}

export function buildMercadoLibreAuthUrl(
  inmobiliariaId: string,
  origin: string
): string {
  const clientId = getMlClientId();
  const redirectUri = getMercadoLibreRedirectUri(origin);
  const state = createSignedState({
    inmobiliariaId,
    purpose: "ml_oauth",
  });
  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: redirectUri,
    state,
  });
  return `${ML_AUTH_BASE}?${params.toString()}`;
}

/**
 * Categorías oficiales de MercadoLibre Argentina (MLA) para Inmuebles.
 */
const MLA_CATEGORIES: Record<
  TipoInmueble,
  Record<TipoOperacion, string>
> = {
  casa: {
    venta: "MLA1468",
    alquiler: "MLA1467",
    temporario: "MLA50279",
  },
  departamento: {
    venta: "MLA1474",
    alquiler: "MLA1473",
    temporario: "MLA50278",
  },
  ph: {
    venta: "MLA105181",
    alquiler: "MLA105180",
    temporario: "MLA105182",
  },
  terreno: {
    venta: "MLA1493",
    alquiler: "MLA1494",
    temporario: "MLA1494",
  },
  local: {
    venta: "MLA79243",
    alquiler: "MLA79242",
    temporario: "MLA79242",
  },
  oficina: {
    venta: "MLA50547",
    alquiler: "MLA50546",
    temporario: "MLA50546",
  },
  cochera: {
    venta: "MLA50541",
    alquiler: "MLA50540",
    temporario: "MLA50540",
  },
  quinta: {
    venta: "MLA1482",
    alquiler: "MLA1481",
    temporario: "MLA50280",
  },
};

export function resolveMercadoLibreCategory(
  tipo: TipoInmueble,
  operacion: TipoOperacion
): string {
  return MLA_CATEGORIES[tipo]?.[operacion] ?? "MLA1468";
}

export function mapPropiedadToMercadoLibrePayload(prop: Propiedad) {
  const categoryId = resolveMercadoLibreCategory(prop.tipo, prop.operacion);
  const attributes: { id: string; value_name: string }[] = [];

  if (prop.ambientes > 0) {
    attributes.push({ id: "ROOMS", value_name: String(prop.ambientes) });
  }
  if (prop.dormitorios > 0) {
    attributes.push({ id: "BEDROOMS", value_name: String(prop.dormitorios) });
  }
  if (prop.banos > 0) {
    attributes.push({ id: "FULL_BATHROOMS", value_name: String(prop.banos) });
  }
  if (prop.cocheras > 0) {
    attributes.push({ id: "PARKING_LOTS", value_name: String(prop.cocheras) });
  }
  if (prop.superficieTotalM2 > 0) {
    attributes.push({
      id: "TOTAL_AREA",
      value_name: `${prop.superficieTotalM2} m²`,
    });
  }
  if (prop.superficieCubiertaM2 > 0) {
    attributes.push({
      id: "COVERED_AREA",
      value_name: `${prop.superficieCubiertaM2} m²`,
    });
  }
  if (prop.expensasArs && prop.expensasArs > 0) {
    attributes.push({
      id: "MAINTENANCE_FEE",
      value_name: `${prop.expensasArs} ARS`,
    });
  }

  return {
    title: prop.titulo.slice(0, 60),
    category_id: categoryId,
    price: prop.precio,
    currency_id: prop.moneda,
    available_quantity: 1,
    buying_mode: "classified",
    listing_type_id: "silver",
    condition: "not_specified",
    channels: ["marketplace"],
    pictures: prop.fotos
      .filter((f) => /^https?:\/\//i.test(f.url))
      .slice(0, 12)
      .map((f) => ({ source: f.url })),
    location: {
      address_line: prop.ubicacion,
      neighborhood: { name: prop.barrio },
      city: { name: prop.ciudad },
      state: { name: prop.provincia },
      country: { id: "AR" },
    },
    attributes,
    seller_custom_field: prop.codigo,
  };
}

export async function exchangeMercadoLibreCode(
  code: string,
  redirectUri: string
): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  userId: string;
  nickname: string;
}> {
  const res = await fetch(`${ML_API_BASE}/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: getMlClientId(),
      client_secret: getMlClientSecret(),
      code,
      redirect_uri: redirectUri,
    }),
  });

  const data = (await res.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user_id?: number | string;
    message?: string;
  };

  if (!res.ok || !data.access_token) {
    throw new Error(
      data.message ?? "MercadoLibre rechazó el intercambio de token OAuth."
    );
  }

  let nickname = `ML-${data.user_id ?? "inmobiliaria"}`;
  try {
    const meRes = await fetch(`${ML_API_BASE}/users/me`, {
      headers: { Authorization: `Bearer ${data.access_token}` },
    });
    if (meRes.ok) {
      const me = (await meRes.json()) as { nickname?: string };
      if (me.nickname) nickname = me.nickname;
    }
  } catch {
    // Ignore optional nickname lookup failure
  }

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? "",
    expiresIn: data.expires_in ?? 21600,
    userId: String(data.user_id ?? ""),
    nickname,
  };
}

export async function publishPropertyToMercadoLibre(
  integration: IntegracionMercadoLibre,
  prop: Propiedad,
  existingExternalId?: string
): Promise<{
  externalId: string;
  permalink: string;
  categoriaPortal: string;
  simulado: boolean;
}> {
  const payload = mapPropiedadToMercadoLibrePayload(prop);

  // Modo simulación transparente cuando aún no se cargaron credenciales ML_CLIENT_ID
  if (integration.modo === "simulacion" || !isMercadoLibreConfigured()) {
    const externalId =
      existingExternalId ||
      `MLA${Math.floor(1_000_000_000 + Math.random() * 8_999_999_999)}`;
    return {
      externalId,
      permalink: `https://inmueble.mercadolibre.com.ar/${externalId}-propi-demo`,
      categoriaPortal: payload.category_id,
      simulado: true,
    };
  }

  const endpoint = existingExternalId
    ? `${ML_API_BASE}/items/${existingExternalId}`
    : `${ML_API_BASE}/items`;

  const res = await fetch(endpoint, {
    method: existingExternalId ? "PUT" : "POST",
    headers: {
      Authorization: `Bearer ${integration.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as {
    id?: string;
    permalink?: string;
    message?: string;
    cause?: { message?: string }[];
  };

  if (!res.ok || !data.id) {
    const detail = data.cause?.[0]?.message || data.message || "Error al publicar en MercadoLibre";
    throw new Error(detail);
  }

  // Cargar descripción en texto plano (requerido por API de ML)
  if (prop.descripcion.trim()) {
    await fetch(`${ML_API_BASE}/items/${data.id}/description`, {
      method: existingExternalId ? "PUT" : "POST",
      headers: {
        Authorization: `Bearer ${integration.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ plain_text: prop.descripcion }),
    }).catch(() => {});
  }

  return {
    externalId: data.id,
    permalink:
      data.permalink ?? `https://inmueble.mercadolibre.com.ar/${data.id}`,
    categoriaPortal: payload.category_id,
    simulado: false,
  };
}
