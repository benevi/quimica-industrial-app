"use client";

// Revisión de calidad al cerrar la hoja (o al terminar una práctica corta): veredicto, nota por áreas, lo que se hizo
// bien, hallazgos (críticos, mayores y menores) con su lección, qué repasar, tiempos frente al lote de referencia y el
// balance de materia del lote.

import Link from "next/link";
import { MisionesAviso } from "@/components/certs/MisionesAviso";
import { Bar, Card, PageHeader, btn } from "@/components/ui";
import { getLesson } from "@/content/catalog";
import { misionesLoteVidrio } from "@/sim/misiones";
import { AREAS, cierreBalance, notaLote, producto, teorico, encontrado, entradas, revisar, type Gravedad, type State } from "@/sim/vidrio";
import { num } from "./formato";

const GRAV: Record<Gravedad, { forma: string; titulo: string; cls: string }> = {
  crítica: { forma: "▲", titulo: "Críticos", cls: "text-bad" },
  mayor: { forma: "◆", titulo: "Mayores", cls: "text-[#8a5d00] dark:text-signal" },
  menor: { forma: "●", titulo: "Menores", cls: "text-muted" },
};

/** Diferencia de minutos con la referencia, en texto («+12 min», «−5 min», «igual»). */
function dif(tuyo: number, ref: number) {
  const d = tuyo - ref;
  if (Math.abs(d) <= 2) return "parecido";
  return `${d > 0 ? "+" : "−"}${Math.abs(d)} min`;
}

export function Final({ s, onVolver, onNuevo, onRepetir }: { s: State; onVolver: () => void; onNuevo: () => void; onRepetir?: () => void }) {
  const r = revisar(s);
  const n = notaLote(s, r.hallazgos);
  const practica = s.practica ?? null;
  // Lecciones que repasar: las de los hallazgos, primero las de los más graves
  const orden: Gravedad[] = ["crítica", "mayor", "menor"];
  const repasar = [...new Set(orden.flatMap((g) => r.hallazgos.filter((h) => h.grav === g && h.leccion).map((h) => h.leccion as string)))].slice(0, 4);
  const tiempos = n.tiempos.filter((x) => x.tuyo !== null && x.tuyoDesde);
  const e = entradas(s);
  const f = encontrado(s);
  const cierre = cierreBalance(s);
  const teo = teorico(s);
  const rend = (s.envasado.kg / teo) * 100;
  const crit = r.hallazgos.some((h) => h.grav === "crítica");
  const may = r.hallazgos.some((h) => h.grav === "mayor");
  return (
    <div>
      <PageHeader
        crumbs={[{ href: "/", label: "Hoy" }, { href: "/simulador", label: "Simulador de planta" }, { label: "Revisión del lote" }]}
        icon="doc"
        title={practica ? `Revisión de la práctica del lote ${s.lote}` : `Revisión de calidad del lote ${s.lote}`}
        en="Batch record review"
        lead={
          practica
            ? "Calidad (QA) revisa lo que hiciste en la práctica y lo que guardó el sistema. Cada hallazgo dice por qué importa y qué lección del Aula lo explica."
            : "Calidad (QA) revisa la hoja y lo que guardó el sistema. Cada hallazgo dice por qué importa y qué lección del Aula lo explica."
        }
      />
      <div className="space-y-6">
        <Card className={`border-2 p-5 ${crit ? "border-bad" : may ? "border-signal" : "border-accent"}`}>
          <p className="text-sm text-muted">{s.examen ? "Veredicto del examen (lote hecho sin guía ni pistas)" : "Veredicto"}</p>
          <p className="t-h3 mt-1 text-ink">
            <span aria-hidden className={crit ? "text-bad" : may ? "text-[#8a5d00] dark:text-signal" : "text-accent"}>
              {crit ? "▲ " : may ? "◆ " : "✓ "}
            </span>
            {r.veredicto}
          </p>
          {r.resumen.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink">
              {r.resumen.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-muted">{s.examen ? "Nota del examen" : practica ? "Nota de la práctica" : "Nota del lote"}</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold tabular-nums text-ink">{num(n.total, 1)}</span>
                <span className="text-muted">sobre 10</span>
                <span className={`ml-2 font-semibold ${n.apto ? "text-accent" : "text-bad"}`}>
                  <span aria-hidden>{n.apto ? "✓ " : "▲ "}</span>
                  {n.calificacion}
                </span>
              </p>
            </div>
            <p className="max-w-[420px] text-sm text-muted">
              Cada área parte de 10 y resta 5 por hallazgo crítico, 2 por mayor y 0,5 por menor. Con un hallazgo crítico la nota no pasa de 4; con uno mayor, de 8.
            </p>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {n.areas.map((a) => (
              <li key={a.area}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-ink">{a.titulo}</span>
                  <span className="tabular-nums text-ink">
                    <span className="font-mono">{num(a.nota, 1)}</span>
                    <span className="text-muted"> · {a.hallazgos === 0 ? "sin hallazgos" : a.hallazgos === 1 ? "1 hallazgo" : `${a.hallazgos} hallazgos`}</span>
                  </span>
                </div>
                <Bar pct={a.nota * 10} className="mt-1.5" label={`${a.titulo}: ${num(a.nota, 1)} sobre 10`} color={a.nota >= 5 ? "var(--accent)" : "var(--bad)"} />
              </li>
            ))}
          </ul>
        </Card>

        {n.aciertos.length > 0 && (
          <section aria-labelledby="bien-hecho">
            <h2 id="bien-hecho" className="t-h3 text-ink">
              Lo que hiciste bien
            </h2>
            <ul className="mt-2 space-y-1.5 text-sm text-ink">
              {n.aciertos.map((x) => (
                <li key={x} className="flex gap-2">
                  <span aria-hidden className="text-accent">
                    ✓
                  </span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {(!practica || s.envasado.kg > 0) && (
        <>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            ["Producto envasado", `${num(s.envasado.kg, 1)} kg`],
            ["Rendimiento", `${num(rend, 1)} %`],
            ["Entradas al lote", `${num(e, 0)} kg`],
            ["Cierre del balance", `${cierre >= 0 ? "+" : ""}${num(cierre, 2)} %`],
          ].map(([t, v]) => (
            <Card key={t} className="p-4">
              <p className="text-sm text-muted">{t}</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">{v}</p>
            </Card>
          ))}
        </div>
        <p className="-mt-2 text-sm text-muted">
          Rendimiento teórico: <span className="font-mono">{num(teo, 1)} kg</span> de {producto(s).corto}. Encontrado (lo que queda en los equipos más lo que ha salido):{" "}
          <span className="font-mono">{num(f, 0)} kg</span>.
        </p>
        </>
        )}

        {(["crítica", "mayor", "menor"] as Gravedad[]).map((g) => {
          const hs = r.hallazgos.filter((h) => h.grav === g);
          if (hs.length === 0) return null;
          return (
            <section key={g} aria-label={`Hallazgos ${GRAV[g].titulo.toLowerCase()}`}>
              <h2 className={`t-h3 ${GRAV[g].cls}`}>
                <span aria-hidden>{GRAV[g].forma} </span>
                {GRAV[g].titulo} ({hs.length})
              </h2>
              <ul className="mt-2 space-y-2">
                {hs.map((h, i) => (
                  <li key={i}>
                    <Card className="p-4 text-sm">
                      <p className="text-[0.8rem] text-muted">{AREAS[h.area]}</p>
                      <p className="font-medium text-ink">{h.texto}</p>
                      {h.porque && <p className="mt-1 text-muted">{h.porque}</p>}
                      {h.leccion && (
                        <Link href={`/leccion/${h.leccion}`} className="mt-1 inline-block text-accent underline underline-offset-2">
                          Repasar la lección
                        </Link>
                      )}
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {r.hallazgos.length === 0 && <p className="text-sm text-ink">Sin hallazgos: hoja completa, datos en especificación y lote bien llevado.</p>}

        {repasar.length > 0 && (
          <section aria-labelledby="repasar">
            <h2 id="repasar" className="t-h3 text-ink">
              Qué repasar ahora
            </h2>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {repasar.map((slug) => (
                <li key={slug}>
                  <Link href={`/leccion/${slug}`} className="block rounded-[12px] border border-line bg-surface px-4 py-3 text-sm hover:bg-soft">
                    <span className="font-medium text-accent">{getLesson(slug)?.title ?? slug}</span>
                    {getLesson(slug)?.minutes ? <span className="block text-muted">{getLesson(slug)?.minutes} min</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {tiempos.length > 0 && (
          <section aria-labelledby="tiempos">
            <h2 id="tiempos" className="t-h3 text-ink">
              Tus tiempos frente al lote de referencia
            </h2>
            <p className="mt-1 text-sm text-muted">
              El lote de referencia es el de un operador que hace cada paso a la primera, sin averías. Ir más despacio no es un error si el proceso lo pide; ir
              mucho más deprisa suele serlo.
            </p>
            <div className="mt-2 overflow-x-auto rounded-[12px] border border-line bg-surface">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-muted">
                    <th scope="col" className="px-3 py-2 font-medium">
                      Paso
                    </th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">
                      Tú
                    </th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">
                      Referencia
                    </th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">
                      Diferencia
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tiempos.map((x) => (
                    <tr key={x.paso} className="border-b border-line last:border-0">
                      <td className="px-3 py-1.5 text-ink">
                        <span className="tabular-nums text-muted">{x.n}.</span> {x.titulo}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono tabular-nums">{x.tuyo} min</td>
                      <td className="px-3 py-1.5 text-right font-mono tabular-nums text-muted">{x.referencia !== null ? `${x.referencia} min` : "—"}</td>
                      <td className="px-3 py-1.5 text-right tabular-nums">{x.referencia !== null && x.tuyo !== null ? dif(x.tuyo, x.referencia) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {!practica && <MisionesAviso ids={misionesLoteVidrio(s)} />}

        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.secondary} onClick={onVolver}>
            Volver a la planta
          </button>
          {practica && onRepetir && (
            <button type="button" className={btn.secondary} onClick={onRepetir}>
              Repetir esta práctica
            </button>
          )}
          <button type="button" className={btn.primary} onClick={onNuevo}>
            {practica ? "Elegir otra práctica o un lote" : "Empezar otro lote"}
          </button>
        </div>
      </div>
    </div>
  );
}
