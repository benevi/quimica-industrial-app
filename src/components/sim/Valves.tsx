"use client";

import * as E from "@/sim/engine";
import type { SectionId, Sim } from "@/sim/engine";
import type { Act } from "./Sheet";
import { currentTask } from "./Coach";

/**
 * Símbolo de válvula de P&ID (dos triángulos enfrentados). El estado va por la forma: abierta hueca (borde en el azul
 * del acento), cerrada rellena de rojo. Sin verde: Victor lo rechazó en toda la app (diciembre de 2026).
 */
export function ValveGlyph({ open, size = 28, vertical = false }: { open: boolean; size?: number; vertical?: boolean }) {
  const fill = open ? "var(--surface, #ffffff)" : "#dc2626";
  const stroke = open ? "var(--accent, #2447c9)" : "#1f2937";
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 32 24" aria-hidden="true" style={vertical ? { transform: "rotate(90deg)" } : undefined}>
      <path d="M0 12 H4 M28 12 H32" stroke="#64748b" strokeWidth={3} />
      <path d="M4 3 L16 12 L4 21 Z M28 3 L16 12 L28 21 Z" style={{ fill, stroke }} strokeWidth={open ? 2.5 : 1.5} strokeLinejoin="round" />
      <path d="M16 12 V2 M11 2 H21" style={{ stroke: "var(--ink, #1f2937)" }} strokeWidth={2} />
    </svg>
  );
}

/** Mandos de las válvulas de una etapa: el operador las abre y cierra a mano. */
export function ValveBank({ s, act, active, sec, hint = true }: { s: Sim; act: Act; active: boolean; sec: SectionId; hint?: boolean }) {
  const ids = E.valvesOf(sec);
  if (!ids.length) return null;
  const target = active && hint ? currentTask(s).valve : undefined;
  return (
    <section className="rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="t-h3">
          Válvulas{" "}
          <span lang="en" className="text-sm font-normal text-muted">
            valves
          </span>
        </h3>
        <span className="text-xs text-muted">Abierta: símbolo hueco · cerrada: símbolo relleno</span>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {ids.map((v) => (
          <ValveRow key={v} v={v} name={E.VALVES[v].name} open={s.valves[v]} disabled={!active || s.closed} target={target === v} onToggle={() => act((x) => E.toggleValve(x, v))} />
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">Abre solo las que necesita la operación y ciérralas al terminar.</p>
    </section>
  );
}

/** Fila de válvula manual: símbolo, código, estado y botón. `target` la marca como tu siguiente paso. */
export function ValveRow({ v, name, open, disabled, target = false, onToggle }: { v: string; name: string; open: boolean; disabled: boolean; target?: boolean; onToggle: () => void }) {
  return (
    <li data-valve={v} className={`flex items-center gap-3 rounded-[var(--radius)] border px-3 py-2.5 ${target ? "border-signal bg-signal-soft" : "border-line"}`}>
      <ValveGlyph open={open} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-mono text-sm font-medium">{v}</span>
          <span className={`text-xs ${open ? "text-ok" : "text-bad"}`}>{open ? "abierta" : "cerrada"}</span>
          {target && <span className="inline-block whitespace-nowrap rounded-full bg-signal px-2 py-px text-xs font-medium text-on-signal">te toca</span>}
        </div>
        <div className="text-xs text-muted">{name}</div>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onToggle}
        aria-pressed={open}
        aria-label={`${open ? "Cerrar" : "Abrir"} ${v}`}
        className="min-h-9 w-20 shrink-0 rounded-[9px] border border-line-strong bg-surface px-2 py-1.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-45"
      >
        {open ? "Cerrar" : "Abrir"}
      </button>
    </li>
  );
}
