/* eslint-disable @next/next/no-img-element */

type LogoVariant = "isotipo" | "horizontal" | "apilado";
type LogoTone = "auto" | "light" | "dark";

interface PropiLogoProps {
  variant?: LogoVariant;
  tone?: LogoTone;
  className?: string;
  alt?: string;
}

const ASSETS: Record<LogoVariant, { light: string; dark: string }> = {
  isotipo: {
    light: "/marca/isotipo.png",
    dark: "/marca/isotipo-dark.png",
  },
  horizontal: {
    light: "/marca/logo.png",
    dark: "/marca/logo-dark.png",
  },
  apilado: {
    light: "/marca/apilado.png",
    dark: "/marca/apilado-dark.png",
  },
};

export default function PropiLogo({
  variant = "horizontal",
  tone = "auto",
  className = "h-8 w-auto",
  alt = "Propi by Palo Alto",
}: PropiLogoProps) {
  const src = ASSETS[variant];

  if (tone === "light") {
    return (
      <img
        src={src.light}
        alt={alt}
        className={`select-none object-contain ${className}`}
      />
    );
  }

  if (tone === "dark") {
    return (
      <img
        src={src.dark}
        alt={alt}
        className={`select-none object-contain ${className}`}
      />
    );
  }

  return (
    <>
      <img
        src={src.dark}
        alt={alt}
        className={`propi-logo-for-light select-none object-contain ${className}`}
      />
      <img
        src={src.light}
        alt={alt}
        className={`propi-logo-for-dark select-none object-contain ${className}`}
      />
    </>
  );
}
