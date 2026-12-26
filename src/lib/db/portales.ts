import crypto from "crypto";
import type { IntegracionMercadoLibre, PublicacionPortal } from "../types";
import { mutateDb, readDb } from "./store";

export async function getMercadoLibreIntegration(
  inmobiliariaId: string
): Promise<IntegracionMercadoLibre | null> {
  const db = await readDb();
  return (
    (db.integracionesMl ?? []).find(
      (i) => i.inmobiliariaId === inmobiliariaId && i.activa
    ) ?? null
  );
}

export async function saveMercadoLibreIntegration(
  integration: IntegracionMercadoLibre
): Promise<IntegracionMercadoLibre> {
  return mutateDb((db) => {
    const list = db.integracionesMl ?? [];
    const idx = list.findIndex(
      (i) => i.inmobiliariaId === integration.inmobiliariaId
    );
    if (idx === -1) list.push(integration);
    else list[idx] = integration;
    db.integracionesMl = list;
    return integration;
  });
}

export async function deleteMercadoLibreIntegration(
  inmobiliariaId: string
): Promise<boolean> {
  return mutateDb((db) => {
    const list = db.integracionesMl ?? [];
    const next = list.filter((i) => i.inmobiliariaId !== inmobiliariaId);
    db.integracionesMl = next;
    return next.length !== list.length;
  });
}

export async function listPublicacionesPortales(
  inmobiliariaId: string
): Promise<PublicacionPortal[]> {
  const db = await readDb();
  return (db.publicacionesPortales ?? []).filter(
    (p) => p.inmobiliariaId === inmobiliariaId
  );
}

export async function upsertPublicacionPortal(
  pub: Omit<PublicacionPortal, "id">
): Promise<PublicacionPortal> {
  return mutateDb((db) => {
    const list = db.publicacionesPortales ?? [];
    const idx = list.findIndex(
      (p) =>
        p.inmobiliariaId === pub.inmobiliariaId &&
        p.propiedadId === pub.propiedadId &&
        p.portal === pub.portal
    );
    if (idx === -1) {
      const created: PublicacionPortal = {
        ...pub,
        id: `pub-${crypto.randomUUID().slice(0, 8)}`,
      };
      list.push(created);
      db.publicacionesPortales = list;
      return created;
    }
    const updated: PublicacionPortal = { ...list[idx], ...pub };
    list[idx] = updated;
    db.publicacionesPortales = list;
    return updated;
  });
}
