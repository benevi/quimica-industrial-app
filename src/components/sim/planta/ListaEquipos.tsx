"use client";

// Lista de equipos y válvulas: la misma planta que el 3D, pero con botones normales. Sirve para manejarlo todo con el
// teclado y para jugar en un ordenador sin WebGL.

import type { State } from "@/sim/vidrio";
import { FICHAS } from "./fichas";

const GRUPOS = Array.from(new Set(FICHAS.map((f) => f.grupo)));

export function ListaEquipos({ s, seleccion, objetivo, onElegir, onCerrar }: { s: State; seleccion: string | null; objetivo: string | null; onElegir: (id: string) => void; onCerrar?: () => void }) {
  const abierta = (id: string) => {
    const v = (s.valvulas as Record<string, { pos: number }>)[id] ?? (s.reguladoras as Record<string, { pos: number }>)[id];
    return v ? v.pos > 1 : null;
  };
  return (
    <nav aria-label="Equipos y válvulas de la planta" className="flex h-full min-h-0 flex-col rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow-lift)]">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <p className="font-semibold text-ink">Equipos y válvulas</p>
        {onCerrar && (
          <button type="button" className="rounded-[7px] px-2 py-1 text-sm font-medium text-accent hover:bg-accent-soft" onClick={onCerrar}>
            Cerrar
          </button>
        )}
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {GRUPOS.map((g) => (
          <section key={g} aria-label={g}>
            <p className="px-1 pb-1 text-[0.82rem] font-medium text-muted">{g}</p>
            <ul className="space-y-1">
              {FICHAS.filter((f) => f.grupo === g).map((f) => {
                const toca = objetivo === f.id || f.valvulas.includes(objetivo as never);
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => onElegir(f.id)}
                      aria-current={seleccion === f.id ? "true" : undefined}
                      className={`w-full rounded-[9px] border px-2.5 py-1.5 text-left text-sm hover:bg-soft ${seleccion === f.id ? "border-accent bg-accent-soft" : "border-transparent"}`}
                    >
                      <span className="font-mono font-semibold text-ink">{f.titulo}</span> <span className="text-muted">{f.nombre}</span>
                      {toca && <span className="ml-1 text-[0.8rem] font-semibold text-accent">· ahora toca aquí</span>}
                    </button>
                    {f.valvulas.length > 0 && (
                      <ul className="ml-3 mt-0.5 flex flex-wrap gap-1 pb-1">
                        {f.valvulas.map((v) => {
                          const a = abierta(v);
                          return (
                            <li key={v}>
                              <button
                                type="button"
                                onClick={() => onElegir(v)}
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.78rem] hover:bg-soft ${seleccion === v ? "border-accent bg-accent-soft" : objetivo === v ? "border-accent" : "border-line"}`}
                              >
                                {a ? <span aria-hidden className="inline-block h-2 w-2 rounded-full border-2 border-[#2f5bea]" /> : <span aria-hidden className="inline-block h-2 w-2 rounded-full bg-[#c52a1e]" />}
                                <span className="font-mono text-ink">{v}</span>
                                <span className="text-muted">{a ? "abierta" : "cerrada"}</span>
                                {objetivo === v && <span className="font-semibold text-accent">· toca</span>}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
