"use client";

import { useState } from "react";
import type { EquipoPlanta } from "@/content/equipos-planta";
import { Dibujo } from "./dibujos";
import { CICLOS, type Equipo3D } from "./ciclos";
import { Visor3D } from "./Visor3D";

/** Dibujo de un equipo con sus piezas numeradas y, al lado, qué es cada una. Pulsar un número o su texto la señala. */
export function FichaEquipo({ equipo }: { equipo: EquipoPlanta }) {
  const [sel, setSel] = useState<number | null>(null);
  const [en3d, setEn3d] = useState(false);
  const modelo = equipo.id in CICLOS ? (equipo.id as Equipo3D) : null;
  const marcar = (i: number) => setSel((s) => (s === i ? null : i));

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-8">
      <div className={`min-w-0 lg:self-start ${en3d ? "" : "lg:sticky lg:top-20"}`}>
        <h3 className="t-h3 flex flex-wrap items-baseline gap-x-2">
          {equipo.nombre}
          {equipo.codigo && <span className="font-mono text-sm font-normal text-muted">{equipo.codigo}</span>}
        </h3>
        <p lang="en" className="text-sm text-muted">{equipo.en}</p>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed">{equipo.resumen}</p>
        {modelo && (
          <div role="group" aria-label="Cómo verlo" className="mt-3 inline-flex rounded-[9px] border border-line-strong p-0.5">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={en3d === v}
                onClick={() => setEn3d(v)}
                className={`rounded-[7px] px-3 py-1.5 text-sm ${en3d === v ? "bg-accent font-medium text-[var(--on-accent)]" : "hover:bg-soft"}`}
              >
                {v ? "Modelo 3D" : "Dibujo en corte"}
              </button>
            ))}
          </div>
        )}
        {en3d && modelo ? (
          <Visor3D equipo={modelo} sel={sel} alPulsar={marcar} />
        ) : (
        <svg
          viewBox="0 0 360 284"
          role="img"
          aria-label={`Dibujo en corte: ${equipo.nombre}. Piezas: ${equipo.piezas.map((p, i) => `${i + 1}, ${p.nombre}`).join("; ")}.`}
          className="mt-4 block w-full rounded-[var(--radius)] border border-line bg-bg"
        >
          <Dibujo id={equipo.id} />
          {equipo.piezas.map((p, i) => {
            const on = sel === i;
            return (
              <g key={p.nombre} onClick={() => marcar(i)} className="cursor-pointer">
                <path d={`M${p.n[0]} ${p.n[1]}L${p.p[0]} ${p.p[1]}`} stroke="var(--bg)" strokeWidth={on ? 6 : 4} />
                <path d={`M${p.n[0]} ${p.n[1]}L${p.p[0]} ${p.p[1]}`} stroke={on ? "var(--accent)" : "var(--ink)"} strokeWidth={on ? 2.6 : 1.2} />
                <circle cx={p.p[0]} cy={p.p[1]} r={on ? 6 : 3.4} fill={on ? "var(--accent)" : "var(--ink)"} stroke="var(--bg)" strokeWidth={1.6} />
                <circle cx={p.n[0]} cy={p.n[1]} r={18} fill="transparent" />
                <circle cx={p.n[0]} cy={p.n[1]} r={11} fill={on ? "var(--accent)" : "var(--surface)"} stroke={on ? "var(--accent)" : "var(--ink)"} strokeWidth={1.6} />
                <text x={p.n[0]} y={p.n[1]} dy="0.36em" textAnchor="middle" fontSize={13} fontWeight={600} fill={on ? "var(--on-accent)" : "var(--ink)"}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
        )}
        {/* En pantallas estrechas la lista queda lejos del dibujo: la pieza elegida se explica también aquí */}
        <p className="mt-2 min-h-16 rounded-[var(--radius)] bg-soft p-3 text-sm leading-relaxed lg:hidden" aria-hidden>
          {sel === null ? (
            <span className="text-muted">Pulsa un número para saber qué es.</span>
          ) : (
            <>
              <span className="font-medium">{sel + 1}. {equipo.piezas[sel].nombre}.</span> {equipo.piezas[sel].que}
            </>
          )}
        </p>
      </div>

      <ol className="min-w-0 space-y-1">
        {equipo.piezas.map((p, i) => {
          const on = sel === i;
          return (
            <li key={p.nombre}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => marcar(i)}
                className={`flex w-full gap-3 rounded-[var(--radius)] p-2.5 text-left transition-colors ${on ? "bg-accent-soft" : "hover:bg-soft"}`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-semibold tabular-nums ${
                    on ? "border-accent bg-accent text-[var(--on-accent)]" : "border-line-strong"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 text-sm leading-relaxed">
                  <span className="font-medium">{p.nombre}</span>{" "}
                  <span lang="en" className="text-muted">({p.en})</span>
                  <span className="block">{p.que}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
