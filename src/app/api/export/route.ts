import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getInmobiliariaById,
  listLeads,
  listPropiedades,
  listPublicacionesPortales,
  listUsuariosByInmobiliaria,
} from "@/lib/db";

function csvCell(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  const str = String(value).replace(/'/g, "''");
  return `'${str}'`;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const format = (sp.get("format") ?? "json").toLowerCase();
  const entity = (sp.get("entity") ?? "propiedades").toLowerCase();

  const [inmobiliaria, propiedades, leads, usuarios, publicaciones] =
    await Promise.all([
      getInmobiliariaById(session.inmobiliariaId),
      listPropiedades(session.inmobiliariaId),
      listLeads(session.inmobiliariaId),
      listUsuariosByInmobiliaria(session.inmobiliariaId),
      listPublicacionesPortales(session.inmobiliariaId),
    ]);

  if (!inmobiliaria) {
    return NextResponse.json(
      { error: "Inmobiliaria no encontrada" },
      { status: 404 }
    );
  }

  const stamp = new Date().toISOString().slice(0, 10);

  if (format === "csv") {
    const bom = "\uFEFF";
    if (entity === "leads") {
      const headers = [
        "id",
        "nombre",
        "telefono",
        "email",
        "canal",
        "estado",
        "propiedad_codigo",
        "propiedad_titulo",
        "mensaje_inicial",
        "notas",
        "creado_en",
      ];
      const rows = leads.map((l) =>
        [
          l.id,
          l.nombre,
          l.telefono,
          l.email ?? "",
          l.canal,
          l.estado,
          l.propiedadCodigo ?? "",
          l.propiedadTitulo ?? "",
          l.mensajeInicial,
          l.notas,
          l.creadoEn,
        ]
          .map(csvCell)
          .join(",")
      );
      const csv = bom + [headers.join(","), ...rows].join("\r\n");
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="propi-${inmobiliaria.slug}-consultas-${stamp}.csv"`,
        },
      });
    }

    const headers = [
      "id",
      "codigo",
      "titulo",
      "estado",
      "operacion",
      "tipo",
      "moneda",
      "precio",
      "expensas_ars",
      "ubicacion",
      "barrio",
      "ciudad",
      "provincia",
      "ambientes",
      "dormitorios",
      "banos",
      "cocheras",
      "superficie_total_m2",
      "superficie_cubierta_m2",
      "amenities",
      "fotos_urls",
      "creado_en",
    ];
    const rows = propiedades.map((p) =>
      [
        p.id,
        p.codigo,
        p.titulo,
        p.estado,
        p.operacion,
        p.tipo,
        p.moneda,
        p.precio,
        p.expensasArs ?? "",
        p.ubicacion,
        p.barrio,
        p.ciudad,
        p.provincia,
        p.ambientes,
        p.dormitorios,
        p.banos,
        p.cocheras,
        p.superficieTotalM2,
        p.superficieCubiertaM2,
        p.amenities.join(" | "),
        p.fotos.map((f) => f.url).join(" | "),
        p.creadoEn,
      ]
        .map(csvCell)
        .join(",")
    );
    const csv = bom + [headers.join(","), ...rows].join("\r\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="propi-${inmobiliaria.slug}-propiedades-${stamp}.csv"`,
      },
    });
  }

  if (format === "sql") {
    const lines: string[] = [
      `-- Exportación portable Propi (by Palo Alto) — ${inmobiliaria.nombre}`,
      `-- Fecha: ${new Date().toISOString()}`,
      `-- Tenant: ${inmobiliaria.id} (${inmobiliaria.slug})`,
      "BEGIN;",
      "",
      `INSERT INTO inmobiliarias (id, slug, nombre, razon_social, cuit, ciudad, provincia, direccion, telefono, whatsapp, email, color_marca, fuente_catalogo, mapaprop_agency_id, plan_mensual_ars, setup_inicial_ars, activa) VALUES (${[
        sqlLiteral(inmobiliaria.id),
        sqlLiteral(inmobiliaria.slug),
        sqlLiteral(inmobiliaria.nombre),
        sqlLiteral(inmobiliaria.razonSocial ?? null),
        sqlLiteral(inmobiliaria.cuit ?? null),
        sqlLiteral(inmobiliaria.ciudad),
        sqlLiteral(inmobiliaria.provincia),
        sqlLiteral(inmobiliaria.direccion ?? null),
        sqlLiteral(inmobiliaria.telefono),
        sqlLiteral(inmobiliaria.whatsapp),
        sqlLiteral(inmobiliaria.email),
        sqlLiteral(inmobiliaria.colorMarca),
        sqlLiteral(inmobiliaria.fuenteCatalogo),
        sqlLiteral(inmobiliaria.mapapropAgencyId ?? null),
        sqlLiteral(inmobiliaria.planMensualArs),
        sqlLiteral(inmobiliaria.setupInicialArs),
        sqlLiteral(inmobiliaria.activa),
      ].join(", ")}) ON CONFLICT (id) DO NOTHING;`,
      "",
    ];

    for (const p of propiedades) {
      const amenitiesArr = `ARRAY[${p.amenities.map(sqlLiteral).join(", ")}]::text[]`;
      lines.push(
        `INSERT INTO propiedades (id, inmobiliaria_id, codigo, titulo, descripcion, estado, operacion, tipo, precio, moneda, expensas_ars, ubicacion, barrio, ciudad, provincia, ambientes, dormitorios, banos, cocheras, superficie_total_m2, superficie_cubierta_m2, amenities, fotos, destacada) VALUES (${[
          sqlLiteral(p.id),
          sqlLiteral(p.inmobiliariaId),
          sqlLiteral(p.codigo),
          sqlLiteral(p.titulo),
          sqlLiteral(p.descripcion),
          sqlLiteral(p.estado),
          sqlLiteral(p.operacion),
          sqlLiteral(p.tipo),
          sqlLiteral(p.precio),
          sqlLiteral(p.moneda),
          sqlLiteral(p.expensasArs ?? null),
          sqlLiteral(p.ubicacion),
          sqlLiteral(p.barrio),
          sqlLiteral(p.ciudad),
          sqlLiteral(p.provincia),
          sqlLiteral(p.ambientes),
          sqlLiteral(p.dormitorios),
          sqlLiteral(p.banos),
          sqlLiteral(p.cocheras),
          sqlLiteral(p.superficieTotalM2),
          sqlLiteral(p.superficieCubiertaM2),
          amenitiesArr,
          `${sqlLiteral(JSON.stringify(p.fotos))}::jsonb`,
          sqlLiteral(p.destacada),
        ].join(", ")}) ON CONFLICT (id) DO NOTHING;`
      );
    }

    lines.push("");
    for (const l of leads) {
      lines.push(
        `INSERT INTO leads (id, inmobiliaria_id, propiedad_id, nombre, email, telefono, canal, estado, mensaje_inicial, notas, historial) VALUES (${[
          sqlLiteral(l.id),
          sqlLiteral(l.inmobiliariaId),
          sqlLiteral(l.propiedadId ?? null),
          sqlLiteral(l.nombre),
          sqlLiteral(l.email ?? null),
          sqlLiteral(l.telefono),
          sqlLiteral(l.canal),
          sqlLiteral(l.estado),
          sqlLiteral(l.mensajeInicial),
          sqlLiteral(l.notas),
          `${sqlLiteral(JSON.stringify(l.historial))}::jsonb`,
        ].join(", ")}) ON CONFLICT (id) DO NOTHING;`
      );
    }

    lines.push("", "COMMIT;", "");

    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "application/sql; charset=utf-8",
        "Content-Disposition": `attachment; filename="propi-${inmobiliaria.slug}-migracion-${stamp}.sql"`,
      },
    });
  }

  // Default: JSON portable backup
  const payload = {
    version: "1.0",
    exportadoEn: new Date().toISOString(),
    plataforma: "Propi by Palo Alto (Familia Companion)",
    inmobiliaria,
    usuarios: usuarios.map(({ id, nombre, email, rol, telefono, activo }) => ({
      id,
      nombre,
      email,
      rol,
      telefono,
      activo,
    })),
    propiedades,
    leads,
    publicacionesPortales: publicaciones,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="propi-${inmobiliaria.slug}-backup-${stamp}.json"`,
    },
  });
}
