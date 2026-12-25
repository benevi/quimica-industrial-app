"use client";

// Barra de arriba: lote, reloj de planta, velocidad del tiempo, «hasta el próximo evento», pausa y la guía.

import { Icon } from "@/components/icons";
import type { State } from "@/sim/vidrio";
import { dia, hora } from "./formato";
import { VELOCIDADES } from "./useLote";

export function BarraSuperior({
  s,
  corriendo,
  hastaEvento,
  velocidad,
  guiado,
  examen = false,
  onCorrer,
  onVelocidad,
  onEvento,
  onGuiado,
  onSalir,
}: {
  s: State;
  corriendo: boolean;
  hastaEvento: boolean;
  velocidad: number;
  guiado: boolean;
  /** Lote de examen: la guía no se puede encender. */
  examen?: boolean;
  onCorrer: (v: boolean) => void;
  onVelocidad: (v: number) => void;
  onEvento: () => void;
  onGuiado: (v: boolean) => void;
  onSalir: () => void;
}) {
  return (
    <header className="flex items-center gap-3 border-b border-line bg-surface px-3 py-2">
      <button type="button" onClick={onSalir} className="inline-flex items-center gap-1.5 rounded-[8px] px-2 py-1.5 text-sm font-medium text-accent hover:bg-accent-soft">
        <Icon name="back" className="h-4 w-4" />
        Salir
      </button>
      <div className="min-w-0 border-l border-line pl-3">
        <p className="truncate text-[0.82rem] text-muted">
          Planta de vidrio · reactor <span className="font-mono">R-501</span>
        </p>
        <p className="truncate text-sm text-ink">
          Lote <span className="font-mono font-semibold">{s.lote}</span>
        </p>
      </div>
      <div className="border-l border-line pl-3" aria-live="off">
        <p className="text-[0.82rem] text-muted">Hora de planta · día {dia(s.t)}</p>
        <p className="font-mono text-[1.35rem] font-semibold leading-none tabular-nums text-ink">{hora(s.t, true)}</p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => onCorrer(!corriendo)}
          className={`inline-flex min-w-[8.5rem] items-center justify-center gap-2 rounded-[9px] px-3 py-2 text-sm font-semibold ${corriendo ? "border border-line-strong bg-surface text-ink hover:bg-soft" : "bg-accent text-[var(--on-accent)] hover:bg-accent-ink"}`}
        >
          {corriendo ? (
            <>
              <span aria-hidden className="inline-flex gap-[3px]">
                <span className="h-3.5 w-[4px] rounded-sm bg-current" />
                <span className="h-3.5 w-[4px] rounded-sm bg-current" />
              </span>
              Pausar
            </>
          ) : (
            <>
              <Icon name="play" className="h-4 w-4" />
              Correr el tiempo
            </>
          )}
        </button>
        <div role="radiogroup" aria-label="Velocidad del tiempo" className="flex rounded-[9px] border border-line bg-bg p-0.5">
          {VELOCIDADES.map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={velocidad === v}
              onClick={() => onVelocidad(v)}
              className={`rounded-[7px] px-2.5 py-1.5 font-mono text-sm ${velocidad === v ? "bg-surface font-semibold text-accent shadow-sm ring-1 ring-accent/50" : "text-muted hover:text-ink"}`}
            >
              ×{v}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onEvento}
          disabled={hastaEvento}
          className="rounded-[9px] border border-line bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-soft disabled:opacity-60"
          title="Corre deprisa hasta que haya algo que hacer o mirar"
        >
          {hastaEvento ? "Corriendo…" : "Hasta el próximo evento"}
        </button>
        {examen ? (
          <span className="ml-1 rounded-[9px] border border-line px-2.5 py-1.5 text-sm font-medium text-ink" title="En el examen no hay guía ni pistas">
            Examen: sin guía
          </span>
        ) : (
          <label className="ml-1 inline-flex cursor-pointer items-center gap-2 rounded-[9px] px-2 py-2 text-sm text-ink hover:bg-soft">
            <input type="checkbox" checked={guiado} onChange={(e) => onGuiado(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
            Guía paso a paso
          </label>
        )}
      </div>
    </header>
  );
}
