import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans, Poppins } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display-custom",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Propi — by Palo Alto",
  description:
    "Propi, by Palo Alto. Mostrá tus propiedades, compartí fichas por WhatsApp y respondé consultas desde un solo lugar. Parte de la familia Companion.",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var mode = localStorage.getItem('propi-theme-mode') || 'auto';
    var hour = new Date().getHours();
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isNight = mode === 'night' || (mode === 'auto' && (hour >= 19 || hour < 7 || prefersDark));
    if (isNight) document.documentElement.classList.add('night-mono');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es-AR"
      className={`${dmSans.variable} ${bricolage.variable} ${poppins.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
