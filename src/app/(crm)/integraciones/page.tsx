import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  getInmobiliariaById,
  getMercadoLibreIntegration,
  listPropiedades,
  listPublicacionesPortales,
} from "@/lib/db";
import { isMercadoLibreConfigured } from "@/lib/mercadolibre";
import ConexionesHubClient from "@/components/ConexionesHubClient";

export default async function IntegracionesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [inmobiliaria, publicadas, ml, publicaciones] = await Promise.all([
    getInmobiliariaById(session.inmobiliariaId),
    listPropiedades(session.inmobiliariaId, { estado: "publicada" }),
    getMercadoLibreIntegration(session.inmobiliariaId),
    listPublicacionesPortales(session.inmobiliariaId),
  ]);

  if (!inmobiliaria) redirect("/login");

  const safeMl = ml
    ? {
        inmobiliariaId: ml.inmobiliariaId,
        mlUserId: ml.mlUserId,
        mlNickname: ml.mlNickname,
        mlSiteId: ml.mlSiteId,
        expiraEn: ml.expiraEn,
        modo: ml.modo,
        activa: ml.activa,
        actualizadoEn: ml.actualizadoEn,
      }
    : null;

  return (
    <ConexionesHubClient
      inmobiliariaNombre={inmobiliaria.nombre}
      inmobiliariaSlug={inmobiliaria.slug}
      publicadas={publicadas.map((p) => ({
        id: p.id,
        codigo: p.codigo,
        titulo: p.titulo,
        precio: p.precio,
        moneda: p.moneda,
        barrio: p.barrio,
        operacion: p.operacion,
      }))}
      oauthConfigured={isMercadoLibreConfigured()}
      initialMl={safeMl}
      initialPublicaciones={publicaciones}
    />
  );
}
