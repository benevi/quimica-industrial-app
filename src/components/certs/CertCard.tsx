"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Certification } from "@/certs/data";
import { Icon } from "@/components/icons";
import { Bar, btn } from "@/components/ui";

export type ModuleView = {
  id: string;
  code: string;
  name: string;
  hours?: number;
  gap?: string;
  uc?: string;
  pct: number;
  levelsText: string;
  lessonsText: string;
  exam?: { score: number; total: number };
  /** Preguntas disponibles para el simulacro del módulo (0 = sin simulacro) */
  questions: number;
};

/**
 * Un certificado como tarjeta plegable: a la vista solo el nombre y cuánto llevas;
 * al abrirla, cómo se saca y el detalle de cada módulo con sus prácticas.
 * Se abre sola si la dirección acaba en #id del certificado (enlaces antiguos).
 */
export function CertCard({ cert, pct, modules }: { cert: Certification; pct: number; modules: ModuleView[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.location.hash === `#${cert.id}`) setOpen(true);
  }, [cert.id]);

  const withExam = modules.filter((m) => m.exam).length;
  const meta = [cert.kind, cert.level, cert.hours ? `${cert.hours.toLocaleString("es-ES")} h` : undefined].filter(Boolean).join(" · ");

  return (
    <details
      id={cert.id}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group scroll-mt-20 rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] transition-shadow hover:shadow-[var(--shadow-lift)] open:shadow-[var(--shadow-lift)]"
    >
      <summary className="flex cursor-pointer list-none items-start gap-3 rounded-[var(--radius-lg)] px-4 py-4 group-open:rounded-b-none sm:px-5 [&::-webkit-details-marker]:hidden">
        <Icon name="chevron" className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-open:rotate-90" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-x-4">
            <h3 className="t-card min-w-0">
              <span className="tag mr-2 align-[0.1em] font-mono">{cert.short}</span>
              {cert.name}
            </h3>
            <span className="shrink-0 whitespace-nowrap pt-0.5 text-sm tabular-nums text-muted">
              <span className="font-semibold text-ink">{pct} %</span> <span className="hidden sm:inline">preparado</span>
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted">{meta}</p>
          <Bar pct={pct} className="mt-3" label={`${cert.short}: ${pct} % preparado`} />
          <p className="mt-2 text-sm text-muted">
            {modules.length} módulo{modules.length === 1 ? "" : "s"}
            {withExam > 0 && ` · ${withExam} con simulacro hecho`}
          </p>
        </div>
      </summary>

      <div className="border-t border-line px-4 py-4 sm:px-5 sm:pl-12">
        <dl className="grid max-w-[68ch] gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[110px_1fr]">
          <dt className="text-muted">Cómo se saca</dt>
          <dd>{cert.how}</dd>
          <dt className="text-muted">Coste</dt>
          <dd>{cert.cost}</dd>
          <dt className="text-muted">Fuente</dt>
          <dd>
            <a href={cert.source.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 hover:decoration-2">
              {cert.source.label}
            </a>
          </dd>
        </dl>

        <h4 className="mt-6 text-sm font-medium text-ink">Módulos</h4>
        <ul className="mt-1 divide-y divide-line">
          {modules.map((m) => (
            <li key={m.id} className="py-3">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="tag self-center font-mono">{m.code}</span>
                <span className="min-w-0 font-medium">{m.name}</span>
                {m.hours && <span className="font-mono text-xs text-muted">{m.hours} h</span>}
                <span className="ml-auto text-sm tabular-nums text-muted">{m.pct} %</span>
              </div>
              <Bar pct={m.pct} className="mt-2" label={`${m.code}: ${m.pct} %`} />
              <p className="mt-1.5 text-xs text-muted">
                {m.lessonsText}
                {m.exam && (
                  <>
                    {" "}
                    · mejor simulacro {m.exam.score}/{m.exam.total}
                  </>
                )}
                {m.levelsText && <> · Niveles: {m.levelsText}</>}
              </p>
              {m.gap && <p className="mt-2 max-w-[68ch] rounded-[8px] bg-warn-soft px-2.5 py-1.5 text-xs leading-relaxed">{m.gap}</p>}
              <div className="-ml-2 mt-1.5 flex flex-wrap gap-x-1 gap-y-0.5">
                {m.id === "sap-flujo" ? (
                  <Link href="/sap" className={btn.quiet}>
                    Abrir el simulador ERP
                  </Link>
                ) : (
                  m.questions > 0 && (
                    <Link href={`/examen/${m.id}`} className={btn.quiet}>
                      Hacer el simulacro <span className="font-normal text-muted">({m.questions} preguntas en el banco)</span>
                    </Link>
                  )
                )}
                {m.uc && (
                  <Link href={`/autoevaluacion/${m.uc}`} className={btn.quiet}>
                    Autoevaluación {m.uc.toUpperCase()}_2
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
