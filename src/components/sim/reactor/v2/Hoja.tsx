"use client";

import Link from "next/link";
import { useState } from "react";
import { INSTRUMENTOS, LAZOS, MOTORES, RECIPIENTES, TOTALIZADORES, VALVULAS } from "@/sim/reactor/v2/planta";
import { fmtHora } from "@/sim/reactor/v2/model";
import type { AreaId, PasoId } from "@/sim/reactor/v2/tipos";
import { type Sel, useSim } from "./contexto";
import { selDeTag } from "./Paneles";
import { type Hoja, CAMPOS, PASOS, anotar, fueraDeSpec, revisar } from "./hojaV2";

/*
 * Hoja de producción, revisión de Calidad y «Qué hacer ahora» del R-204 v2 (6 y 8.4). Trabajan con la hoja
 * provisional de `hojaV2.ts` (misma forma que la de la v1) hasta que el motor publique la suya.
 */

const boton =
  "inline-flex min-h-9 items-center justify-center rounded-[9px] border border-line-strong bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent disabled:opacity-45";

export const pasoActual = (hoja: Hoja): PasoId => PASOS.find((p) => hoja.firmas[p.id] === undefined)?.id ?? "cierre";

/* ───────────────────────────── Hoja ───────────────────────────── */

export function HojaPanel({ hoja, setHoja }: { hoja: Hoja; setHoja: (fn: (h: Hoja) => void) => void }) {
  const { s } = useSim();
  const actual = pasoActual(hoja);
  const [abierto, setAbierto] = useState<PasoId>(actual);
  const [borrador, setBorrador] = useState<Record<string, string>>({});
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted">Lote ficticio AX22-26-031 · R-204 · destino de la suspensión: {s.destinoHoja}. Cada dato guarda la hora a la que lo anotas (ALCOA+: contemporáneo).</p>
      <ol className="space-y-2">
        {PASOS.map((p) => {
          const campos = CAMPOS.filter((c) => c.paso === p.id);
          const firmado = hoja.firmas[p.id];
          const open = abierto === p.id;
          return (
            <li key={p.id} className={`rounded-[var(--radius)] border ${open ? "border-accent" : p.id === actual ? "border-[var(--color-signal)]" : "border-line"}`}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setAbierto(open ? ("" as PasoId) : p.id)}
                className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-medium text-ink"
              >
                <span>{p.title}</span>
                <span className="text-xs font-normal text-muted">{firmado !== undefined ? `firmado a las ${fmtHora(firmado)}` : p.id === actual ? "te toca" : ""}</span>
              </button>
              {open && (
                <div className="space-y-3 border-t border-line px-3 pb-3 pt-3 text-sm">
                  <ul className="list-disc space-y-1 pl-5 text-muted">
                    {p.instr.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  {campos.map((c) => {
                    const e = hoja.entries[c.id];
                    const v = borrador[c.id] ?? e?.value ?? "";
                    const id = `hoja-${c.id}`;
                    const fuera = e && fueraDeSpec(c, e.value);
                    const guardar = () => v.trim() && setHoja((hj) => anotar(hj, s, c.id, v.trim()));
                    return (
                      <div key={c.id} className="space-y-1">
                        <label htmlFor={id} className="block text-ink">
                          {c.label}
                          {c.spec && <span className="text-muted"> · especificación {c.spec}</span>}
                          {c.donde && <span className="block text-xs text-muted">Dónde se lee: {c.donde}</span>}
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {c.kind === "select" ? (
                            <select id={id} value={v} disabled={firmado !== undefined} onChange={(ev) => setBorrador((b) => ({ ...b, [c.id]: ev.target.value }))} className="rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1.5 text-ink">
                              <option value="">Elige…</option>
                              {c.options?.map((o) => (
                                <option key={o}>{o}</option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={id}
                              value={v}
                              disabled={firmado !== undefined}
                              inputMode={c.kind === "number" ? "decimal" : undefined}
                              placeholder={c.kind === "time" ? "hh:mm" : undefined}
                              onChange={(ev) => setBorrador((b) => ({ ...b, [c.id]: ev.target.value }))}
                              className={`${c.kind === "text" ? "w-full" : "w-32"} rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1.5 font-mono text-ink`}
                            />
                          )}
                          {c.unit && <span className="text-muted">{c.unit}</span>}
                          {firmado === undefined && (
                            <button type="button" className={boton} onClick={guardar}>
                              Anotar
                            </button>
                          )}
                        </div>
                        {e && (
                          <p className={`text-xs ${fuera ? "text-bad" : "text-muted"}`}>
                            Anotado «{e.value}» a las {fmtHora(e.t)}
                            {fuera ? " · fuera de especificación: explícalo en incidencias" : ""}
                          </p>
                        )}
                      </div>
                    );
                  })}
                  {firmado === undefined ? (
                    <button
                      type="button"
                      className={boton}
                      onClick={() => {
                        setHoja((hj) => {
                          hj.firmas[p.id] = s.t;
                        });
                        const sig = PASOS[PASOS.findIndex((x) => x.id === p.id) + 1];
                        if (sig) setAbierto(sig.id);
                      }}
                    >
                      Firmar el paso
                    </button>
                  ) : (
                    <p className="text-xs text-muted">Firmado: ya no se puede cambiar.</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ───────────────────────────── Revisión ───────────────────────────── */

const GRAV = { crítica: "border-bad bg-bad-soft text-bad", mayor: "border-[var(--color-signal)] bg-signal-soft text-ink", menor: "border-line-strong bg-soft text-ink" } as const;

export function Revision({ hoja }: { hoja: Hoja }) {
  const { s } = useSim();
  const r = revisar(s, hoja);
  return (
    <div className="space-y-3">
      <p className="text-lg font-semibold text-ink">{r.veredicto}</p>
      <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink">
        {r.resumen.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      {r.hallazgos.length === 0 ? (
        <p className="text-sm text-muted">Sin hallazgos.</p>
      ) : (
        <ul className="space-y-1.5">
          {r.hallazgos.map((x, i) => (
            <li key={i} className={`rounded-[var(--radius)] border px-3 py-2 text-sm ${GRAV[x.grav]}`}>
              <span className="font-medium">Gravedad {x.grav}. </span>
              {x.texto}
              {x.porque && <span className="block text-ink">Por qué importa: {x.porque}</span>}
              {x.leccion && (
                <span className="block text-ink">
                  Repasa:{" "}
                  <Link className="underline" href={`/leccion/${x.leccion.slug}`}>
                    {x.leccion.titulo}
                  </Link>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted">Revisión provisional de la pantalla: la completa de Calidad (apartado 6.3) la publicará el motor.</p>
    </div>
  );
}

/* ───────────────────────────── Qué hacer ahora ───────────────────────────── */

const MIRILLA_AREA: Record<string, AreaId> = { "SG-204": "reactor", "SG-204F": "fondo", "SG-206": "fondo", "SG-204S": "cabeza" };

function areaDe(sel: Sel): AreaId {
  switch (sel.k) {
    case "valvula":
      return VALVULAS[sel.id].area;
    case "motor":
      return MOTORES[sel.id].area;
    case "recipiente":
      return RECIPIENTES[sel.id].area;
    case "lazo":
      return sel.id === "FIC-205" ? "ht" : "reactor";
    case "totalizador":
      return "ht";
    case "mirilla":
      return MIRILLA_AREA[sel.id] ?? "general";
    case "lectura":
      return INSTRUMENTOS[sel.tag]?.area ?? "general";
    default:
      return "reactor";
  }
}

const ETIQUETAS = [
  ...Object.keys(VALVULAS),
  ...Object.keys(MOTORES),
  ...Object.keys(LAZOS),
  ...Object.keys(RECIPIENTES),
  ...Object.keys(TOTALIZADORES),
  ...Object.keys(INSTRUMENTOS).filter((t) => !t.includes(".")),
].sort((a, b) => b.length - a.length);
const RE = new RegExp(`(${ETIQUETAS.map((e) => e.replace(/[-.]/g, "\\$&")).join("|")})(?![\\w-])`, "g");

/** Texto con las etiquetas convertidas en botones que abren su panel en el área que toca. */
function ConEnlaces({ texto }: { texto: string }) {
  const { elegir, irArea } = useSim();
  const partes = texto.split(RE);
  return (
    <>
      {partes.map((p, i) => {
        const sel = i % 2 === 1 ? selDeTag(p) : null;
        if (!sel) return <span key={i}>{p}</span>;
        return (
          <button
            key={i}
            type="button"
            className="rounded-[6px] px-0.5 font-mono text-accent underline decoration-dotted underline-offset-2 hover:bg-accent-soft"
            onClick={() => {
              irArea(areaDe(sel));
              elegir(sel);
            }}
          >
            {p}
          </button>
        );
      })}
    </>
  );
}

export function GuiaPanel({ hoja, onOcultar }: { hoja: Hoja; onOcultar: () => void }) {
  const actual = pasoActual(hoja);
  const p = PASOS.find((x) => x.id === actual)!;
  return (
    <section aria-labelledby="guia-v2" className="next-step rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">Qué hacer ahora</span>
          <h2 id="guia-v2" className="t-h3 mt-1 text-ink">
            {p.title}
          </h2>
        </div>
        <button type="button" className="rounded-[8px] px-2 py-1 text-sm font-medium text-accent hover:bg-accent-soft" onClick={onOcultar}>
          Ocultar la guía
        </button>
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-ink">
        {p.instr.map((t) => (
          <li key={t}>
            <ConEnlaces texto={t} />
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-muted">Pulsa una etiqueta para abrir su panel. Cuando termines, anota los datos y firma el paso en la hoja: la guía pasa al siguiente.</p>
    </section>
  );
}
