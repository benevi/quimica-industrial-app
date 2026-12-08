"use client";

// Franja de abajo: lecturas grandes del reactor y alarmas activas en lenguaje llano, con su prioridad por forma y
// texto (no solo por color) y el botón de reconocer.

import { alarmas, lecturas, type Accion, type Lectura, type Prioridad, type Resultado, type State } from "@/sim/vidrio";
import { valorLectura } from "./Controles";

const PRIO: Record<Prioridad, { forma: string; txt: string; cls: string; borde: string }> = {
  alta: { forma: "▲", txt: "alta", cls: "text-bad", borde: "border-bad" },
  media: { forma: "◆", txt: "media", cls: "text-[#8a5d00] dark:text-signal", borde: "border-signal" },
  baja: { forma: "●", txt: "baja", cls: "text-muted", borde: "border-line-strong" },
};

function Tile({ titulo, l, sub, onClick, mira }: { titulo: string; l: Lectura | undefined; sub?: React.ReactNode; onClick?: () => void; mira?: boolean }) {
  const p = l?.alarma ? PRIO[l.alarma] : null;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative min-w-0 rounded-[12px] border-2 bg-surface px-3 py-2 text-left transition-colors hover:bg-soft ${p ? p.borde : mira ? "border-accent" : "border-line"} ${mira ? "ring-4 ring-accent/25" : ""}`}
    >
      <p className="truncate text-[0.82rem] font-medium leading-tight text-ink">{titulo}</p>
      <p className="truncate font-mono text-[0.72rem] leading-tight text-muted">{l?.tag}</p>
      <p className="mt-0.5 whitespace-nowrap font-mono text-[1.45rem] font-semibold leading-tight tabular-nums text-ink">
        {valorLectura(l)}
        {/* Una unidad larga («bar g») va debajo para que el valor quepa en la tarjeta. */}
        <span className={`${(l?.unidad ?? "").length > 3 ? "block" : "ml-1"} text-[0.78rem] font-normal text-muted`}>{l?.unidad}</span>
      </p>
      {p && (
        <p className={`text-[0.8rem] font-semibold ${p.cls}`}>
          <span aria-hidden>{p.forma}</span> alarma {p.txt}
        </p>
      )}
      {mira && !p && <p className="text-[0.76rem] font-semibold text-accent">Mira aquí</p>}
      {sub && !p && !mira && <p className="mt-0.5 line-clamp-2 text-[0.76rem] leading-snug text-muted">{sub}</p>}
    </button>
  );
}

export function Lecturas({ s, hacer, onVer, objetivo = null }: { s: State; hacer: (a: Accion) => Resultado; onVer: (id: string) => void; objetivo?: string | null }) {
  const L = lecturas(s);
  const al = alarmas(s);
  const sinReconocer = al.filter((a) => !a.reconocida).length;
  const camisa = String(L["XI-501J"]?.valor ?? "");
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_minmax(270px,30%)] gap-3 border-t border-line bg-bg px-3 py-2.5">
      <div className="grid min-w-0 grid-cols-6 gap-2" aria-label="Lecturas principales">
        <Tile titulo="Masa" l={L["TI-501"]} mira={objetivo === "TI-501"} sub={`Agitador ${valorLectura(L["SI-501"])} rpm`} onClick={() => onVer("R-501")} />
        <Tile titulo="Camisa" l={L["TI-501J"]} mira={objetivo === "TI-501J"} sub={`${camisa}${camisa === "vapor" ? ` · ${valorLectura(L["PI-501J"])} bar g` : ""}`} onClick={() => onVer("camisa")} />
        <Tile titulo="Cabeza" l={L["PI-501"]} mira={objetivo === "PI-501"} sub="Vacío en negativo" onClick={() => onVer("R-501")} />
        <Tile titulo="Volumen" l={L["LI-501"]} mira={objetivo === "LI-501"} sub={`${valorLectura(L["WI-501"])} kg`} onClick={() => onVer("R-501")} />
        <Tile titulo="Oxígeno" l={L["AI-501"]} mira={objetivo === "AI-501"} sub="Máximo 2 % (SOP)" onClick={() => onVer("R-501")} />
        <Tile titulo="Condensador" l={L["TI-521"]} mira={objetivo === "TI-521"} sub={`Agua ${valorLectura(L["FI-521"])} m³/h`} onClick={() => onVer("E-521")} />
      </div>
      <section id="panel-alarmas" tabIndex={-1} aria-label="Alarmas activas" className="flex min-h-0 flex-col rounded-[12px] border border-line bg-surface outline-none">
        <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
          <p className="text-[0.9rem] font-semibold text-ink">
            Alarmas {al.length > 0 && <span className="font-normal text-muted">({al.length})</span>}
          </p>
          <div className="flex gap-1">
            <button type="button" className="rounded-[7px] px-2 py-1 text-[0.82rem] font-medium text-accent hover:bg-accent-soft disabled:opacity-40" disabled={sinReconocer === 0} onClick={() => hacer({ tipo: "reconocer" })}>
              Reconocer todas
            </button>
            <details className="relative">
              <summary className="cursor-pointer list-none rounded-[7px] px-2 py-1 text-[0.82rem] font-medium text-accent hover:bg-accent-soft [&::-webkit-details-marker]:hidden">Avisar…</summary>
              <div className="absolute bottom-full right-0 z-20 mb-1 w-56 rounded-[10px] border border-line bg-surface p-1.5 shadow-[var(--shadow-lift)]">
                <button type="button" className="block w-full rounded-[7px] px-2 py-1.5 text-left text-sm hover:bg-soft" onClick={() => hacer({ tipo: "avisar", a: "mantenimiento" })}>
                  Avisar a mantenimiento
                </button>
                <button type="button" className="block w-full rounded-[7px] px-2 py-1.5 text-left text-sm hover:bg-soft" onClick={() => hacer({ tipo: "avisar", a: "jefe" })}>
                  Avisar al jefe de turno
                </button>
              </div>
            </details>
          </div>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto" aria-live="polite">
          {al.length === 0 && <li className="px-3 py-2 text-[0.88rem] text-muted">Sin alarmas activas.</li>}
          {al.map((a) => {
            const p = PRIO[a.prio];
            return (
              <li key={a.id} className={`flex items-start gap-2 px-3 py-1.5 ${a.reconocida ? "" : "bg-soft"}`}>
                <span aria-hidden className={`mt-0.5 text-[0.95rem] leading-none ${p.cls}`}>{p.forma}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.88rem] leading-snug text-ink">
                    <span className="font-mono text-[0.8rem]">{a.id}</span> {a.texto}
                    <span className={`ml-1 text-[0.78rem] font-semibold ${p.cls}`}>(prioridad {p.txt})</span>
                  </p>
                  <p className="text-[0.8rem] leading-snug text-muted">{a.queHacer}</p>
                </div>
                {a.reconocida ? (
                  <span className="shrink-0 text-[0.78rem] text-muted">reconocida</span>
                ) : (
                  <button type="button" className="shrink-0 rounded-[7px] border border-line px-2 py-1 text-[0.8rem] font-medium text-ink hover:bg-soft" onClick={() => hacer({ tipo: "reconocer", alarma: a.id })}>
                    Reconocer
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
