"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageHeader } from "@/components/ui";

/**
 * Página antigua que ya no existe: lleva a `href` en el cliente (la web se exporta estática, sin redirecciones de
 * servidor) y deja un enlace visible por si no hay JavaScript.
 */
export function Redirige({ href, texto }: { href: string; texto: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href);
  }, [router, href]);
  return (
    <PageHeader
      crumbs={[{ href: "/", label: "Hoy" }, { label: "Simulador de planta" }]}
      title="Esta página ha cambiado de sitio"
      icon="reactor"
      lead={
        <>
          {texto}{" "}
          <Link href={href} className="text-accent underline underline-offset-2">
            Ir al simulador de planta
          </Link>
          .
        </>
      }
    />
  );
}
