"use client";

import Link from "next/link";
import { useEffect } from "react";
import { levelInfo } from "@/content/blocks";
import { getLesson } from "@/content/catalog";
import { Icon } from "@/components/icons";
import { Breadcrumbs } from "@/components/ui";
import { useLessonRoute } from "./useLessonRoute";
import { writeLastLesson } from "./lastLesson";

/** Migas de la lección: dependen de si vienes de la ruta del operador o del temario. */
export function LessonCrumbs({ slug }: { slug: string }) {
  const r = useLessonRoute(slug);
  const l = getLesson(slug)!;
  const lv = levelInfo(l.level);
  return r.operator ? (
    <Breadcrumbs items={[{ href: "/operador", label: "Ruta del operador" }, { label: `Lección ${r.pos} de ${r.total}` }]} />
  ) : (
    <Breadcrumbs
      items={[
        { href: "/temario", label: "Temario completo" },
        { href: `/nivel/${lv.number}`, label: `Nivel ${lv.number}. ${lv.title}` },
        { label: l.title },
      ]}
    />
  );
}

/** Apunta la lección abierta para que la portada ofrezca «Continúa donde lo dejaste». No pinta nada. */
export function RememberLesson({ slug }: { slug: string }) {
  const { operator } = useLessonRoute(slug);
  useEffect(() => {
    writeLastLesson({ slug, operator, at: new Date().toISOString() });
  }, [slug, operator]);
  return null;
}

/**
 * Índice de la lección en pantallas sin la columna lateral (móvil y portátil): saltos a cada paso y al test.
 * En pantallas anchas lo hace LessonSidebar.
 */
export function LessonJump({ steps }: { steps: { id: string; label: string }[] }) {
  return (
    <nav aria-label="En esta lección" className="xl:hidden">
      <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 text-sm [scrollbar-width:thin] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {steps.map((s, i) => (
          <li key={s.id} className="shrink-0">
            <a
              href={`#${s.id}`}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 ${
                s.id === "test" ? "border-accent/40 bg-accent-soft font-medium text-accent" : "border-line bg-surface text-ink hover:border-line-strong"
              }`}
            >
              <span aria-hidden className="tabular-nums text-muted">
                {i + 1}
              </span>
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Anterior y siguiente al final de la lección. */
export function LessonPager({ slug }: { slug: string }) {
  const r = useLessonRoute(slug);
  const cur = getLesson(slug)!;
  return (
    <nav aria-label="Lecciones" className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
      {r.prev ? (
        <Link href={`/leccion/${r.prev.slug}${r.suffix}`} className="card-link rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
          <span className="flex items-center gap-1 text-sm text-muted">
            <Icon name="back" className="h-3.5 w-3.5" /> Anterior
          </span>
          <span className="mt-1 block font-medium">{r.prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {r.next ? (
        <Link href={`/leccion/${r.next.slug}${r.suffix}`} className="card-link rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)] text-right">
          <span className="flex items-center justify-end gap-1 text-sm text-muted">
            {r.operator
              ? "Siguiente en la ruta del operador"
              : r.next.level !== cur.level
                ? `Siguiente nivel: ${levelInfo(r.next.level).title}`
                : "Siguiente"}
            <Icon name="arrow" className="h-3.5 w-3.5" />
          </span>
          <span className="mt-1 block font-medium">{r.next.title}</span>
        </Link>
      ) : (
        r.operator && (
          <Link href="/operador" className="card-link rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)] text-right">
            <span className="text-sm text-muted">Última lección de la ruta</span>
            <span className="mt-1 block font-medium">Volver a la ruta del operador</span>
          </Link>
        )
      )}
    </nav>
  );
}
