"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Building,
  Edit3,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  ESTADO_PROPIEDAD_COLORS,
  ESTADO_PROPIEDAD_LABELS,
  formatPrecio,
  OPERACION_LABELS,
  TIPO_INMUEBLE_LABELS,
} from "@/lib/format";
import type {
  EstadoPropiedad,
  Propiedad,
  TipoInmueble,
  TipoOperacion,
} from "@/lib/types";

interface Props {
  initialPropiedades: Propiedad[];
}

export default function PropiedadesClient({ initialPropiedades }: Props) {
  const [items, setItems] = useState<Propiedad[]>(initialPropiedades);
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState<EstadoPropiedad | "">("");
  const [operacion, setOperacion] = useState<TipoOperacion | "">("");
  const [tipo, setTipo] = useState<TipoInmueble | "">("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtradas = useMemo(() => {
    return items.filter((p) => {
      if (estado && p.estado !== estado) return false;
      if (operacion && p.operacion !== operacion) return false;
      if (tipo && p.tipo !== tipo) return false;
      if (q.trim()) {
        const term = q.trim().toLowerCase();
        const hit =
          p.titulo.toLowerCase().includes(term) ||
          p.codigo.toLowerCase().includes(term) ||
          p.barrio.toLowerCase().includes(term) ||
          p.ubicacion.toLowerCase().includes(term);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, q, estado, operacion, tipo]);

  async function cambiarEstado(id: string, nuevoEstado: EstadoPropiedad) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/propiedades/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (res.ok) {
        const json = await res.json();
        setItems((prev) => prev.map((p) => (p.id === id ? json.data : p)));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function eliminar(id: string, titulo: string) {
    if (!window.confirm(`¿Eliminar la propiedad "${titulo}"?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/propiedades/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((p) => p.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Propiedades
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filtradas.length} de {items.length} propiedades en tu cartera
          </p>
        </div>

        <Link
          href="/propiedades/nueva"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nueva propiedad
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por código, título, dirección o barrio..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value as EstadoPropiedad | "")}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-emerald-600 focus:outline-none"
        >
          <option value="">Todos los estados</option>
          {(Object.keys(ESTADO_PROPIEDAD_LABELS) as EstadoPropiedad[]).map(
            (key) => (
              <option key={key} value={key}>
                {ESTADO_PROPIEDAD_LABELS[key]}
              </option>
            )
          )}
        </select>

        <select
          value={operacion}
          onChange={(e) => setOperacion(e.target.value as TipoOperacion | "")}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-emerald-600 focus:outline-none"
        >
          <option value="">Todas las operaciones</option>
          {(Object.keys(OPERACION_LABELS) as TipoOperacion[]).map((key) => (
            <option key={key} value={key}>
              {OPERACION_LABELS[key]}
            </option>
          ))}
        </select>

        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value as TipoInmueble | "")}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-emerald-600 focus:outline-none"
        >
          <option value="">Todos los inmuebles</option>
          {(Object.keys(TIPO_INMUEBLE_LABELS) as TipoInmueble[]).map((key) => (
            <option key={key} value={key}>
              {TIPO_INMUEBLE_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Propiedad</th>
                <th className="px-4 py-3 font-medium">Operación</th>
                <th className="px-4 py-3 font-medium">Precio</th>
                <th className="px-4 py-3 font-medium">Características</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtradas.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No hay propiedades que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                filtradas.map((prop) => {
                  const portada =
                    prop.fotos.find((f) => f.portada)?.url ?? prop.fotos[0]?.url;
                  return (
                    <tr
                      key={prop.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-[260px]">
                          <div className="h-12 w-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                            {portada ? (
                              <img
                                src={portada}
                                alt={prop.titulo}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-slate-400">
                                <Building className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-slate-400">
                              {prop.codigo} · {TIPO_INMUEBLE_LABELS[prop.tipo]}
                            </p>
                            <Link
                              href={`/propiedades/${prop.id}`}
                              className="font-medium text-slate-900 hover:text-emerald-700 line-clamp-1"
                            >
                              {prop.titulo}
                            </Link>
                            <p className="text-xs text-slate-500 truncate">
                              {prop.ubicacion}, {prop.barrio}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                        {OPERACION_LABELS[prop.operacion]}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-semibold text-slate-900 tabular-nums">
                          {formatPrecio(prop.precio, prop.moneda)}
                        </p>
                        {prop.expensasArs ? (
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            Exp. $ {new Intl.NumberFormat("es-AR").format(prop.expensasArs)}
                          </p>
                        ) : null}
                      </td>

                      <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {prop.ambientes > 0 ? `${prop.ambientes} amb · ` : ""}
                        {prop.superficieTotalM2} m² tot.
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Estado de ${prop.codigo}`}
                          disabled={busyId === prop.id}
                          value={prop.estado}
                          onChange={(e) =>
                            cambiarEstado(
                              prop.id,
                              e.target.value as EstadoPropiedad
                            )
                          }
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium focus:outline-none cursor-pointer ${ESTADO_PROPIEDAD_COLORS[prop.estado]}`}
                        >
                          {(
                            Object.keys(
                              ESTADO_PROPIEDAD_LABELS
                            ) as EstadoPropiedad[]
                          ).map((key) => (
                            <option key={key} value={key}>
                              {ESTADO_PROPIEDAD_LABELS[key]}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/propiedades/${prop.id}`}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            title="Editar"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === prop.id}
                            onClick={() => eliminar(prop.id, prop.titulo)}
                            className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
