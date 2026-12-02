"use client";

import Link from "next/link";
import { useState } from "react";
import { erpHandoff, fmtTime, type Sim } from "@/sim/engine";
import { FX_KEY } from "@/sap/engine";
import { reviewBatch } from "@/sim/review";
import { misionesLote } from "@/sim/misiones";
import { MisionesAviso } from "@/components/certs/MisionesAviso";
import { Icon } from "@/components/icons";
import { btn } from "@/components/ui";
import { Badge, Card } from "./ui";

/** Qué significa cada decisión, para quien la ve por primera vez. */
const DECISION_WHY: Record<ReturnType<typeof reviewBatch>["decision"], string> = {
  Liberable: "Calidad puede liberar el lote: el registro está completo y el producto cumple.",
  "Pendiente de desviaciones":
    "El lote no se puede liberar todavía: Calidad tiene que evaluar las desviaciones y los hallazgos. Abrir una desviación cuando algo se sale de lo normal es lo correcto; lo grave es no abrirla.",
  "Rechazado / en investigación": "Hay al menos un hallazgo crítico o un resultado fuera de especificación: el lote queda retenido mientras se investiga.",
};

export function QAReport({ s, onNext }: { s: Sim; onNext?: () => void }) {
  const r = reviewBatch(s);
  // Lecciones que conviene repasar: las de los hallazgos, de los más graves a los menos, sin repetir
  const lessons = [...new Map(r.findings.filter((f) => f.lesson).map((f) => [f.lesson!.slug, f.lesson!])).values()].slice(0, 4);
  const next = s.guided
    ? { title: "Siguiente paso: un lote normal", text: "Ya conoces el recorrido. Repite el lote sin las explicaciones de cada etapa y, cuando te veas seguro, oculta las pistas." }
    : s.scenario === "normal"
      ? { title: "Siguiente paso: un lote con incidencias", text: "Elige una o dos incidencias (o deja que salgan al azar) y practica qué se hace cuando algo se sale de lo normal." }
      : { title: "Siguiente paso: otras incidencias", text: "Prueba incidencias que aún no hayas visto, o repite estas con las pistas ocultas." };
  const tone = r.decision === "Liberable" ? "ok" : r.decision.startsWith("Pendiente") ? "warn" : "bad";
  const areas = ["Seguridad", "Proceso", "Documentación (ALCOA+)", "Calidad del producto"] as const;
  return (
    <div className="space-y-4" id="informe-qa">
      <MisionesAviso ids={misionesLote(s)} />
      <Card title="Decisión de QA">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={tone}>{r.decision}</Badge>
          <span className="text-sm">
            Puntuación de buenas prácticas: <strong>{r.score}/100</strong>
          </span>
        </div>
        <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted">{DECISION_WHY[r.decision]}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {areas.map((a) => {
            const k = r.findings.filter((f) => f.area === a).length;
            return (
              <div key={a} className="rounded-[var(--radius)] border border-line bg-soft px-3 py-2 text-sm">
                <div className="text-xs text-muted">{a}</div>
                <div className={k === 0 ? "text-ok" : "text-bad"}>{k === 0 ? "Sin hallazgos" : `${k} hallazgo${k > 1 ? "s" : ""}`}</div>
              </div>
            );
          })}
        </div>
        <ErpLink s={s} qa={r.decision} />
      </Card>

      {(r.good.length > 0 || lessons.length > 0) && (
        <div className={`grid gap-4 ${r.good.length > 0 && lessons.length > 0 ? "md:grid-cols-2" : ""}`}>
          {r.good.length > 0 && (
            <Card title="Lo que hiciste bien">
              <ul className="space-y-1.5 text-sm">
                {r.good.map((g) => (
                  <li key={g} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                    <span>{g}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {lessons.length > 0 && (
            <Card title="Qué repasar">
              <p className="text-sm text-muted">Las lecciones de tus hallazgos, empezando por los más graves:</p>
              <ul className="mt-2 space-y-1 text-sm">
                {lessons.map((l) => (
                  <li key={l.slug}>
                    <Link href={`/leccion/${l.slug}`} className="inline-flex items-center gap-1.5 text-accent underline underline-offset-2 hover:decoration-2">
                      <Icon name="book" className="h-4 w-4" />
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {onNext && (
        <section aria-labelledby="qa-next" className="next-step p-5">
          <h3 id="qa-next" className="t-card">
            {next.title}
          </h3>
          <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-muted">{next.text}</p>
          <button type="button" className={`${btn.primary} mt-3`} onClick={onNext}>
            Empezar otro lote
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </section>
      )}

      <Card title="Resultados analíticos del producto (laboratorio de QC)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 pr-3 font-medium">Ensayo</th>
                <th className="py-1 pr-3 font-medium">Especificación</th>
                <th className="py-1 pr-3 font-medium">Resultado</th>
                <th className="py-1 font-medium" />
              </tr>
            </thead>
            <tbody>
              {r.results.map((x) => (
                <tr key={x.test} className="border-t border-line">
                  <td className="py-1.5 pr-3">{x.test}</td>
                  <td className="py-1.5 pr-3 text-muted">{x.spec}</td>
                  <td className="py-1.5 pr-3 font-mono">{x.value}</td>
                  <td className="py-1.5">{x.ok ? <Badge tone="ok">Cumple</Badge> : <Badge tone="bad">OOS</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title={`Hallazgos de la revisión (${r.findings.length})`}>
        {r.findings.length === 0 ? (
          <p className="text-sm text-ok">Registro completo, contemporáneo y conforme. Así se ve un lote bien documentado.</p>
        ) : (
          <ul className="space-y-3">
            {r.findings.map((f, i) => (
              <li key={i} className="border-b border-line pb-3 text-sm last:border-b-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={f.sev === "crítico" ? "bad" : f.sev === "mayor" ? "warn" : "neutral"}>{f.sev}</Badge>
                  <span className="text-xs text-muted">{f.area}</span>
                </div>
                <div className="mt-1 font-medium">{f.title}</div>
                <div className="text-muted">{f.detail}</div>
                {f.lesson && (
                  <Link href={`/leccion/${f.lesson.slug}`} className="text-xs text-accent underline underline-offset-2">
                    Repasar: {f.lesson.title}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title={`Desviaciones del lote (${s.deviations.length})`}>
        {s.deviations.length === 0 ? (
          <p className="text-sm text-muted">Ninguna.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {s.deviations.map((d) => (
              <li key={d.id}>
                <strong>{d.id}</strong> · {fmtTime(d.time)} · {d.what}
                <div className="text-muted">Acción inmediata: {d.action}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

/** Pasa el lote cerrado al simulador de ERP para registrarlo allí (misión 10). */
function ErpLink({ s, qa }: { s: Sim; qa: ReturnType<typeof reviewBatch>["decision"] }) {
  const [sent, setSent] = useState(false);
  if (!s.pack?.done) return null;
  return (
    <div className="mt-4 border-t border-line pt-3 text-sm">
      {sent ? (
        <p>
          Lote enviado al ERP. Abre el <Link className="underline underline-offset-2 hover:decoration-2" href="/sap">simulador de ERP</Link> y haz la misión 10: orden, consumos con los lotes que usaste, notificaciones, entrada del producto, resultados y decisión de empleo.
        </p>
      ) : (
        <>
          <p className="text-muted">En planta, lo que pasa en el lote también se registra en el ERP. Puedes practicarlo con este mismo lote.</p>
          <button
            type="button"
            className="mt-2 rounded-[var(--radius)] border border-line-strong px-3 py-1.5 font-medium hover:border-accent hover:text-accent"
            onClick={() => {
              try {
                localStorage.setItem(FX_KEY, JSON.stringify(erpHandoff(s, qa)));
                setSent(true);
              } catch {
                /* sin almacenamiento no se puede pasar el lote */
              }
            }}
          >
            Pasar el lote al ERP
          </button>
        </>
      )}
    </div>
  );
}
