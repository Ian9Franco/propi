"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import {
  borrarFoto,
  borrarVideo,
  getSupabaseClient,
  isSupabaseConfigured,
  subirFoto,
  subirVideo,
  urlMedia,
} from "@/lib/media";

interface FotoRow {
  id: string;
  propiedad_id: string;
  path: string;
  thumb_path: string;
  orden: number;
}

interface PropiedadRow {
  id: string;
  inmobiliaria_id: string;
  titulo: string;
  descripcion: string | null;
  operacion: "venta" | "alquiler";
  precio: number | null;
  moneda: "USD" | "ARS" | null;
  ciudad: string | null;
  video_path: string | null;
  publicada: boolean;
  creada: string;
  fotos: FotoRow[];
}

interface SupabaseWebClientProps {
  siteUrl: string;
  agencyName: string;
}

export default function SupabaseWebClient({
  siteUrl,
  agencyName,
}: SupabaseWebClientProps) {
  const configured = isSupabaseConfigured();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [inmobiliariaId, setInmobiliariaId] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Supabase Auth form
  const [email, setEmail] = useState("ian9franco@gmail.com");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Properties state
  const [items, setItems] = useState<PropiedadRow[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New property form
  const [showNew, setShowNew] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [operacion, setOperacion] = useState<"venta" | "alquiler">("venta");
  const [precio, setPrecio] = useState("");
  const [moneda, setMoneda] = useState<"USD" | "ARS">("USD");
  const [ciudad, setCiudad] = useState("Ituzaingó");
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    if (!configured) return;
    setLoadingItems(true);
    setErrorMsg(null);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("propiedades")
      .select(
        "id, inmobiliaria_id, titulo, descripcion, operacion, precio, moneda, ciudad, video_path, publicada, creada, fotos(id, propiedad_id, path, thumb_path, orden)"
      )
      .order("creada", { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setItems((data ?? []) as unknown as PropiedadRow[]);
    }
    setLoadingItems(false);
  }, [configured]);

  useEffect(() => {
    if (!configured) {
      setLoadingAuth(false);
      return;
    }

    const supabase = getSupabaseClient();
    void (async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (user) {
        setUserEmail(user.email ?? null);
        const { data: inmo } = await supabase
          .from("inmobiliarias")
          .select("id")
          .eq("owner_id", user.id)
          .maybeSingle();
        setInmobiliariaId(inmo?.id ?? null);
        await loadData();
      }
      setLoadingAuth(false);
    })();
  }, [configured, loadData]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      setAuthError(error?.message ?? "No se pudo iniciar sesión en Supabase.");
      setAuthBusy(false);
      return;
    }
    setUserEmail(data.user.email ?? null);
    const { data: inmo } = await supabase
      .from("inmobiliarias")
      .select("id")
      .eq("owner_id", data.user.id)
      .maybeSingle();
    setInmobiliariaId(inmo?.id ?? null);
    await loadData();
    setAuthBusy(false);
  }

  async function handleLogout() {
    await getSupabaseClient().auth.signOut();
    setUserEmail(null);
    setInmobiliariaId(null);
    setItems([]);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!inmobiliariaId) {
      setErrorMsg("Tu usuario de Supabase no tiene una inmobiliaria vinculada.");
      return;
    }
    setCreating(true);
    setErrorMsg(null);
    setNotice(null);
    const supabase = getSupabaseClient();
    const { error } = await supabase.from("propiedades").insert({
      inmobiliaria_id: inmobiliariaId,
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || null,
      operacion,
      precio: precio ? Number(precio) : null,
      moneda,
      ciudad: ciudad.trim() || null,
      publicada: false,
    });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setTitulo("");
      setDescripcion("");
      setPrecio("");
      setShowNew(false);
      setNotice("Propiedad creada en borrador. Ya podés subir fotos, video y publicarla.");
      await loadData();
    }
    setCreating(false);
  }

  async function togglePublish(item: PropiedadRow) {
    setBusyId(item.id);
    setErrorMsg(null);
    const { error } = await getSupabaseClient()
      .from("propiedades")
      .update({ publicada: !item.publicada })
      .eq("id", item.id);
    if (error) setErrorMsg(error.message);
    else {
      setNotice(
        !item.publicada
          ? `"${item.titulo}" publicada. Ya está visible en el sitio web.`
          : `"${item.titulo}" pasó a borrador.`
      );
      await loadData();
    }
    setBusyId(null);
  }

  async function handleUploadPhotos(item: PropiedadRow, files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusyId(item.id);
    setErrorMsg(null);
    try {
      const startOrder = item.fotos.length;
      for (let i = 0; i < files.length; i += 1) {
        await subirFoto(item.id, files[i], startOrder + i);
      }
      setNotice(`Se subieron ${files.length} foto(s) comprimidas a Supabase Storage.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error al subir fotos.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleUploadVideo(item: PropiedadRow, file: File | undefined) {
    if (!file) return;
    setBusyId(item.id);
    setErrorMsg(null);
    try {
      await subirVideo(item.id, file);
      setNotice("Video MP4 subido y vinculado a la propiedad.");
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error al subir video.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeletePhoto(itemId: string, foto: FotoRow) {
    setBusyId(itemId);
    setErrorMsg(null);
    try {
      await borrarFoto(foto);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error al borrar foto.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteProperty(item: PropiedadRow) {
    if (!window.confirm(`¿Eliminar "${item.titulo}" y todos sus archivos?`)) {
      return;
    }
    setBusyId(item.id);
    setErrorMsg(null);
    try {
      for (const f of item.fotos) {
        await borrarFoto(f);
      }
      if (item.video_path) {
        await borrarVideo(item.id, item.video_path);
      }
      const { error } = await getSupabaseClient()
        .from("propiedades")
        .delete()
        .eq("id", item.id);
      if (error) throw error;
      setNotice("Propiedad eliminada junto con sus fotos y video.");
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error al eliminar.");
    } finally {
      setBusyId(null);
    }
  }

  if (!configured) {
    return (
      <div className="liquid-glass rounded-3xl p-6 sm:p-8">
        <h1 className="text-xl font-semibold text-[var(--ink-primary)]">
          Supabase no configurado
        </h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">
          Agregá <code>NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> en tus variables de
          entorno para habilitar la publicación directa en el sitio web.
        </p>
      </div>
    );
  }

  if (loadingAuth) {
    return (
      <div className="liquid-glass rounded-3xl p-10 flex items-center justify-center gap-2 text-sm text-[var(--ink-muted)]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Conectando con Supabase...
      </div>
    );
  }

  if (!userEmail) {
    return (
      <div className="max-w-md mx-auto liquid-glass-strong rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            Pipeline en vivo · Supabase
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink-primary)] mt-1">
            Publicar en {agencyName}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] mt-1.5">
            Iniciá sesión con tu usuario de Supabase para crear propiedades,
            subir fotos/videos MP4 y publicarlas al instante en la web.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Email Supabase
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="liquid-input w-full rounded-2xl px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="liquid-input w-full rounded-2xl px-4 py-2.5 text-sm"
              placeholder="••••••••"
            />
          </div>
          {authError && (
            <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={authBusy}
            className="btn-pa-primary w-full rounded-full py-2.5 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
            Conectar con Supabase
          </button>
        </form>
      </div>
    );
  }

  const cleanSiteUrl = siteUrl.replace(/\/$/, "");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            Supabase conectado · {userEmail}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] mt-1">
            Publicaciones en la Web
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={cleanSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-[var(--ink-primary)]"
          >
            Ver sitio web
            <ExternalLink className="h-3.5 w-3.5 opacity-70" />
          </a>
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="btn-pa-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nueva propiedad
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
            title="Cerrar sesión de Supabase"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Create Property Form */}
      {showNew && (
        <form
          onSubmit={handleCreate}
          className="liquid-glass-strong rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            Nueva propiedad en Supabase
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Título *
              </label>
              <input
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Casa 4 amb con parque en Ituzaingó"
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Operación
              </label>
              <select
                value={operacion}
                onChange={(e) =>
                  setOperacion(e.target.value as "venta" | "alquiler")
                }
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm"
              >
                <option value="venta">Venta</option>
                <option value="alquiler">Alquiler</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Ciudad
              </label>
              <input
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Precio
              </label>
              <input
                type="number"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                placeholder="250000"
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Moneda
              </label>
              <select
                value={moneda}
                onChange={(e) => setMoneda(e.target.value as "USD" | "ARS")}
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm"
              >
                <option value="USD">USD</option>
                <option value="ARS">ARS</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                Descripción
              </label>
              <textarea
                rows={3}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="liquid-input w-full rounded-2xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="liquid-glass rounded-full px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating}
              className="btn-pa-primary rounded-full px-5 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Guardar borrador
            </button>
          </div>
        </form>
      )}

      {/* Property List */}
      {loadingItems ? (
        <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-[var(--ink-muted)]">
          Cargando propiedades de Supabase...
        </div>
      ) : items.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-[var(--ink-muted)]">
          Todavía no hay propiedades cargadas en Supabase. Creá la primera arriba.
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => {
            const sortedFotos = [...(item.fotos ?? [])].sort(
              (a, b) => a.orden - b.orden
            );
            const busy = busyId === item.id;
            return (
              <div
                key={item.id}
                className="liquid-glass rounded-3xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.publicada
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {item.publicada ? "Publicada en web" : "Borrador"}
                      </span>
                      <span className="rounded-full bg-black/[0.06] px-2.5 py-0.5 text-[11px] uppercase font-medium text-[var(--ink-secondary)]">
                        {item.operacion}
                      </span>
                      {item.ciudad && (
                        <span className="text-xs text-[var(--ink-muted)]">
                          {item.ciudad}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--ink-primary)] mt-1.5">
                      {item.titulo}
                    </h3>
                    {item.precio && (
                      <p className="text-sm font-medium text-[var(--ink-secondary)] tabular-nums">
                        {item.moneda ?? "USD"}{" "}
                        {Number(item.precio).toLocaleString("es-AR")}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => togglePublish(item)}
                      className="btn-pa-primary rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50"
                    >
                      {item.publicada ? "Pasar a borrador" : "Publicar"}
                    </button>
                    {item.publicada && (
                      <a
                        href={`${cleanSiteUrl}/propiedades/${item.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)]"
                      >
                        Ver en web
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeleteProperty(item)}
                      className="liquid-glass rounded-full p-2 text-rose-600 cursor-pointer disabled:opacity-50"
                      title="Eliminar propiedad"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Photos & Video Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--glass-rim)]">
                  <label className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Subir fotos
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={busy}
                      className="hidden"
                      onChange={(e) => {
                        void handleUploadPhotos(item, e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  <label className="liquid-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer">
                    <Video className="h-3.5 w-3.5" />
                    {item.video_path ? "Reemplazar video MP4" : "Subir video MP4"}
                    <input
                      type="file"
                      accept="video/mp4"
                      disabled={busy}
                      className="hidden"
                      onChange={(e) => {
                        void handleUploadVideo(item, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  {item.video_path && (
                    <span className="text-[11px] font-medium text-emerald-700">
                      ✓ Video MP4 cargado
                    </span>
                  )}

                  {busy && (
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Procesando...
                    </span>
                  )}
                </div>

                {sortedFotos.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
                    {sortedFotos.map((foto) => (
                      <div
                        key={foto.id}
                        className="group relative aspect-square rounded-xl overflow-hidden bg-black/5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={urlMedia(foto.thumb_path)}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeletePhoto(item.id, foto)}
                          className="absolute top-1.5 right-1.5 rounded-full bg-black/70 p-1 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Borrar foto"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
