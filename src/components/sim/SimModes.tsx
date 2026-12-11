import type { ReactNode } from "react";
import type { IconName } from "@/components/icons";
import { PageHeader } from "@/components/ui";

/**
 * Marco común de las páginas del simulador de lote y de sus ejercicios aparte (auditoría de hojas, reactor anterior).
 * Ya no hay pestañas de modos. El simulador de planta (/simulador) es la planta de vidrio y no usa este marco; lo usan
 * la auditoría de hojas y las partidas antiguas del R-204 (/simulador/r204 y /simulador/reactor-v1). `crumb` añade una miga tras «Simulador de planta» en las páginas que no son el simulador.
 * `wide` ensancha la página (sin pisar la barra lateral) para que la planta y el «qué hacer ahora» quepan lado a lado.
 * La cabecera y el contenido comparten siempre la misma columna: si se ensancha, se ensancha todo junto.
 */
export function SimShell({
  crumb,
  title,
  en,
  lead,
  aside,
  icon = "reactor",
  wide = false,
  children,
}: {
  crumb?: string;
  title: string;
  en: string;
  lead: ReactNode;
  /** Enlaces discretos bajo la entradilla (p. ej. a la auditoría de hojas). */
  aside?: ReactNode;
  icon?: IconName;
  wide?: boolean;
  children: ReactNode;
}) {
  const crumbs = crumb
    ? [{ href: "/", label: "Hoy" }, { href: "/simulador", label: "Simulador de planta" }, { label: crumb }]
    : [{ href: "/", label: "Hoy" }, { label: "Simulador de planta" }];
  return (
    <div data-ancho={wide ? "" : undefined} className={wide ? "relative left-1/2 w-[min(100vw_-_2rem,80rem)] -translate-x-1/2 lg:w-[min(100vw_-_20rem,80rem)]" : undefined}>
      <PageHeader crumbs={crumbs} title={title} en={en} icon={icon} lead={lead}>
        {aside && <div className="pt-2 text-sm text-muted">{aside}</div>}
      </PageHeader>
      <div className="space-y-6">{children}</div>
    </div>
  );
}
