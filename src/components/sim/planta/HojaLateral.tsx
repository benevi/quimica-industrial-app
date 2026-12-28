"use client";

// Hoja de producción (batch record) siempre visible en la columna derecha: paso en curso con qué hacer y por qué, las
// casillas que hay que anotar (con la comprobación del motor), firma y verificación, los pasos siguientes plegados y
// los firmados.

import Link from "next/link";
import { useEffect, useState } from "react";
import { VERIFICACION, camposDe, discrepancia, pasosDe, fueraDeSpec, infoPaso, type Accion, type Campo, type PasoId, type Resultado, type State } from "@/sim/vidrio";
import { infoPractica, practicaTerminada } from "@/sim/vidrio/practicas";
import { Icon } from "@/components/icons";
import { hora } from "./formato";
import type { ItemGuia } from "./guia";

type Hacer = (a: Accion) => Resultado;

function CampoHoja({ c, s, hacer, guiado }: { c: Campo; s: State; hacer: Hacer; guiado: boolean }) {
  const e = s.hoja.entradas[c.id];
  const [v, setV] = useState(e?.valor ?? "");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setV(s.hoja.entradas[c.id]?.valor ?? ""), [c.id, s]);
  const anotar = (valor: string) => {
    if (!valor.trim()) return;
    const r = hacer({ tipo: "anotar", campo: c.id, valor: valor.trim() });
    setError(r.ok ? null : (r.mensaje ?? "No se pudo anotar."));
  };
  const fuera = e && fueraDeSpec(c, e.valor);
  // En la guía, aviso si lo anotado no cuadra con la planta (sin decir el valor)
  const d = guiado && e ? discrepancia(s, c.id) : null;
  const idIn = `campo-${c.id}`;
  return (
    <div className={`rounded-[10px] border px-3 py-2.5 ${e ? "border-line bg-surface" : "border-line-strong/60 bg-surface"}`}>
      <label htmlFor={c.tipo === "opcion" ? undefined : idIn} className="block text-[0.92rem] font-medium leading-snug text-ink">
        {c.label}
        {c.unidad && <span className="font-normal text-muted"> ({c.unidad})</span>}
        {c.opcional && <span className="font-normal text-muted"> · opcional</span>}
      </label>
      {(c.spec || c.donde) && (
        <p className="mt-0.5 text-[0.82rem] text-muted">
          {c.spec && <>Especificación: <span className="font-mono">{c.spec}</span></>}
          {c.spec && c.donde && " · "}
          {c.donde && <>Se lee en {/^[A-Z]{1,4}-/.test(c.donde) ? <span className="font-mono">{c.donde}</span> : c.donde.charAt(0).toLowerCase() + c.donde.slice(1)}</>}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {c.tipo === "opcion" ? (
          <div role="radiogroup" aria-label={c.label} className="flex flex-wrap gap-1.5">
            {(c.opciones ?? []).map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={e?.valor === o}
                onClick={() => anotar(o)}
                className={`rounded-[8px] border px-2.5 py-1.5 text-sm font-medium ${e?.valor === o ? "border-accent bg-accent text-[var(--on-accent)]" : "border-line bg-surface text-ink hover:bg-soft"}`}
              >
                {o}
              </button>
            ))}
          </div>
        ) : c.tipo === "texto" ? (
          <textarea id={idIn} value={v} onChange={(x) => setV(x.target.value)} rows={3} className="w-full rounded-[8px] border border-line-strong bg-surface px-2 py-1.5 text-sm" />
        ) : (
          <input
            id={idIn}
            value={v}
            onChange={(x) => setV(x.target.value)}
            onKeyDown={(x) => {
              if (x.key === "Enter") anotar(v);
            }}
            inputMode={c.tipo === "numero" ? "decimal" : "text"}
            placeholder={c.tipo === "hora" ? "hh:mm" : ""}
            className="w-28 rounded-[8px] border border-line-strong bg-surface px-2 py-1.5 font-mono text-sm tabular-nums"
          />
        )}
        {guiado && c.tipo === "hora" && (
          <button type="button" className="rounded-[8px] border border-line bg-surface px-2.5 py-1.5 text-sm hover:bg-soft" onClick={() => setV(hora(s.t))}>
            Hora actual
          </button>
        )}
        {c.tipo !== "opcion" && (
          <button type="button" className="rounded-[8px] bg-ink px-2.5 py-1.5 text-sm font-medium text-surface hover:opacity-90" onClick={() => anotar(v)}>
            Anotar
          </button>
        )}
      </div>
      {e && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[0.82rem] text-muted">
          <Icon name="check" className="h-3.5 w-3.5 text-accent" />
          Anotado «<span className="font-mono text-ink">{e.valor}</span>» a las {hora(e.t)}
          {fuera && (
            <span className="ml-1 inline-flex items-center gap-1 font-medium text-bad">
              <span aria-hidden>▲</span> fuera de especificación
            </span>
          )}
        </p>
      )}
      {guiado && d && (
        <p role="status" className="mt-1 flex items-start gap-1.5 text-[0.82rem] font-medium text-bad">
          <span aria-hidden>▲</span>
          {d === "antes"
            ? "Esto todavía no ha pasado: anótalo cuando ocurra, no antes."
            : `No cuadra con lo que marcaba la planta al anotarlo${c.donde ? ` (míralo en ${c.donde})` : ""}. Vuelve a leerlo y anótalo otra vez antes de firmar.`}
        </p>
      )}
      {error && <p role="alert" className="mt-1 text-[0.82rem] text-bad">{error}</p>}
    </div>
  );
}

function PorQue({ texto, leccion }: { texto: string; leccion?: string }) {
  return (
    <>
      <p className="mt-0.5 text-[0.92rem] leading-snug text-ink">{texto}</p>
      {leccion && (
        <Link href={`/leccion/${leccion}`} target="_blank" rel="noopener" className="mt-1 inline-block text-[0.85rem] font-medium text-accent underline underline-offset-2">
          Lección del Aula (se abre aparte)
        </Link>
      )}
    </>
  );
}

export function HojaLateral({
  s,
  hacer,
  paso,
  items,
  idx,
  urgente,
  guiado,
  examen = false,
  onMostrar,
  onRevisar,
}: {
  s: State;
  hacer: Hacer;
  paso: PasoId | null;
  items: ItemGuia[];
  idx: number;
  urgente: ItemGuia | null;
  guiado: boolean;
  /** Lote de examen: sin «Por qué» ni enlace a la lección. */
  examen?: boolean;
  onMostrar: (objetivo: string) => void;
  onRevisar: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const pasos = pasosDe(s);
  const total = pasos.length;
  const i = paso ? infoPaso(paso, s) : null;
  const n = i?.n ?? total;
  const firmados = pasos.filter((p) => s.hoja.firmas[p.id] !== undefined);
  const sinVerificar = firmados.filter((p) => VERIFICACION.includes(p.id) && s.hoja.verificaciones[p.id] === undefined);
  const actual = urgente ?? items[idx] ?? null;
  useEffect(() => setError(null), [paso]);
  return (
    <aside aria-label="Hoja de producción" className="flex h-full min-h-0 flex-col border-l border-line bg-bg">
      <div className="border-b border-line bg-surface px-5 py-3">
        <p className="text-sm text-muted">
          Hoja de producción <span lang="en">(batch record)</span> · lote <span className="font-mono text-ink">{s.lote}</span>
        </p>
        <div className="mt-1.5 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-track" aria-hidden>
            <div className="h-full rounded-full bg-accent" style={{ width: `${(firmados.length / total) * 100}%` }} />
          </div>
          <span className="text-sm tabular-nums text-muted">{firmados.length} de {total} firmados</span>
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {sinVerificar.map((p) => (
          <div key={p.id} className="rounded-[10px] border border-line bg-surface px-3 py-2.5">
            <p className="text-[0.92rem] text-ink">
              El paso {p.n} ({p.titulo}) lleva la verificación de un segundo operador.
            </p>
            <button type="button" className="mt-2 rounded-[8px] border border-accent px-2.5 py-1.5 text-sm font-medium text-accent hover:bg-accent-soft" onClick={() => hacer({ tipo: "verificar", paso: p.id })}>
              Verificar el paso {p.n}
            </button>
          </div>
        ))}
        {s.practica && (() => {
          const pr = infoPractica(s.practica.id);
          const fin = infoPaso(s.practica.hasta, s);
          return (
            <div className="rounded-[10px] border border-line bg-surface px-3 py-2.5 text-[0.9rem]">
              <p className="font-medium text-ink">Práctica corta: {pr?.titulo ?? s.practica.id}</p>
              {pr && <p className="mt-0.5 text-muted">Relevo del turno anterior: {pr.relevo}</p>}
              <p className="mt-0.5 text-muted">
                Termina al firmar el paso {fin.n} ({fin.titulo}). La hora de planta empieza parada: mira cómo está la planta y pulsa «Correr el tiempo» arriba cuando estés listo.
              </p>
            </div>
          );
        })()}
        {practicaTerminada(s) ? (
          <section className="space-y-3">
            <h2 className="t-h3 text-ink">Práctica terminada</h2>
            <p className="text-[0.92rem] text-ink">Has firmado el último paso de la práctica. Calidad revisa ahora lo que hiciste y te pone nota.</p>
            <button type="button" className="w-full rounded-[9px] bg-accent px-4 py-2.5 text-[0.95rem] font-medium text-[var(--on-accent)] hover:bg-accent-ink" onClick={onRevisar}>
              Ver la revisión y la nota
            </button>
          </section>
        ) : i && paso ? (
          <section id="hoja-actual" tabIndex={-1} aria-labelledby="paso-actual" className="space-y-3 outline-none">
            <div>
              <p className="text-sm font-medium text-accent">Paso {n} de {total}</p>
              <h2 id="paso-actual" className="t-h3 text-ink">{i.titulo}</h2>
            </div>
            {guiado && actual && (
              <div className={`rounded-[12px] border-2 px-3.5 py-3 ${urgente ? "border-bad bg-bad-soft" : "border-accent bg-accent-soft"}`}>
                <p className={`text-sm font-semibold ${urgente ? "text-bad" : "text-accent"}`}>
                  {urgente ? "Antes de seguir" : actual.espera ? "Ahora: espera mirando" : "Ahora toca"}
                </p>
                <p className="mt-1 text-[0.98rem] leading-snug text-ink">{actual.texto}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {actual.objetivo !== "hoja" && (
                    <button type="button" className="rounded-[8px] bg-accent px-3 py-1.5 text-sm font-medium text-[var(--on-accent)] hover:bg-accent-ink" onClick={() => onMostrar(actual.objetivo)}>
                      {actual.objetivo === "alarmas" ? "Ver las alarmas" : actual.espera ? "Ver dónde mirar" : "Abrir el mando"}
                    </button>
                  )}
                  {!urgente && <span className="text-[0.82rem] text-muted">Punto {idx + 1} de {items.length}</span>}
                </div>
              </div>
            )}
            <div>
              <h3 className="text-[0.95rem] font-semibold text-ink">Qué hacer</h3>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-[0.92rem] leading-snug text-ink marker:text-muted">
                {i.queHacer.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </div>
            {guiado ? (
              <div className="rounded-[10px] border border-line bg-soft px-3 py-2.5">
                <h3 className="text-[0.95rem] font-semibold text-ink">Por qué</h3>
                <PorQue texto={i.porQue} leccion={i.leccion} />
              </div>
            ) : (
              !examen && (
                <details className="rounded-[10px] border border-line bg-soft">
                  <summary className="cursor-pointer px-3 py-2 text-[0.95rem] font-semibold text-ink">Por qué (si lo necesitas)</summary>
                  <div className="border-t border-line px-3 py-2">
                    <PorQue texto={i.porQue} leccion={i.leccion} />
                  </div>
                </details>
              )
            )}
            {guiado && items.length > 1 && (
              <details className="rounded-[10px] border border-line bg-surface">
                <summary className="cursor-pointer px-3 py-2 text-[0.9rem] font-medium text-ink">Lista detallada del paso ({idx} de {items.length - 1} hechos)</summary>
                <ol className="space-y-1 border-t border-line px-3 py-2 text-[0.86rem] leading-snug">
                  {items.map((it, k) => (
                    <li key={k} className={`flex gap-2 ${k < idx ? "text-muted line-through decoration-line-strong" : k === idx ? "font-medium text-ink" : "text-muted"}`}>
                      <span aria-hidden className="w-4 shrink-0">{k < idx ? "✓" : k === idx ? "›" : ""}</span>
                      <span>
                        {k < idx && <span className="sr-only">Hecho: </span>}
                        {k === idx && <span className="sr-only">Ahora: </span>}
                        {it.texto}
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <div className="space-y-2">
              <h3 className="text-[0.95rem] font-semibold text-ink">Datos que anotar</h3>
              <p className="text-[0.84rem] leading-snug text-muted">Anota cada dato cuando lo lees en la planta, no antes ni de memoria: calidad lo compara con lo que pasó.</p>
              {camposDe(paso, s).map((c) => (
                <CampoHoja key={c.id} c={c} s={s} hacer={hacer} guiado={guiado} />
              ))}
            </div>
            <div>
              <button
                type="button"
                className="w-full rounded-[9px] bg-accent px-4 py-2.5 text-[0.95rem] font-medium text-[var(--on-accent)] hover:bg-accent-ink"
                onClick={() => {
                  const r = hacer({ tipo: "firmar", paso });
                  setError(r.ok ? null : (r.mensaje ?? null));
                }}
              >
                Firmar el paso {n}
              </button>
              {error && <p role="alert" className="mt-1.5 text-[0.86rem] text-bad">{error}</p>}
            </div>
          </section>
        ) : (
          <section className="space-y-3">
            <h2 className="t-h3 text-ink">Hoja completa</h2>
            <p className="text-[0.92rem] text-ink">Los {total} pasos están firmados. Calidad revisa ahora la hoja y lo que guardó la planta.</p>
            <button type="button" className="w-full rounded-[9px] bg-accent px-4 py-2.5 text-[0.95rem] font-medium text-[var(--on-accent)] hover:bg-accent-ink" onClick={onRevisar}>
              Ver la revisión de calidad
            </button>
          </section>
        )}
        {paso && n < total && !practicaTerminada(s) && (
          <details className="rounded-[10px] border border-line bg-surface">
            <summary className="cursor-pointer px-3 py-2 text-[0.9rem] font-medium text-ink">Pasos siguientes ({total - n})</summary>
            <ol className="space-y-0.5 border-t border-line px-3 py-2 text-[0.88rem] text-muted">
              {pasos.filter((p) => p.n > n).map((p) => (
                <li key={p.id}>
                  <span className="tabular-nums">{p.n}.</span> {p.titulo}
                </li>
              ))}
            </ol>
          </details>
        )}
        {firmados.length > 0 && (
          <details className="rounded-[10px] border border-line bg-surface">
            <summary className="cursor-pointer px-3 py-2 text-[0.9rem] font-medium text-ink">Pasos firmados ({firmados.length})</summary>
            <ol className="divide-y divide-line border-t border-line">
              {[...firmados].reverse().map((p) => (
                <li key={p.id} className="px-3 py-2 text-[0.86rem]">
                  <p className="flex items-center gap-1.5 text-ink">
                    <Icon name="check" className="h-3.5 w-3.5 text-accent" />
                    <span className="tabular-nums">{p.n}.</span> {p.titulo}
                    <span className="ml-auto text-muted">firmado {hora(s.hoja.firmas[p.id] ?? 0)}</span>
                  </p>
                  <ul className="mt-1 space-y-0.5 pl-5 text-muted">
                    {camposDe(p.id, s).map((c) => (
                      <li key={c.id}>
                        {c.label}: <span className="font-mono text-ink">{s.hoja.entradas[c.id]?.valor ?? "—"}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </aside>
  );
}
