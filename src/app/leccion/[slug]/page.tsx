import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getLesson, lessons, lessonsOfLevel } from "@/content";
import { LessonCrumbs, LessonJump, LessonPager, RememberLesson } from "@/components/course/LessonNav";
import { levelInfo } from "@/content/blocks";
import { Markdown } from "@/components/Markdown";
import { Quiz } from "@/components/Quiz";
import { LessonSidebar } from "@/components/LessonSidebar";
import { stepsFor, type lessonSteps } from "@/components/lessonSteps";
import { LessonMedia } from "@/components/LessonMedia";
import { practicas } from "@/content/practica";
import { GENERADORES } from "@/problemas/generadores";
import { mediaFor } from "@/content/media";
import { retiradas } from "@/content/retiradas";
import { Redirige } from "@/components/sim/Redirige";
import { apartadoAFondo, apartados, partir } from "@/lib/lectura";

export function generateStaticParams() {
  // También las lecciones retiradas el 6/12/2026, para que sus enlaces viejos lleven a la lección que las recoge
  return [...lessons.map((l) => ({ slug: l.slug })), ...Object.keys(retiradas).map((slug) => ({ slug }))];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = getLesson(slug);
  const r = retiradas[slug];
  return { title: l ? `${l.title} · Aula de Química` : r ? `${r.titulo} · Aula de Química` : "Lección" };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) {
    const r = retiradas[slug];
    if (!r) notFound();
    const destino = r.a ? getLesson(r.a) : undefined;
    return destino ? (
      <Redirige
        href={`/leccion/${destino.slug}`}
        texto={`La lección «${r.titulo}» se ha unido a «${destino.title}», que recoge su contenido.`}
        seccion="Temario"
        enlace={`Ir a «${destino.title}»`}
        icon="book"
      />
    ) : (
      <Redirige
        href={`/nivel/${r.nivel}`}
        texto={`La lección «${r.titulo}» se ha retirado del temario: lo que necesitas de ella está en las demás lecciones del nivel ${r.nivel}.`}
        seccion="Temario"
        enlace={`Ir al nivel ${r.nivel}`}
        icon="book"
      />
    );
  }
  const level = levelInfo(lesson.level);
  const siblings = lessonsOfLevel(lesson.level);
  const pos = siblings.findIndex((l) => l.slug === slug) + 1;
  const media = mediaFor(slug);
  // Lecciones de dos partes: lo esencial y «A fondo» en secciones aparte, con su índice de apartados
  const cuerpo = partir(lesson.body);
  const dosPartes = cuerpo.fondo !== null;
  const minEsencial = lesson.esencial?.minutes ?? null;
  const minFondo = dosPartes && minEsencial !== null ? Math.max(5, lesson.minutes - minEsencial) : null;
  const preguntasEsencial = lesson.esencial?.quiz ?? null;
  const indice: Record<string, string[]> = { idea: apartados(cuerpo.esencial), ...(cuerpo.fondo ? { "a-fondo": apartados(cuerpo.fondo) } : {}) };
  const steps = stepsFor(!!media, dosPartes);
  const step = (id: string) => ({ n: steps.findIndex((s) => s.id === id), s: steps.find((s) => s.id === id)! });

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="lectura min-w-0 max-w-3xl space-y-6">
        <Suspense fallback={<div className="h-5" />}>
          <LessonCrumbs slug={slug} />
          <RememberLesson slug={slug} />
        </Suspense>

        <header>
          <p className="text-sm text-muted">
            Nivel {level.number}, lección {pos} de {siblings.length} <span aria-hidden>·</span> {lesson.minutes} min
          </p>
          <h1 className="t-h1 mt-1">{lesson.title}</h1>
          <p lang="en" className="text-muted">
            {lesson.titleEn}
          </p>
        </header>

        <LessonJump steps={steps.map((s) => ({ id: s.id, label: s.id === "test" ? `Test de ${lesson.quiz.length} preguntas` : s.label }))} />

        <section className="rounded-[var(--radius-lg)] border border-line bg-surface px-5 py-5 shadow-[var(--shadow)] sm:px-7">
          <p className="text-sm font-medium text-accent">En 30 segundos</p>
          <p className="mt-1.5 text-[1.12rem] leading-snug tracking-[-0.01em]">{lesson.summary}</p>
          {lesson.terms.length > 0 && (
            <p className="mt-4 flex flex-wrap items-center gap-1.5 text-sm">
              <span className="mr-1 text-muted">Palabras clave:</span>
              {lesson.terms.map((t) => (
                <a
                  key={t.es}
                  href="#vocabulario"
                  className="tag"
                  title={`${t.en}: ${t.def}`}
                >
                  {t.es}
                </a>
              ))}
            </p>
          )}
        </section>

        <Section
          id="idea"
          {...step("idea")}
          title={dosPartes ? "Lo esencial" : "Idea clave"}
          en={dosPartes ? "Essentials" : "Key concept"}
          meta={dosPartes && minEsencial ? `${minEsencial} min` : undefined}
        >
          <Markdown terms={lesson.terms} anclas="idea">
            {cuerpo.esencial}
          </Markdown>
          <p className="mt-5 text-xs text-muted">
            Las palabras con <span className="term" style={{ cursor: "default" }}>subrayado de puntos</span> muestran su definición al pasar el ratón,
            al tocarlas o al llegar a ellas con el tabulador.
          </p>
          {dosPartes && (
            <div className="mt-6 rounded-[var(--radius)] border border-line bg-soft px-4 py-3.5 text-sm">
              <p className="font-medium text-ink">Hasta aquí, lo esencial.</p>
              <p className="mt-1 text-muted">
                Lo que sigue es el mismo tema con calma{minFondo ? `, unos ${minFondo} min` : ""}: cuentas resueltas, casos de planta y el porqué de cada
                cosa.
                {preguntasEsencial ? ` Las ${preguntasEsencial} primeras preguntas del test son de lo esencial: puedes hacerlas ya y volver luego.` : ""}
              </p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                <a href="#a-fondo" className="font-medium text-accent underline underline-offset-2">
                  Seguir con el tema a fondo
                </a>
                <a href="#test" className="text-accent underline underline-offset-2">
                  Ir al test
                </a>
              </p>
            </div>
          )}
        </Section>

        {cuerpo.fondo !== null && (
          <Section id="a-fondo" {...step("a-fondo")} title="A fondo" en="In depth" meta={minFondo ? `unos ${minFondo} min` : undefined}>
            <Markdown terms={lesson.terms} anclas="a-fondo">
              {cuerpo.fondo}
            </Markdown>
          </Section>
        )}

        {media && (
          <Section id="ver" {...step("ver")} title="Imágenes y vídeos" en="See it">
            <LessonMedia media={media} />
          </Section>
        )}

        <Section id="planta" {...step("planta")} title="Ejemplo de planta" en="Plant example">
          <Markdown>{apartadoAFondo(lesson.plant)}</Markdown>
        </Section>

        <Section id="hoja" {...step("hoja")} title="¿Qué verías en la hoja de producción?" en="In the batch record" sheet>
          <Markdown>{apartadoAFondo(lesson.batchRecord)}</Markdown>
        </Section>

        <Section id="vocabulario" {...step("vocabulario")} title="Vocabulario" en="Vocabulary">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {lesson.terms.map((t) => (
              <div key={t.es} className="rounded-[var(--radius)] bg-soft px-4 py-3">
                <dt>
                  <span className="block font-medium leading-snug">{t.es}</span>
                  <span lang="en" className="mt-0.5 block text-sm leading-snug text-accent">
                    {t.en}
                  </span>
                </dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-muted">{t.def}</dd>
              </div>
            ))}
          </dl>
        </Section>

        {practicas[lesson.slug] && (
          <section aria-labelledby="practica-h" className="rounded-[var(--radius-lg)] border border-line bg-surface px-5 py-6 shadow-[var(--shadow)] sm:px-7">
            <h2 id="practica-h" className="mb-3 flex flex-wrap items-baseline gap-x-2.5">
              <span className="t-h2">Practícalo en el simulador</span>
              <span lang="en" className="text-sm text-muted">
                Hands-on practice
              </span>
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {practicas[lesson.slug].map((p) => (
                <li key={p.href + p.label + p.detalle}>
                  <Link href={p.href} className="card-link block h-full rounded-[var(--radius)] border border-line bg-surface p-4">
                    <span className="font-medium text-accent">{p.label}</span>
                    <span className="mt-1 block text-sm text-muted">{p.detalle}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {GENERADORES.some((g) => g.leccion === lesson.slug) && (
          <section aria-labelledby="problemas-h" className="rounded-[var(--radius-lg)] border border-line bg-surface px-5 py-6 shadow-[var(--shadow)] sm:px-7">
            <h2 id="problemas-h" className="mb-3 flex flex-wrap items-baseline gap-x-2.5">
              <span className="t-h2">Problemas para practicar</span>
              <span lang="en" className="text-sm text-muted">
                Practice problems
              </span>
            </h2>
            <p className="mb-3 text-sm text-muted">Con números nuevos cada vez y la solución paso a paso.</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {GENERADORES.filter((g) => g.leccion === lesson.slug).map((g) => (
                <li key={g.id}>
                  <Link href={`/problemas?tema=${g.id}`} className="card-link block h-full rounded-[var(--radius)] border border-line bg-surface p-4">
                    <span className="font-medium text-accent">{g.titulo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div id="test">
          <Suspense fallback={null}>
            <Quiz slug={lesson.slug} questions={lesson.quiz} practice={practicas[lesson.slug]} />
          </Suspense>
        </div>

        <Suspense fallback={null}>
          <LessonPager slug={slug} />
        </Suspense>
      </article>

      <aside className="hidden xl:block">
        <LessonSidebar
          slug={slug}
          level={lesson.level}
          levelTitle={level.title}
          siblings={siblings.map((s) => ({ slug: s.slug, title: s.title }))}
          hasMedia={!!media}
          dosPartes={dosPartes}
          indice={indice}
        />
      </aside>
    </div>
  );
}

function Section({
  id,
  n,
  title,
  en,
  sheet,
  meta,
  children,
}: {
  id: string;
  n: number;
  s?: (typeof lessonSteps)[number];
  title: string;
  en: string;
  sheet?: boolean;
  /** Duración de la sección (lecciones de dos partes). */
  meta?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)]">
      <h2 className={`flex items-start gap-3 px-5 pt-6 sm:px-7 ${sheet ? "border-b border-line pb-5" : ""}`}>
        <span aria-hidden className="bubble -mt-[3px] h-8 w-8 text-[0.85rem] font-semibold tabular-nums">
          {n + 1}
        </span>
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="t-h2">{title}</span>
          <span lang="en" className="text-sm font-normal text-muted">
            {en}
          </span>
          {meta && <span className="text-sm font-normal text-muted">· {meta}</span>}
        </span>
      </h2>
      <div className={`px-5 pb-7 sm:px-7 ${sheet ? "pt-5" : "pt-4"}`}>{children}</div>
    </section>
  );
}
