import crypto from "crypto";
import type {
  CanalLead,
  EstadoLead,
  Lead,
  LeadEnriquecido,
} from "../types";
import { listPropiedades } from "./propiedades";
import { mutateDb, readDb } from "./store";

export interface LeadFilters {
  estado?: EstadoLead;
  canal?: CanalLead;
  propiedadId?: string;
  q?: string;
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

/**
 * Lista consultas enriquecidas con datos de la propiedad vinculada,
 * estrictamente aisladas por `inmobiliariaId`.
 */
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

  if (filters.estado) rows = rows.filter((l) => l.estado === filters.estado);
  if (filters.canal) rows = rows.filter((l) => l.canal === filters.canal);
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
      (a, b) =>
        new Date(b.actualizadoEn).getTime() -
        new Date(a.actualizadoEn).getTime()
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

export async function createLead(
  inmobiliariaId: string,
  input: CrearLeadInput,
  autorNombre?: string
): Promise<Lead> {
  return mutateDb((db) => {
    let validPropiedadId: string | null = null;
    if (input.propiedadId) {
      const exists = db.propiedades.some(
        (p) => p.id === input.propiedadId && p.inmobiliariaId === inmobiliariaId
      );
      if (!exists) {
        throw new Error(
          "La propiedad indicada no pertenece a esta inmobiliaria."
        );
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
              texto: `Consulta registrada vía ${input.canal}.`,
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
        throw new Error(
          "La propiedad indicada no pertenece a esta inmobiliaria."
        );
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
        patch.propiedadId !== undefined
          ? patch.propiedadId
          : current.propiedadId,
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
