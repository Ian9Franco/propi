import crypto from "crypto";
import type {
  EstadoPropiedad,
  FotoPropiedad,
  Moneda,
  Propiedad,
  TipoInmueble,
  TipoOperacion,
} from "../types";
import { mutateDb, readDb } from "./store";

export interface PropiedadFilters {
  estado?: EstadoPropiedad;
  operacion?: TipoOperacion;
  tipo?: TipoInmueble;
  barrio?: string;
  moneda?: Moneda;
  precioMin?: number;
  precioMax?: number;
  ambientesMin?: number;
  q?: string;
}

export interface CrearPropiedadInput {
  codigo?: string;
  titulo: string;
  descripcion: string;
  estado: EstadoPropiedad;
  operacion: TipoOperacion;
  tipo: TipoInmueble;
  precio: number;
  moneda: Moneda;
  expensasArs?: number | null;
  ubicacion: string;
  barrio: string;
  ciudad: string;
  provincia: string;
  ambientes: number;
  dormitorios: number;
  banos: number;
  cocheras: number;
  superficieTotalM2: number;
  superficieCubiertaM2: number;
  amenities: string[];
  fotos: FotoPropiedad[];
  destacada: boolean;
}

/**
 * Lista propiedades estrictamente filtradas por `inmobiliariaId`.
 */
export async function listPropiedades(
  inmobiliariaId: string,
  filters: PropiedadFilters = {}
): Promise<Propiedad[]> {
  const db = await readDb();
  let rows = db.propiedades.filter((p) => p.inmobiliariaId === inmobiliariaId);

  if (filters.estado) rows = rows.filter((p) => p.estado === filters.estado);
  if (filters.operacion) {
    rows = rows.filter((p) => p.operacion === filters.operacion);
  }
  if (filters.tipo) rows = rows.filter((p) => p.tipo === filters.tipo);
  if (filters.moneda) rows = rows.filter((p) => p.moneda === filters.moneda);
  if (filters.barrio) {
    const b = filters.barrio.toLowerCase();
    rows = rows.filter((p) => p.barrio.toLowerCase().includes(b));
  }
  if (typeof filters.precioMin === "number") {
    rows = rows.filter((p) => p.precio >= filters.precioMin!);
  }
  if (typeof filters.precioMax === "number") {
    rows = rows.filter((p) => p.precio <= filters.precioMax!);
  }
  if (typeof filters.ambientesMin === "number") {
    rows = rows.filter((p) => p.ambientes >= filters.ambientesMin!);
  }
  if (filters.q) {
    const q = filters.q.toLowerCase();
    rows = rows.filter(
      (p) =>
        p.titulo.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.ubicacion.toLowerCase().includes(q) ||
        p.barrio.toLowerCase().includes(q) ||
        p.ciudad.toLowerCase().includes(q)
    );
  }

  return rows.sort(
    (a, b) =>
      new Date(b.actualizadoEn).getTime() - new Date(a.actualizadoEn).getTime()
  );
}

export async function getPropiedadById(
  inmobiliariaId: string,
  propiedadId: string
): Promise<Propiedad | null> {
  const db = await readDb();
  return (
    db.propiedades.find(
      (p) => p.id === propiedadId && p.inmobiliariaId === inmobiliariaId
    ) ?? null
  );
}

export async function createPropiedad(
  inmobiliariaId: string,
  creadoPor: string,
  input: CrearPropiedadInput
): Promise<Propiedad> {
  return mutateDb((db) => {
    const agency = db.inmobiliarias.find((i) => i.id === inmobiliariaId);
    const prefix = agency
      ? agency.slug
          .replace(/[^a-z]/gi, "")
          .slice(0, 3)
          .toUpperCase()
      : "PRP";
    const existingCount = db.propiedades.filter(
      (p) => p.inmobiliariaId === inmobiliariaId
    ).length;
    const codigo = input.codigo?.trim() || `${prefix}-${101 + existingCount}`;
    const now = new Date().toISOString();

    const nueva: Propiedad = {
      id: `prop-${crypto.randomUUID().slice(0, 8)}`,
      inmobiliariaId,
      codigo,
      titulo: input.titulo,
      descripcion: input.descripcion,
      estado: input.estado,
      operacion: input.operacion,
      tipo: input.tipo,
      precio: input.precio,
      moneda: input.moneda,
      expensasArs: input.expensasArs ?? null,
      ubicacion: input.ubicacion,
      barrio: input.barrio,
      ciudad: input.ciudad,
      provincia: input.provincia,
      ambientes: input.ambientes,
      dormitorios: input.dormitorios,
      banos: input.banos,
      cocheras: input.cocheras,
      superficieTotalM2: input.superficieTotalM2,
      superficieCubiertaM2: input.superficieCubiertaM2,
      amenities: input.amenities,
      fotos: input.fotos,
      destacada: input.destacada,
      creadoPor,
      creadoEn: now,
      actualizadoEn: now,
    };

    db.propiedades.unshift(nueva);
    return nueva;
  });
}

export async function updatePropiedad(
  inmobiliariaId: string,
  propiedadId: string,
  patch: Partial<CrearPropiedadInput>
): Promise<Propiedad | null> {
  return mutateDb((db) => {
    const idx = db.propiedades.findIndex(
      (p) => p.id === propiedadId && p.inmobiliariaId === inmobiliariaId
    );
    if (idx === -1) return null;

    const current = db.propiedades[idx];
    const updated: Propiedad = {
      ...current,
      ...patch,
      inmobiliariaId: current.inmobiliariaId, // inmutable: evita fuga cross-tenant
      id: current.id,
      actualizadoEn: new Date().toISOString(),
    };
    db.propiedades[idx] = updated;
    return updated;
  });
}

export async function deletePropiedad(
  inmobiliariaId: string,
  propiedadId: string
): Promise<boolean> {
  return mutateDb((db) => {
    const idx = db.propiedades.findIndex(
      (p) => p.id === propiedadId && p.inmobiliariaId === inmobiliariaId
    );
    if (idx === -1) return false;
    db.propiedades.splice(idx, 1);
    return true;
  });
}
