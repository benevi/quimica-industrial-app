"use client";

import Link from "next/link";
import { useCertState } from "@/certs/useCertState";
import { Icon } from "@/components/icons";
import { useProgress } from "@/lib/progress";

/** Lista de lecciones o de supuestos con su marca de hecho, leída del progreso guardado */
export function SyllabusProgress({ mode, items }: { mode: "lessons" | "cases"; items: { id: string; title: string; unit: string }[] }) {
  const { progress } = useProgress();
  const { state } = useCertState();
  if (items.length === 0) return <p className="mt-1 text-xs text-muted">Sin lección específica todavía: estúdialo con el banco de preguntas.</p>;
  return (
    <ul className={mode === "cases" ? "mt-3 grid gap-2.5 md:grid-cols-2" : "mt-1.5 flex flex-wrap gap-x-4 gap-y-1"}>
      {items.map((it) => {
        if (mode === "lessons") {
          const done = progress[it.id]?.done;
          return (
            <li key={it.id}>
              <Link
                href={`/leccion/${it.id}`}
                className={`inline-flex items-center gap-1 text-sm underline underline-offset-2 hover:decoration-2 ${done ? "text-ok" : "text-accent"}`}
              >
                {done && <Icon name="check" className="h-3.5 w-3.5" />}
                {it.title}
                {done && <span className="sr-only"> (completada)</span>}
              </Link>
            </li>
          );
        }
        const best = state.cases[it.id];
        const passed = best !== undefined && best >= 0.7;
        return (
          <li key={it.id}>
            <Link
              href={`/supuesto/${it.id}`}
              className="card-link group flex h-full items-start gap-3 rounded-[var(--radius)] border border-line bg-surface px-3.5 py-3 text-sm shadow-[var(--shadow)]"
            >
              {passed ? (
                <span aria-hidden className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-accent text-[var(--on-accent)]"><Icon name="tick" className="h-3 w-3" /></span>
              ) : (
                <span aria-hidden className="mt-0.5 h-[18px] w-[18px] shrink-0 rounded-full border-[1.5px] border-line-strong" />
              )}
              <span className="min-w-0 flex-1 leading-snug group-hover:text-accent">
                {it.title}
                {passed && <span className="sr-only"> (superado)</span>}
              </span>
              <span className="shrink-0 pt-px text-xs tabular-nums text-muted">
                <span className="t-tag">{it.unit}</span>
                {best !== undefined ? ` · ${Math.round(best * 100)} %` : ""}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
