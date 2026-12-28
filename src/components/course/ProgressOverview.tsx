"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getLesson, lessons } from "@/content/catalog";
import { blocks, lessonsOfBlock } from "@/content/blocks";
import { operatorSlugs } from "@/content/operador";
import { Icon } from "@/components/icons";
import { Bar, Card, PageHeader, SectionTitle, btn } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { collectBackup, summarize } from "@/lib/backup";
import { cloudConfigured } from "@/lib/cloud";
import { useLastLesson } from "./lastLesson";

const fecha = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long" });
  } catch {
    return "";
  }
};

/** Mi progreso: qué has hecho, qué te conviene repasar y cómo no perderlo. La copia y la nube están en /progreso/copia. */
export function ProgressOverview() {
  const { progress, loaded } = useProgress();
  const last = useLastLesson();
  const [extra, setExtra] = useState<ReturnType<typeof summarize> | null>(null);
  useEffect(() => {
    try {
      setExtra(summarize(collectBackup().data));
    } catch {
      setExtra(null);
    }
  }, []);

  const done = lessons.filter((l) => progress[l.slug]?.done);
  const opDone = operatorSlugs.filter((s) => progress[s]?.done).length;
  const scored = done.map((l) => progress[l.slug]).filter((p) => p.total > 0);
  const avg = scored.length ? Math.round((100 * scored.reduce((a, p) => a + p.score / p.total, 0)) / scored.length) : 0;
  const weak = done
    .filter((l) => progress[l.slug].total > 0 && progress[l.slug].score / progress[l.slug].total < 0.6)
    .sort((a, b) => progress[a.slug].score / progress[a.slug].total - progress[b.slug].score / progress[b.slug].total)
    .slice(0, 5);
  const recent = [...done].sort((a, b) => progress[b.slug].date.localeCompare(progress[a.slug].date)).slice(0, 5);
  const first = getLesson(operatorSlugs[0]);
  // Lo mismo que propone la portada: la lección que dejaste a medias o, si no, la siguiente pendiente
  const resume = last && !progress[last.slug]?.done ? getLesson(last.slug) : undefined;
  const opPending = operatorSlugs.find((s) => !progress[s]?.done);
  const nextLesson = resume ?? (opPending ? getLesson(opPending) : lessons.find((l) => !progress[l.slug]?.done));
  const nextOp = resume ? last!.operator : !!opPending;

  const header = (
    <PageHeader
      crumbs={[{ href: "/", label: "Hoy" }, { label: "Mi progreso" }]}
      title="Mi progreso"
      en="My progress"
      icon="chart"
      lead="Lo que llevas hecho en el aula y lo que te conviene repasar. Se guarda en este navegador, sin cuenta."
    />
  );

  const save = (
    <section aria-labelledby="guardar-h">
      <SectionTitle id="guardar-h" en="Backup">
        No lo pierdas
      </SectionTitle>
      <Card className="flex flex-wrap items-center gap-4 px-5 py-4">
        <Icon name="cloud" className="h-5 w-5 shrink-0 text-muted" />
        <p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-muted">
          {cloudConfigured
            ? "Guárdalo en la nube con tu email o descarga una copia en un archivo para pasarlo a otro ordenador."
            : "Tu progreso vive solo en este navegador. Si borras los datos de navegación o cambias de ordenador, se pierde: descarga una copia de vez en cuando y cárgala donde quieras."}
        </p>
        <Link href="/progreso/copia" className={btn.secondary}>
          {cloudConfigured ? "Guardar mi progreso" : "Guardar una copia"}
        </Link>
      </Card>
    </section>
  );

  if (!loaded) return header;

  if (done.length === 0) {
    return (
      <div className="space-y-10">
        {header}
        <Card className="px-6 py-7">
          <h2 className="t-h3">Aún no has terminado ninguna lección</h2>
          <p className="mt-2 max-w-[60ch] text-muted">
            Una lección cuenta como hecha cuando corriges su test. Empieza por la primera de la ruta del operador: son {first?.minutes} minutos y no hace
            falta saber nada de química.
          </p>
          {first && (
            <Link href={`/leccion/${first.slug}?ruta=operador`} className={`${btn.primary} mt-5`}>
              Empezar la primera lección
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          )}
        </Card>
        {save}
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {header}

      <section aria-labelledby="resumen-h">
        <h2 id="resumen-h" className="sr-only">
          Resumen
        </h2>
        <dl className="grid overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] sm:grid-cols-3 sm:divide-x sm:divide-line max-sm:divide-y max-sm:divide-line">
          <Stat label="Lecciones hechas" value={`${done.length}`} of={`de ${lessons.length}`} />
          <Stat label="Ruta del operador" value={`${opDone}`} of={`de ${operatorSlugs.length}`} />
          <Stat label="Acierto medio en los tests" value={`${avg} %`} />
        </dl>
        {nextLesson && (
          <p className="mt-3 text-sm text-muted">
            {resume ? "Continúa con" : "Te toca"}:{" "}
            <Link href={`/leccion/${nextLesson.slug}${nextOp ? "?ruta=operador" : ""}`} className="font-medium text-accent underline-offset-2 hover:underline">
              {nextLesson.title}
            </Link>
          </p>
        )}
      </section>

      {weak.length > 0 && (
        <section aria-labelledby="repasar-h">
          <SectionTitle id="repasar-h" en="To review" aside="Tests con menos del 60 % de aciertos">
            Para repasar
          </SectionTitle>
          <Card as="div">
            <ul className="divide-y divide-line">
              {weak.map((l) => (
                <li key={l.slug} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                  <span className="min-w-0 flex-1 font-medium">{l.title}</span>
                  <span className="text-sm tabular-nums text-muted">
                    test {progress[l.slug].score} de {progress[l.slug].total}
                  </span>
                  <Link href={`/leccion/${l.slug}#test`} className={btn.quiet}>
                    Repetir el test<span className="sr-only">: {l.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}

      <section aria-labelledby="bloques-h">
        <SectionTitle id="bloques-h" en="By block">
          Temario por bloques
        </SectionTitle>
        <Card as="div">
          <ul className="divide-y divide-line">
            {blocks.map((b) => {
              const ls = lessonsOfBlock(b);
              const d = ls.filter((l) => progress[l.slug]?.done).length;
              const pct = Math.round((d / ls.length) * 100);
              return (
                <li key={b.id} className="px-5 py-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium">
                      <span className="text-muted">Bloque {b.n}.</span> {b.title}
                    </span>
                    <span className="shrink-0 text-sm tabular-nums text-muted">
                      {d} de {ls.length}
                    </span>
                  </div>
                  <Bar pct={pct} className="mt-2" label={`${b.title}: ${pct} %`} />
                </li>
              );
            })}
          </ul>
        </Card>
      </section>

      <section aria-labelledby="ultimas-h">
        <SectionTitle id="ultimas-h" en="Recent">
          Últimas lecciones
        </SectionTitle>
        <Card as="div">
          <ul className="divide-y divide-line">
            {recent.map((l) => (
              <li key={l.slug}>
                <Link href={`/leccion/${l.slug}`} className="group flex flex-wrap items-center gap-x-4 gap-y-0.5 px-5 py-3 hover:bg-soft/60">
                  <span className="min-w-0 flex-1 font-medium group-hover:text-accent">{l.title}</span>
                  <span className="text-sm tabular-nums text-muted">
                    test {progress[l.slug].score} de {progress[l.slug].total}
                    <span aria-hidden> · </span>
                    <span className="sr-only">, </span>
                    {fecha(progress[l.slug].date)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {extra && (extra.cards > 0 || extra.exams > 0 || extra.simulator || extra.review > 0) && (
        <section aria-labelledby="practica-h">
          <SectionTitle id="practica-h" en="Practice">
            Práctica
          </SectionTitle>
          <dl className="grid gap-x-6 text-sm sm:grid-cols-2">
            {[
              ["Tarjetas de repaso estudiadas", extra.cards, "/tarjetas"],
              ["Simulacros, exámenes y supuestos con nota", extra.exams, "/certificaciones"],
              ["Preguntas en el repaso de fallos", extra.review, "/repaso"],
            ].map(([k, v, href]) => (
              <div key={k as string} className="flex justify-between gap-3 border-b border-line py-2">
                <dt>
                  <Link href={href as string} className="text-ink underline-offset-2 hover:text-accent hover:underline">
                    {k}
                  </Link>
                </dt>
                <dd className="font-medium tabular-nums">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3 border-b border-line py-2">
              <dt>
                <Link href="/simulador" className="text-ink underline-offset-2 hover:text-accent hover:underline">
                  Lote en curso en el simulador de planta
                </Link>
              </dt>
              <dd className="font-medium">{extra.simulator ? "Sí" : "No"}</dd>
            </div>
          </dl>
        </section>
      )}

      {save}
    </div>
  );
}

function Stat({ label, value, of }: { label: string; value: string; of?: string }) {
  return (
    <div className="px-5 py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-[1.6rem] font-semibold tabular-nums tracking-[-0.01em]">
        {value}
        {of && <span className="ml-1.5 text-sm font-normal text-muted">{of}</span>}
      </dd>
    </div>
  );
}
