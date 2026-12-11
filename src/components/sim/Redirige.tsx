"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageHeader } from "@/components/ui";
import type { IconName } from "@/components/icons";

/**
 * Página antigua que ya no existe: lleva a `href` en el cliente (la web se exporta estática, sin redirecciones de
 * servidor) y deja un enlace visible por si no hay JavaScript.
 */
export function Redirige({
  href,
  texto,
  seccion = "Simulador de planta",
  enlace = "Ir al simulador de planta",
  icon = "reactor",
}: {
  href: string;
  texto: string;
  /** Miga de pan y texto del enlace: por defecto, los del simulador */
  seccion?: string;
  enlace?: string;
  icon?: IconName;
}) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href);
  }, [router, href]);
  return (
    <PageHeader
      crumbs={[{ href: "/", label: "Hoy" }, { label: seccion }]}
      title="Esta página ha cambiado de sitio"
      icon={icon}
      lead={
        <>
          {texto}{" "}
          <Link href={href} className="text-accent underline underline-offset-2">
            {enlace}
          </Link>
          .
        </>
      }
    />
  );
}
