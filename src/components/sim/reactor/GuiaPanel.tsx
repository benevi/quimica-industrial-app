"use client";

import Link from "next/link";
import type { State } from "@/sim/reactor/model";
import { type Hoja, PASOS } from "@/sim/reactor/hoja";
import { GUIA_PASOS } from "@/sim/reactor/pasos";

/** Mandos del panel: en el texto de la guía, su etiqueta lleva al mando para no tener que buscarlo. */
const MANDOS = /(TIC-204J|TIC-204|PIC-204|FIC-205|M-204S|M-204|P-210|P-207|E-204)(?![A-Za-z0-9])/g;

function ConEnlaces({ texto }: { texto: string }) {
  const partes = texto.split(MANDOS);
  return (
    <>
      {partes.map((t, k) =>
        k % 2 === 1 ? (
          <a key={k} href={`#mando-${t}`} className="font-mono text-accent underline">
            {t}
          </a>
        ) : (
          t
        ),
      )}
    </>
  );
}

/**
 * «Qué hacer ahora»: la guía del paso de la hoja que toca, con los mandos concretos, el porqué y las lecturas
 * que hay que vigilar con su valor en vivo. No dice qué avería hay: eso se descubre en el panel.
 */
export function GuiaPanel({ s, hoja, visible, onToggle }: { s: State; hoja: Hoja; visible: boolean; onToggle: () => void }) {
  const idx = PASOS.findIndex((p) => hoja.firmas[p.id] === undefined);
  const terminado = idx === -1;
  const paso = terminado ? null : PASOS[idx];
  const g = paso ? GUIA_PASOS[paso.id] : null;

  return (
    <section aria-labelledby="r204-guia" className="rounded-[var(--radius-lg)] border border-line border-l-4 border-l-accent bg-surface p-4 shadow-[var(--shadow)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="r204-guia" className="t-h3">
          {terminado ? "Hoja completa" : `Qué hacer ahora · ${paso?.title}`}
        </h2>
        <div className="flex items-center gap-3">
          {!terminado && (
            <span className="text-xs text-muted">
              Paso {idx + 1} de {PASOS.length}
            </span>
          )}
          <button type="button" className="text-sm text-accent underline" onClick={onToggle} aria-expanded={visible} aria-controls="r204-guia-cuerpo">
            {visible ? "Ocultar la guía" : "Mostrar la guía"}
          </button>
        </div>
      </div>
      {visible && (
        <div id="r204-guia-cuerpo" className="mt-3">
          {terminado || !g ? (
            <p className="max-w-[68ch] text-sm leading-relaxed">
              Has firmado todos los pasos. Pulsa «Terminar y revisar» arriba: calidad comparará tu hoja con lo que guardó el sistema y te explicará cada hallazgo.
            </p>
          ) : (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div className="space-y-3 text-sm">
                <p className="font-medium">{g.objetivo}</p>
                <ol className="list-decimal space-y-1 pl-5 leading-relaxed">
                  {g.hacer.map((t) => (
                    <li key={t}>
                      <ConEnlaces texto={t} />
                    </li>
                  ))}
                </ol>
                <p className="max-w-[68ch] leading-relaxed text-muted">
                  <span className="font-medium text-ink">Por qué. </span>
                  {g.porque}
                  {g.leccion && (
                    <>
                      {" "}
                      Lo explica{" "}
                      <Link className="underline" href={`/leccion/${g.leccion.slug}`}>
                        «{g.leccion.titulo}»
                      </Link>
                      .
                    </>
                  )}
                </p>
              </div>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium">Qué mirar</p>
                  <ul className="mt-1 space-y-1">
                    {g.mirar(s).map((l) => (
                      <li key={l.tag} className="flex items-start gap-2">
                        <span aria-hidden className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${l.ok === true ? "bg-accent text-[var(--on-accent)]" : l.ok === false ? "border border-line-strong text-muted" : "bg-soft text-muted"}`}>
                          {l.ok === true ? "✓" : l.ok === false ? "·" : "i"}
                        </span>
                        <span>
                          <span className={/\d/.test(l.tag) ? "font-mono" : "font-medium"}>{l.tag}</span> {l.texto}
                          {l.ok !== null && <span className="text-muted"> · {l.ok ? "cumple" : "todavía no"}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                {g.tiempo && (
                  <p className="text-muted">
                    <span className="font-medium text-ink">Tiempo. </span>
                    {g.tiempo}
                  </p>
                )}
                <p className="text-xs text-muted">El tiempo sigue corriendo mientras escribes: para anotar o pensar con calma, pulsa «Pausa».</p>
                {s.faults.length > 0 && <p className="text-xs text-muted">Hay averías en este lote: la guía no te dice cuáles. Si algo no responde como aquí se cuenta, mira alarmas y tendencias, avisa o pide una pista.</p>}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
