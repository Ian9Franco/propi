import { redirect } from "next/navigation";
import Link from "next/link";
import { Building2, ExternalLink, MessageCircle, Share2, Sparkles } from "lucide-react";
import { getSession } from "@/lib/auth";
import { listInmobiliariasPublicas } from "@/lib/db";
import LoginForm from "@/components/LoginForm";
import ThemeToggle from "@/components/ThemeToggle";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/propiedades");
  }
  const agencies = await listInmobiliariasPublicas();

  return (
    <main className="min-h-screen flex flex-col lg:flex-row relative">
      {/* Floating theme toggle */}
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>

      {/* Palo Alto Bordó Ciruela editorial panel */}
      <section className="pa-login-panel hidden lg:flex lg:w-[48%] bg-[#4A1426] text-[#EFE8D2] p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full opacity-35 blur-3xl"
          style={{
            background: "radial-gradient(circle, #D9A7A8 0%, transparent 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #A09C3E 0%, transparent 70%)",
          }}
        />

        <div className="flex items-center gap-3 relative">
          <div className="h-9 w-9 rounded-full bg-[#EFE8D2] text-[#4A1426] flex items-center justify-center shadow-sm">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold tracking-tight text-[#EFE8D2]">
              Propi
            </span>
            <span className="text-xs text-[#D9A7A8]">by Palo Alto</span>
          </div>
        </div>

        <div className="max-w-md space-y-6 relative">
          <h1 className="text-4xl font-bold tracking-tight leading-[1.12] text-[#EFE8D2]">
            Tu cartera de propiedades y tus consultas, sin planillas.
          </h1>
          <p className="text-[#EFE8D2]/80 text-base leading-relaxed">
            Subí tus fotos, compartí fichas listas por WhatsApp en un toque y
            seguí cada conversación desde un espacio simple y privado para tu
            inmobiliaria.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 text-sm text-[#EFE8D2]/90">
            <div className="flex items-center gap-3">
              <span className="h-8 w-8 rounded-full bg-[#EFE8D2]/12 backdrop-blur-md border border-[#D9A7A8]/25 flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4 text-[#D9A7A8]" />
              </span>
              <span>Cartera visual lista para mostrar o publicar en tu web</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-8 w-8 rounded-full bg-[#EFE8D2]/12 backdrop-blur-md border border-[#D9A7A8]/25 flex items-center justify-center shrink-0">
                <Share2 className="h-4 w-4 text-[#D9A7A8]" />
              </span>
              <span>Fichas armadas para enviar por WhatsApp en 1 clic</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-8 w-8 rounded-full bg-[#EFE8D2]/12 backdrop-blur-md border border-[#D9A7A8]/25 flex items-center justify-center shrink-0">
                <MessageCircle className="h-4 w-4 text-[#D9A7A8]" />
              </span>
              <span>Bandeja de consultas conectada directo a tus chats</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 relative">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wider text-[#D9A7A8]/80">
              Vidrieras activas
            </p>
            <div className="flex flex-wrap gap-2">
              {agencies.map((a) => (
                <Link
                  key={a.id}
                  href={`/sitio/${a.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A7A8]/25 bg-[#6B1F42]/50 backdrop-blur-md px-3.5 py-1.5 text-xs text-[#EFE8D2] hover:bg-[#6B1F42]/80 transition-colors"
                >
                  {a.nombre} · {a.ciudad}
                  <ExternalLink className="h-3 w-3 text-[#D9A7A8]" />
                </Link>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#D9A7A8]/70 pt-2 border-t border-[#D9A7A8]/15">
            Familia <span className="text-[#EFE8D2] font-medium">Companion</span> by Ian
          </p>
        </div>
      </section>

      <section className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 gap-6">
        <LoginForm />
        <p className="lg:hidden text-[11px] text-[var(--ink-muted)]">
          Propi by Palo Alto · Familia Companion by Ian
        </p>
      </section>
    </main>
  );
}
