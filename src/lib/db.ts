import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { buildSeedData, type LocalDbSchema } from "./seed";
import type {
  CanalLead,
  EstadoLead,
  EstadoPropiedad,
  FotoPropiedad,
  Inmobiliaria,
  Lead,
  LeadEnriquecido,
  Moneda,
  Propiedad,
  TipoInmueble,
  TipoOperacion,
  Usuario,
} from "./types";

const DB_FILE = path.join(process.cwd(), "data", "propi-db.json");

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<LocalDbSchema> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as LocalDbSchema;
  } catch {
    const seed = buildSeedData();
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

async function readDb(): Promise<LocalDbSchema> {
  return ensureDbFile();
}

async function mutateDb<T>(mutator: (db: LocalDbSchema) => T): Promise<T> {
  let result!: T;
  const run = async () => {
    const db = await ensureDbFile();
    result = mutator(db);
    await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

// ---------- Indicador de motor de BD ----------
export function getDatabaseMode(): "postgres" | "local-json" {
  return process.env.DATABASE_URL ? "postgres" : "local-json";
}

// ---------- Organizaciones / Inmobiliarias ----------
export async function getInmobiliariaById(id: string): Promise<Inmobiliaria | null> {
  const db = await readDb();
  return db.inmobiliarias.find((i) => i.id === id) ?? null;
}

export async function getInmobiliariaBySlug(slug: string): Promise<Inmobiliaria | null> {
  const db = await readDb();
  return db.inmobiliarias.find((i) => i.slug === slug && i.activa) ?? null;
}

export async function listInmobiliariasPublicas(): Promise<
  Pick<Inmobiliaria, "id" | "slug" | "nombre" | "ciudad" | "provincia" | "colorMarca">[]
> {
  const db = await readDb();
  return db.inmobiliarias
    .filter((i) => i.activa)
    .map(({ id, slug, nombre, ciudad, provincia, colorMarca }) => ({
      id,
      slug,
      nombre,
      ciudad,
      provincia,
      colorMarca,
    }));
}

// ---------- Usuarios ----------
export async function findUsuarioByEmail(email: string): Promise<Usuario | null> {
  const normalized = email.trim().toLowerCase();
  const db = await readDb();
  return (
    db.usuarios.find((u) => u.email.toLowerCase() === normalized && u.activo) ??
    null
  );
}

export async function listUsuariosByInmobiliaria(
  inmobiliariaId: string
): Promise<Omit<Usuario, "passwordHash">[]> {
  const db = await readDb();
  return db.usuarios
    .filter((u) => u.inmobiliariaId === inmobiliariaId)
    .map(({ passwordHash: _ignored, ...rest }) => rest);
}

// ---------- Propiedades (estrictamente aisladas por inmobiliariaId) ----------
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

export async function listPropiedades(
  inmobiliariaId: string,
  filters: PropiedadFilters = {}
): Promise<Propiedad[]> {
  const db = await readDb();
  let rows = db.propiedades.filter((p) => p.inmobiliariaId === inmobiliariaId);

  if (filters.estado) {
    rows = rows.filter((p) => p.estado === filters.estado);
  }
  if (filters.operacion) {
    rows = rows.filter((p) => p.operacion === filters.operacion);
  }
  if (filters.tipo) {
    rows = rows.filter((p) => p.tipo === filters.tipo);
  }
  if (filters.moneda) {
    rows = rows.filter((p) => p.moneda === filters.moneda);
  }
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
    (a, b) => new Date(b.actualizadoEn).getTime() - new Date(a.actualizadoEn).getTime()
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
    const codigo =
      input.codigo?.trim() || `${prefix}-${101 + existingCount}`;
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
      inmobiliariaId: current.inmobiliariaId, // jamás permitir cambiar el tenant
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

// ---------- Leads / Consultas (estrictamente aislados por inmobiliariaId) ----------
export interface LeadFilters {
  estado?: EstadoLead;
  canal?: CanalLead;
  propiedadId?: string;
  q?: string;
}

export async function listLeads(
  inmobiliariaId: string,
  filters: LeadFilters = {}
): Promise<LeadEnriquecido[]> {
  const db = await readDb();
  const propsById = new Map(
    db.propiedades
      .filter((p) => p.inmobiliariaId === inmobiliariaId)
      .map((p) => [p.id, p])
  );

  let rows = db.leads.filter((l) => l.inmobiliariaId === inmobiliariaId);

  if (filters.estado) {
    rows = rows.filter((l) => l.estado === filters.estado);
  }
  if (filters.canal) {
    rows = rows.filter((l) => l.canal === filters.canal);
  }
  if (filters.propiedadId) {
    rows = rows.filter((l) => l.propiedadId === filters.propiedadId);
  }
  if (filters.q) {
    const q = filters.q.toLowerCase();
    rows = rows.filter(
      (l) =>
        l.nombre.toLowerCase().includes(q) ||
        l.telefono.toLowerCase().includes(q) ||
        (l.email && l.email.toLowerCase().includes(q)) ||
        l.notas.toLowerCase().includes(q) ||
        l.mensajeInicial.toLowerCase().includes(q)
    );
  }

  return rows
    .sort(
      (a, b) => new Date(b.actualizadoEn).getTime() - new Date(a.actualizadoEn).getTime()
    )
    .map((l) => {
      const prop = l.propiedadId ? propsById.get(l.propiedadId) : undefined;
      return {
        ...l,
        propiedadTitulo: prop?.titulo ?? null,
        propiedadCodigo: prop?.codigo ?? null,
        propiedadOperacion: prop?.operacion ?? null,
        propiedadPrecio: prop?.precio ?? null,
        propiedadMoneda: prop?.moneda ?? null,
      };
    });
}

export async function getLeadById(
  inmobiliariaId: string,
  leadId: string
): Promise<LeadEnriquecido | null> {
  const all = await listLeads(inmobiliariaId);
  return all.find((l) => l.id === leadId) ?? null;
}

export interface CrearLeadInput {
  propiedadId?: string | null;
  nombre: string;
  email?: string | null;
  telefono: string;
  canal: CanalLead;
  estado: EstadoLead;
  mensajeInicial: string;
  notas: string;
  asignadoA?: string | null;
}

export async function createLead(
  inmobiliariaId: string,
  input: CrearLeadInput,
  autorNombre?: string
): Promise<Lead> {
  return mutateDb((db) => {
    // Verificar que la propiedad pertenezca al mismo tenant si viene vinculada
    let validPropiedadId: string | null = null;
    if (input.propiedadId) {
      const exists = db.propiedades.some(
        (p) => p.id === input.propiedadId && p.inmobiliariaId === inmobiliariaId
      );
      if (!exists) {
        throw new Error("La propiedad indicada no pertenece a esta inmobiliaria.");
      }
      validPropiedadId = input.propiedadId;
    }

    const now = new Date().toISOString();
    const nuevo: Lead = {
      id: `lead-${crypto.randomUUID().slice(0, 8)}`,
      inmobiliariaId,
      propiedadId: validPropiedadId,
      nombre: input.nombre,
      email: input.email ?? null,
      telefono: input.telefono,
      canal: input.canal,
      estado: input.estado,
      mensajeInicial: input.mensajeInicial,
      notas: input.notas,
      historial: autorNombre
        ? [
            {
              id: `h-${crypto.randomUUID().slice(0, 6)}`,
              texto: `Lead registrado vía ${input.canal}.`,
              autorNombre,
              creadoEn: now,
            },
          ]
        : [],
      asignadoA: input.asignadoA ?? null,
      ultimoContactoEn: input.estado === "nuevo" ? null : now,
      creadoEn: now,
      actualizadoEn: now,
    };

    db.leads.unshift(nuevo);
    return nuevo;
  });
}

export async function updateLead(
  inmobiliariaId: string,
  leadId: string,
  patch: {
    propiedadId?: string | null;
    nombre?: string;
    email?: string | null;
    telefono?: string;
    canal?: CanalLead;
    estado?: EstadoLead;
    mensajeInicial?: string;
    notas?: string;
    nuevaNotaHistorial?: string;
  },
  autorNombre: string
): Promise<Lead | null> {
  return mutateDb((db) => {
    const idx = db.leads.findIndex(
      (l) => l.id === leadId && l.inmobiliariaId === inmobiliariaId
    );
    if (idx === -1) return null;

    const current = db.leads[idx];
    const now = new Date().toISOString();

    if (patch.propiedadId) {
      const exists = db.propiedades.some(
        (p) => p.id === patch.propiedadId && p.inmobiliariaId === inmobiliariaId
      );
      if (!exists) {
        throw new Error("La propiedad indicada no pertenece a esta inmobiliaria.");
      }
    }

    const historial = [...current.historial];
    if (patch.nuevaNotaHistorial) {
      historial.unshift({
        id: `h-${crypto.randomUUID().slice(0, 6)}`,
        texto: patch.nuevaNotaHistorial,
        autorNombre,
        creadoEn: now,
      });
    } else if (patch.estado && patch.estado !== current.estado) {
      historial.unshift({
        id: `h-${crypto.randomUUID().slice(0, 6)}`,
        texto: `Estado actualizado de "${current.estado}" a "${patch.estado}".`,
        autorNombre,
        creadoEn: now,
      });
    }

    const updated: Lead = {
      ...current,
      propiedadId:
        patch.propiedadId !== undefined ? patch.propiedadId : current.propiedadId,
      nombre: patch.nombre ?? current.nombre,
      email: patch.email !== undefined ? patch.email : current.email,
      telefono: patch.telefono ?? current.telefono,
      canal: patch.canal ?? current.canal,
      estado: patch.estado ?? current.estado,
      mensajeInicial: patch.mensajeInicial ?? current.mensajeInicial,
      notas: patch.notas ?? current.notas,
      historial,
      ultimoContactoEn:
        patch.estado && patch.estado !== "nuevo"
          ? now
          : current.ultimoContactoEn,
      actualizadoEn: now,
    };

    db.leads[idx] = updated;
    return updated;
  });
}

export async function deleteLead(
  inmobiliariaId: string,
  leadId: string
): Promise<boolean> {
  return mutateDb((db) => {
    const idx = db.leads.findIndex(
      (l) => l.id === leadId && l.inmobiliariaId === inmobiliariaId
    );
    if (idx === -1) return false;
    db.leads.splice(idx, 1);
    return true;
  });
}

// ---------- Resumen Dashboard ----------
export async function getDashboardStats(inmobiliariaId: string) {
  const [propiedades, leads] = await Promise.all([
    listPropiedades(inmobiliariaId),
    listLeads(inmobiliariaId),
  ]);

  return {
    totalPropiedades: propiedades.length,
    publicadas: propiedades.filter((p) => p.estado === "publicada").length,
    borradores: propiedades.filter((p) => p.estado === "borrador").length,
    reservadas: propiedades.filter((p) => p.estado === "reservada").length,
    cerradas: propiedades.filter(
      (p) => p.estado === "vendida" || p.estado === "alquilada"
    ).length,
    totalLeads: leads.length,
    leadsNuevos: leads.filter((l) => l.estado === "nuevo").length,
    leadsActivos: leads.filter(
      (l) => l.estado !== "cerrado" && l.estado !== "descartado"
    ).length,
    leadsVisitas: leads.filter((l) => l.estado === "visita_agendada").length,
    propiedadesRecientes: propiedades.slice(0, 5),
    leadsRecientes: leads.slice(0, 6),
  };
}
