"use client";

// Revisión de calidad al cerrar la hoja: veredicto, hallazgos (críticos, mayores y menores) con su lección y el balance
// de materia del lote.

import Link from "next/link";
import { MisionesAviso } from "@/components/certs/MisionesAviso";
import { Card, PageHeader, btn } from "@/components/ui";
import { misionesLoteVidrio } from "@/sim/misiones";
import { cierreBalance, producto, teorico, encontrado, entradas, revisar, type Gravedad, type State } from "@/sim/vidrio";
import { num } from "./formato";

const GRAV: Record<Gravedad, { forma: string; titulo: string; cls: string }> = {
  crítica: { forma: "▲", titulo: "Críticos", cls: "text-bad" },
  mayor: { forma: "◆", titulo: "Mayores", cls: "text-[#8a5d00] dark:text-signal" },
  menor: { forma: "●", titulo: "Menores", cls: "text-muted" },
};

export function Final({ s, onVolver, onNuevo }: { s: State; onVolver: () => void; onNuevo: () => void }) {
  const r = revisar(s);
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
        title={`Revisión de calidad del lote ${s.lote}`}
        en="Batch record review"
        lead="Calidad (QA) revisa la hoja y lo que guardó el sistema. Cada hallazgo dice por qué importa y qué lección del Aula lo explica."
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

        <MisionesAviso ids={misionesLoteVidrio(s)} />

        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.secondary} onClick={onVolver}>
            Volver a la planta
          </button>
          <button type="button" className={btn.primary} onClick={onNuevo}>
            Empezar otro lote
          </button>
        </div>
      </div>
    </div>
  );
}
