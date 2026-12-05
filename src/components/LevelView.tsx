"use client";

import Link from "next/link";
import { levels, lessonsOfLevel } from "@/content/catalog";
import { blockOfLevel, levelInfo, minutesOfLevel } from "@/content/blocks";
import { Icon, levelIcon } from "@/components/icons";
import { Bar, Card, PageHeader, SectionTitle, Status, btn } from "@/components/ui";
import { useProgress } from "@/lib/progress";

/** Dónde practicar lo aprendido en cada nivel */
const practice: Record<number, { href: string; label: string; text: string }[]> = {
  0: [{ href: "/calculadoras", label: "Calculadoras", text: "Practica conversiones de unidades y densidad." }],
  1: [{ href: "/calculadoras", label: "Calculadoras", text: "Moles, masa molar y concentraciones." }],
  2: [{ href: "/calculadoras", label: "Calculadoras", text: "Cargas en equivalentes y rendimiento." }],
  11: [{ href: "/simulador", label: "Simulador de planta", text: "Mira cómo se conectan equipos, tuberías y servicios en el sinóptico del reactor." }],
  12: [{ href: "/simulador", label: "Simulador de planta", text: "Fabrica un lote: reactor, lavados, destilación, cristalización y filtro-secador." }],
  13: [{ href: "/simulador", label: "Simulador de planta", text: "Lee temperaturas, presiones y alarmas en el panel." }],
  16: [{ href: "/simulador", label: "Simulador de planta", text: "Rellena la hoja de producción y pasa la revisión de QA." }],
  17: [{ href: "/sap", label: "Simulador ERP", text: "Estados de calidad, entradas y salidas de almacén." }],
  19: [{ href: "/sap", label: "Simulador ERP (tipo SAP)", text: "Lleva un lote de la orden de proceso a la decisión de empleo." }],
  20: [{ href: "/simulador", label: "Simulador de planta", text: "Registra datos ALCOA+ en la hoja y pasa la revisión de QA." }],
};

/** Lección de ampliación «a fondo» (frente a la lección corta del mismo tema) */
const isDeep = (l: { slug: string; title: string }) => l.slug.endsWith("-a-fondo") || / a fondo\b/.test(l.title);

export function LevelView({ level }: { level: number }) {
  const { progress, loaded } = useProgress();
  const lv = levelInfo(level);
  const b = blockOfLevel(level);
  const ls = lessonsOfLevel(level);
  const done = ls.filter((l) => progress[l.slug]?.done).length;
  const pct = loaded && ls.length ? Math.round((done / ls.length) * 100) : 0;
  const next = ls.find((l) => !progress[l.slug]?.done) ?? ls[0];
  const i = levels.findIndex((x) => x.number === level);
  const prev = levels[i - 1];
  const nextLv = levels[i + 1];
  const hasDeep = ls.some(isDeep) && ls.some((l) => !isDeep(l));

  return (
    <div>
      <PageHeader
        crumbs={[
          { href: "/temario", label: "Temario completo" },
          { href: "/temario", label: `Bloque ${b.n}. ${b.title}` },
          { label: `Nivel ${level}` },
        ]}
        title={
          <>
            <span className="text-muted">Nivel {level}.</span> {lv.title}
          </>
        }
        en={lv.titleEn}
        icon={levelIcon[level]}
        lead={
          <>
            {lv.description} {ls.length} lecciones, unos {Math.round(minutesOfLevel(level) / 5) * 5} minutos en total.
            {hasDeep && (
              <>
                {" "}
                Cada tema tiene una lección corta y su versión «a fondo»; si un tema se te atraganta, haz primero las cortas
                del nivel y vuelve después a las «a fondo».
              </>
            )}
          </>
        }
        actions={
          next && (
            <Link href={`/leccion/${next.slug}`} className={btn.primary}>
              {done === 0 ? "Empezar el nivel" : done === ls.length ? "Repasar" : "Continuar"}
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          )
        }
      >
        <div className="flex max-w-md items-center gap-3 pt-1">
          <Bar pct={pct} className="flex-1" label={`Nivel ${level}: ${pct} %`} />
          <span className="text-sm tabular-nums text-muted">
            {done} de {ls.length} hechas
          </span>
        </div>
      </PageHeader>

      <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
        <section aria-labelledby="lecciones">
          <SectionTitle id="lecciones">Lecciones</SectionTitle>
          <ol className="divide-y divide-line overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)]">
            {ls.map((l, k) => {
              const p = progress[l.slug];
              const isNext = l.slug === next?.slug && !p?.done;
              return (
                <li key={l.slug} className="relative">
                  {isNext && <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
                  <Link
                    href={`/leccion/${l.slug}`}
                    aria-current={isNext ? "step" : undefined}
                    className="group flex gap-3.5 px-4 py-4 hover:bg-soft/60 sm:gap-4 sm:px-5"
                  >
                    <span
                      aria-hidden
                      className={`bubble h-8 w-8 text-sm font-semibold tabular-nums ${
                        p?.done ? "bubble-done" : isNext ? "bubble-current" : "text-muted"
                      }`}
                    >
                      {p?.done ? <Icon name="tick" className="h-5 w-5" /> : k + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="t-card block text-ink group-hover:text-accent">
                        <span className="sr-only">{p?.done ? "Hecha: " : `Lección ${k + 1}: `}</span>
                        {l.title}
                        {isDeep(l) && <span className="tag ml-2 align-[1px] font-sans text-[0.75rem] font-medium tracking-normal text-muted group-hover:text-muted">a fondo</span>}
                      </span>
                      <span lang="en" className="block font-sans text-sm text-muted">
                        {l.titleEn}
                      </span>
                      <span className="mt-1 block max-w-[68ch] text-sm text-muted">{l.summary}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-2 text-xs tabular-nums text-muted sm:hidden">
                        {l.minutes} min
                        {p?.done && <span>· nota {p.score}/{p.total}</span>}
                        {isNext && <Status kind="doing">Te toca</Status>}
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-right text-sm tabular-nums text-muted sm:block">
                      {l.minutes} min
                      {p?.done && <span className="block text-xs">nota {p.score}/{p.total}</span>}
                      {isNext && (
                        <span className="mt-1 block">
                          <Status kind="doing">Te toca</Status>
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="space-y-4 text-sm">
          {practice[level] && (
            <Card className="p-4">
              <p className="t-card">Ponlo en práctica</p>
              <ul className="mt-2 space-y-2">
                {practice[level].map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="font-medium text-accent hover:underline">
                      {p.label}
                    </Link>
                    <span className="block text-muted">{p.text}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <nav aria-label="Otros niveles" className="space-y-2">
            {prev && (
              <Link href={`/nivel/${prev.number}`} className="flex items-center gap-2 rounded-[var(--radius)] px-2 py-1.5 text-muted hover:bg-soft hover:text-ink">
                <Icon name="back" className="h-4 w-4 shrink-0" />
                <span>
                  Nivel {prev.number}. {prev.title}
                </span>
              </Link>
            )}
            {nextLv && (
              <Link href={`/nivel/${nextLv.number}`} className="flex items-center gap-2 rounded-[var(--radius)] px-2 py-1.5 text-muted hover:bg-soft hover:text-ink">
                <Icon name="arrow" className="h-4 w-4 shrink-0" />
                <span>
                  Nivel {nextLv.number}. {nextLv.title}
                </span>
              </Link>
            )}
          </nav>
        </aside>
      </div>
    </div>
  );
}
