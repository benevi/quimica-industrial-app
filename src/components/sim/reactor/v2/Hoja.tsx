"use client";

import Link from "next/link";
import { useState } from "react";
import { INSTRUMENTOS, LAZOS, MOTORES, RECIPIENTES, TOTALIZADORES, VALVULAS } from "@/sim/reactor/v2/planta";
import { avisar, fmt, fmtHora, pedirPista, proximaReparacion } from "@/sim/reactor/v2/model";
import { type Hoja, CAMPOS, PASOS, anotar, fueraDeSpec, revisar } from "@/sim/reactor/v2/hoja";
import { GUIA_PASOS, pasoActual } from "@/sim/reactor/v2/pasos";
import { GUIA_V2 } from "@/sim/reactor/v2/guia";
import { misionesReactorV2 } from "@/sim/reactor/v2/misiones";
import { MisionesAviso } from "@/components/certs/MisionesAviso";
import type { AreaId, PasoId } from "@/sim/reactor/v2/tipos";
import { type Sel, useSim } from "./contexto";
import { selDeTag } from "./Paneles";

/*
 * Hoja de producción, revisión de Calidad y «Qué hacer ahora» del R-204 v2 (6 y 8.4), con la hoja, la revisión, la
 * guía de pasos y la de averías del motor (src/sim/reactor/v2).
 */

const boton =
  "inline-flex min-h-9 items-center justify-center rounded-[9px] border border-line-strong bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:border-accent hover:text-accent disabled:opacity-45";

export { pasoActual };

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
      <MisionesAviso ids={misionesReactorV2(s, hoja)} />
      <p className="text-lg font-semibold text-ink">{r.veredicto}</p>
      <p className="text-sm text-muted">Crítica: pone en riesgo a las personas o la calidad del producto. Mayor: incumple la hoja y Calidad debe evaluarlo. Menor: fallo de documentación.</p>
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
      <Averias />
    </div>
  );
}

function Averias() {
  const { s } = useSim();
  if (s.faults.length === 0) return null;
  const min = (a: number, b: number) => fmt((a - b) / 60, 0);
  return (
    <section className="space-y-2">
      <h3 className="t-h3 text-ink">Averías del lote y cómo se resuelven</h3>
      {s.faults.map((f) => {
        const g = GUIA_V2[f.id];
        return (
          <article key={f.id} className="rounded-[var(--radius)] border border-line p-3 text-sm">
            <h4 className="font-medium text-ink">{g.titulo}</h4>
            {f.desde === null ? (
              <p className="text-muted">No llegó a aparecer en este lote.</p>
            ) : (
              <ul className="mt-1 space-y-0.5 text-ink">
                <li>Empezó a las {fmtHora(f.desde)}.</li>
                <li>{f.aviso !== null ? `Avisaste a las ${fmtHora(f.aviso)}, ${min(f.aviso, f.desde)} min después.` : "No avisaste."}</li>
                <li className={f.respuesta === null ? "text-bad" : undefined}>
                  {f.respuesta !== null ? `Hiciste lo que pedía (${g.clave}) a las ${fmtHora(f.respuesta)}, ${min(f.respuesta, f.desde)} min después.` : `No llegaste a ${g.clave}.`}
                </li>
                <li>{f.pistas > 0 ? `Pediste ${f.pistas} ${f.pistas === 1 ? "pista" : "pistas"}.` : "Sin pistas."}</li>
              </ul>
            )}
            <details className="mt-2" open={f.desde !== null && f.respuesta === null}>
              <summary className="cursor-pointer text-accent">Qué tenías que ver y qué había que hacer</summary>
              <div className="mt-2 space-y-2 text-ink">
                <p className="font-medium">Síntomas</p>
                <ul className="list-disc pl-5 text-muted">{g.sintomas.map((t) => <li key={t}>{t}</li>)}</ul>
                <p className="font-medium">Qué hacer</p>
                <ol className="list-decimal pl-5 text-muted">{g.pasos.map((t) => <li key={t}>{t}</li>)}</ol>
                <p><span className="font-medium">Por qué. </span><span className="text-muted">{g.porque}</span></p>
                <p><span className="font-medium">En planta. </span><span className="text-muted">{g.enPlanta}</span></p>
                <p className="text-muted">
                  Repasa:{" "}
                  {g.lecciones.map((l, k) => (
                    <span key={l.slug}>
                      {k > 0 && " · "}
                      <Link className="underline" href={`/leccion/${l.slug}`}>{l.titulo}</Link>
                    </span>
                  ))}
                </p>
              </div>
            </details>
          </article>
        );
      })}
    </section>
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

/** Aviso al jefe de turno y a mantenimiento, y pistas (solo si el lote tiene averías). */
function AvisoYPistas() {
  const { s, refrescar } = useSim();
  const [texto, setTexto] = useState("");
  const [pista, setPista] = useState<string | null>(null);
  const [hecho, setHecho] = useState<string | null>(null);
  if (s.faults.length === 0) return null;
  const rep = proximaReparacion(s);
  return (
    <div className="mt-3 space-y-2 border-t border-line pt-3">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!texto.trim()) return;
          avisar(s, texto.trim());
          setHecho(`Aviso enviado a las ${fmtHora(s.t)}.`);
          setTexto("");
          refrescar();
        }}
      >
        <label className="min-w-0 flex-1 text-sm text-ink">
          Avisar al jefe de turno y a mantenimiento
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Qué ves y qué has hecho" className="mt-1 block w-full rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1.5 text-ink" />
        </label>
        <button type="submit" className={boton}>
          Avisar
        </button>
        <button
          type="button"
          className={boton}
          onClick={() => {
            const p = pedirPista(s);
            setPista(p ? `Pista ${p.n + 1}: ${GUIA_V2[p.id].pistas[p.n]}` : "Ahora no hay nada raro que necesite pista.");
            refrescar();
          }}
        >
          Pedir pista
        </button>
      </form>
      <p role="status" className="text-sm text-ink">
        {hecho}
        {rep !== null ? ` Mantenimiento llega a las ${fmtHora(rep)}.` : ""}
      </p>
      {pista && <p className="text-sm text-ink">{pista}</p>}
      <p className="text-xs text-muted">Las pistas pedidas constan en la revisión.</p>
    </div>
  );
}

export function GuiaPanel({ hoja, onOcultar }: { hoja: Hoja; onOcultar: () => void }) {
  const { s } = useSim();
  const actual = pasoActual(hoja);
  const p = PASOS.find((x) => x.id === actual)!;
  const g = GUIA_PASOS[actual];
  const mirar = g.mirar(s);
  return (
    <section aria-labelledby="guia-v2" className="next-step rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">Qué hacer ahora</span>
          <h2 id="guia-v2" className="t-h3 mt-1 text-ink">
            {p.title}
          </h2>
          <p className="mt-0.5 max-w-[68ch] text-sm text-ink">
            <ConEnlaces texto={g.objetivo} />
          </p>
        </div>
        <button type="button" className="rounded-[8px] px-2 py-1 text-sm font-medium text-accent hover:bg-accent-soft" onClick={onOcultar}>
          Ocultar la guía
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-ink">
          {g.hacer.map((t) => (
            <li key={t}>
              <ConEnlaces texto={t} />
            </li>
          ))}
        </ol>
        {mirar.length > 0 && (
          <div>
            <p className="text-sm font-medium text-ink">Qué vigilar</p>
            <ul className="mt-1 space-y-0.5 text-sm">
              {mirar.map((m) => (
                <li key={m.tag} className="flex flex-wrap justify-between gap-x-2">
                  <span className="font-mono text-ink">
                    <ConEnlaces texto={m.tag} />
                  </span>
                  <span className={`font-mono tabular-nums ${m.ok === false ? "text-bad" : "text-ink"}`}>
                    {m.texto}
                    {m.ok === true ? " · bien" : m.ok === false ? " · todavía no" : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-accent">Por qué se hace así</summary>
        <p className="mt-1 max-w-[68ch] text-ink">{g.porque}</p>
        {g.tiempo && <p className="mt-1 text-muted">Velocidad: {g.tiempo}</p>}
        {g.leccion && (
          <p className="mt-1">
            Repasa:{" "}
            <Link className="underline" href={`/leccion/${g.leccion.slug}`}>
              {g.leccion.titulo}
            </Link>
          </p>
        )}
      </details>
      <p className="mt-2 text-xs text-muted">Pulsa una etiqueta para abrir su panel. Al terminar, anota los datos y firma el paso en la hoja: la guía pasa al siguiente.</p>
      <AvisoYPistas />
    </section>
  );
}
