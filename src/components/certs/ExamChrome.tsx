"use client";

import { Icon } from "@/components/icons";

/** Barra fija con el reloj, lo respondido y el botón de entregar, común a todos los exámenes y simulacros. */
export function TimerBar({ left, answered, onFinish }: { left: number; answered?: React.ReactNode; onFinish: () => void }) {
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const low = left < 300;
  return (
    <div className="sticky top-14 z-[5] flex items-center gap-3 rounded-[var(--radius-lg)] border border-line bg-surface/95 px-3 py-2 text-sm shadow-[var(--shadow-lift)] backdrop-blur sm:gap-4 sm:px-4 lg:top-4">
      <span
        className={`inline-flex items-center gap-2 rounded-[8px] px-2.5 py-1 font-mono text-[0.95rem] tabular-nums ${low ? "bg-bad-soft font-semibold text-bad" : "bg-soft text-ink"}`}
      >
        <Icon name="gauge" className="h-4 w-4 shrink-0" />
        <span className="sr-only">Tiempo restante: </span>
        {mm}:{ss}
        {low && <span className="font-sans text-xs font-medium">poco tiempo</span>}
      </span>
      {/* Aviso para lectores de pantalla al entrar en los últimos 5 minutos y en el último */}
      <span className="sr-only" aria-live="assertive">
        {left <= 60 ? "Queda menos de un minuto" : low ? "Quedan menos de 5 minutos" : ""}
      </span>
      {answered && <span className="min-w-0 truncate tabular-nums text-muted">{answered}</span>}
      <button
        onClick={onFinish}
        className="ml-auto inline-flex shrink-0 items-center justify-center gap-2 rounded-[9px] bg-accent px-4 py-1.5 text-[0.94rem] font-medium text-[var(--on-accent)] shadow-[0_1px_2px_rgb(36_71_201/0.25)] transition-colors hover:bg-accent-ink"
      >
        Entregar
      </button>
    </div>
  );
}

/** Resultado de un examen: superficie normal con una franja de color fina, sin fondos grandes de color. */
export function ResultPanel({ passed, label, title, children }: { passed: boolean; label?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section role="status" className="relative overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow-lift)]">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${passed ? "bg-ok" : "bg-bad"}`} />
      <div className="flex gap-4 p-5 pl-6 sm:p-6 sm:pl-7">
        <span
          aria-hidden
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-[10px] ${passed ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}
        >
          <Icon name={passed ? "tick" : "close"} className="h-[22px] w-[22px]" />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="t-h2">{title}</p>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${passed ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}
            >
              {label ?? (passed ? "Aprobado" : "Aún no")}
            </span>
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
