"use client";

import Image from "next/image";
import Link from "next/link";
import { lessons, levels, getLesson } from "@/content/catalog";
import { blockOfLevel, blocks, levelInfo } from "@/content/blocks";
import { operatorSlugs, operatorStages } from "@/content/operador";
import { Icon, type IconName } from "@/components/icons";
import { Bar, Card, SectionTitle, btn } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import { useLastLesson } from "@/components/course/lastLesson";
import { pub } from "@/lib/ruta";

const practice: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/tarjetas", icon: "cards", title: "Repasa 5 minutos", text: "Tarjetas de vocabulario y seguridad antes del turno." },
  { href: "/problemas", icon: "quiz", title: "Resuelve problemas", text: "Con números nuevos cada vez y la solución paso a paso." },
  { href: "/calculadoras", icon: "calc", title: "Haz las cuentas", text: "Cargas en equivalentes, moles, diluciones y rendimiento." },
];

/** Foto de la tarjeta «tu siguiente paso» según el bloque del temario (archivos de public/media, créditos en media.ts). */
const fotoBloque: Record<string, string> = {
  bases: "tabla-periodica.jpg",
  laboratorio: "densimetro.jpg",
  planta: "planta-reactores.jpg",
  calidad: "planta-bidones-api.jpg",
  sistemas: "sala-control-operadores.jpg",
};

const opMinutes = operatorSlugs.reduce((m, s) => m + (getLesson(s)?.minutes ?? 0), 0);
const opHours = Math.round(opMinutes / 60);

/**
 * Portada. Primera visita: qué es el aula, para quién y tres caminos (ruta del operador, temario, simulador).
 * Con progreso: una sola cosa importante (continuar o tu siguiente lección), cómo vas y el simulador.
 */
export default function Home() {
  const { progress, loaded } = useProgress();
  const last = useLastLesson();
  const isDone = (slug: string) => !!progress[slug]?.done;

  const opDone = operatorSlugs.filter(isDone).length;
  const opNextSlug = operatorSlugs.find((s) => !isDone(s));
  const allDone = lessons.filter((l) => isDone(l.slug)).length;
  const fullNext = lessons.find((l) => !isDone(l.slug));

  // Mientras la ruta del operador no esté terminada, es lo primero
  const onOperator = !!opNextSlug;
  // Si dejaste una lección a medias (abierta y sin test corregido), se retoma esa
  const resume = last && !isDone(last.slug) ? getLesson(last.slug) : undefined;
  const resumeOp = !!resume && last!.operator;
  const next = resume ?? (onOperator ? getLesson(opNextSlug!) : fullNext);
  const nextOp = resume ? resumeOp : onOperator;
  const stageIdx = nextOp && next ? operatorStages.findIndex((s) => s.lessons.includes(next.slug)) : -1;
  const stage = stageIdx >= 0 ? operatorStages[stageIdx] : undefined;
  const fresh = loaded && allDone === 0 && !resume;

  if (!loaded) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (fresh) return <Welcome />;

  return (
    <div className="space-y-10">
      <section aria-labelledby="hoy-h">
        <h1 id="hoy-h" className="t-h1">
          {resume ? "Continúa donde lo dejaste" : "Tu siguiente paso"}
        </h1>
        <p className="mt-2 max-w-[68ch] text-muted">
          {resume
            ? "Abriste esta lección y aún no has corregido su test. Al corregirlo, cuenta como hecha."
            : onOperator
              ? "Sigues la ruta del operador: lo imprescindible para tu turno, en el orden en que lo vas a necesitar."
              : fullNext
                ? "Has terminado la ruta del operador. Ahora sigues el temario completo."
                : "Has completado todo el temario. Repasa con tarjetas o ponte a prueba con un simulacro."}
        </p>

        {next ? (
          <div className="next-step mt-6 grid overflow-hidden sm:grid-cols-[minmax(0,15rem)_1fr]">
            <div aria-hidden className="relative hidden min-h-52 bg-soft sm:block">
              <Image
                src={pub(`/media/${stage ? "planta-reactores.jpg" : (fotoBloque[blockOfLevel(next.level).id] ?? "planta-reactores.jpg")}`)}
                alt=""
                fill
                sizes="240px"
                className="object-cover"
                priority
              />
            </div>
            <div className="grid gap-6 p-6 sm:p-7 md:grid-cols-[1fr_auto] md:items-end">
              <div className="min-w-0">
                <p className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.8rem] font-medium text-accent">
                  {stage ? `Ruta del operador, etapa ${stageIdx + 1} de ${operatorStages.length}` : `Temario, nivel ${next.level}`}
                </p>
                <p className="mt-3 text-sm text-muted">{stage ? stage.title : levelInfo(next.level).title}</p>
                <h2 className="t-h2 mt-1 text-[1.5rem]">{next.title}</h2>
                <p lang="en" className="text-sm text-muted">
                  {next.titleEn}
                </p>
                <p className="mt-3 max-w-[60ch] text-[0.95rem] leading-relaxed text-muted">{next.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-stretch">
                <Link href={`/leccion/${next.slug}${nextOp ? "?ruta=operador" : ""}`} className={btn.primary}>
                  {resume ? "Seguir con la lección" : "Empezar la lección"}
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <span className="text-center text-sm text-muted">{next.minutes} minutos</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/tarjetas" className={btn.primary}>
              Repasar con tarjetas
            </Link>
            <Link href="/certificaciones" className={btn.secondary}>
              Hacer un simulacro
            </Link>
          </div>
        )}
      </section>

      <section aria-labelledby="vas-h">
        <SectionTitle id="vas-h" aside={<Link href="/progreso" className="text-accent underline-offset-2 hover:underline">Ver mi progreso</Link>}>
          Cómo vas
        </SectionTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <ProgressCard
            href="/operador"
            icon="shield"
            title="Ruta del operador"
            done={opDone}
            total={operatorSlugs.length}
            note={onOperator ? `Etapa actual: ${operatorStages.find((s) => s.lessons.includes(opNextSlug!))!.title}` : "Terminada"}
          />
          <ProgressCard
            href="/temario"
            icon="book"
            title="Temario completo"
            done={allDone}
            total={lessons.length}
            note={fullNext ? `Te toca: ${blockOfLevel(fullNext.level).title}, nivel ${fullNext.level}` : "Completado"}
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          Las lecciones de la ruta del operador cuentan también en el temario completo. Tu progreso se guarda en este navegador:{" "}
          <Link href="/progreso/copia" className="text-accent underline underline-offset-2 hover:decoration-2">
            haz una copia
          </Link>{" "}
          para no perderlo.
        </p>
      </section>

      <section aria-labelledby="pr-h">
        <SectionTitle id="pr-h">Practica lo que aprendes</SectionTitle>
        <SimulatorCard />
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {practice.map((p) => (
            <li key={p.href}>
              <PracticeLink {...p} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** Primera visita: qué es esto, para quién y por dónde se empieza. */
function Welcome() {
  const first = getLesson(operatorSlugs[0])!;
  return (
    <div className="space-y-12">
      <section aria-labelledby="bienvenida-h">
        <p className="text-sm font-medium text-accent">Aula de Química Industrial</p>
        <h1 id="bienvenida-h" className="t-h1 mt-2 max-w-[24ch]">
          Química desde cero para trabajar en una planta de principios activos
        </h1>
        <p className="mt-3 max-w-[64ch] text-[1.05rem] leading-relaxed text-muted">
          Para quien empieza como operador de planta sin saber química. Lecciones cortas con ejemplos de planta, un simulador para fabricar un lote con
          su hoja de producción (<span lang="en">batch record</span>) y la preparación de las certificaciones oficiales. Sin cuenta: tu progreso se
          guarda en este navegador.
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink">
          {[
            `${lessons.length} lecciones en ${levels.length} niveles`,
            `Ruta del operador de unas ${opHours} horas`,
            "Simulador de planta con averías",
            "Vocabulario en español e inglés",
          ].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <Icon name="tick" className="h-4 w-4 text-accent" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="caminos-h">
        <SectionTitle id="caminos-h">Elige por dónde empezar</SectionTitle>

        <div className="next-step grid overflow-hidden sm:grid-cols-[minmax(0,15rem)_1fr]">
          <div aria-hidden className="relative hidden min-h-56 bg-soft sm:block">
            <Image src={pub("/media/planta-reactores.jpg")} alt="" fill sizes="240px" className="object-cover" priority />
          </div>
          <div className="p-6 sm:p-7">
            <p className="inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[0.8rem] font-medium text-accent">
              Recomendado si empiezas en planta
            </p>
            <h3 className="t-h2 mt-3 text-[1.5rem]">Ruta del operador</h3>
            <p className="mt-2 max-w-[60ch] leading-relaxed text-muted">
              Lo imprescindible para tu turno, en el orden en que lo vas a necesitar: {operatorSlugs.length} lecciones en {operatorStages.length}{" "}
              etapas, de la seguridad del primer día a los reactores, centrífugas, filtros y secaderos. Cada lección acaba con un test corto.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <Link href={`/leccion/${first.slug}?ruta=operador`} className={btn.primary}>
                Empezar la primera lección
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
              <span className="text-sm text-muted">
                «{first.title}», {first.minutes} minutos
              </span>
            </div>
            <Link href="/operador" className={`${btn.quiet} -ml-2 mt-3`}>
              Ver las {operatorStages.length} etapas de la ruta
            </Link>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <PathCard
            href="/simulador"
            photo="reactores-encamisados.jpg"
            title="Simulador de planta"
            en="Plant simulator"
            text="Fabrica un lote ficticio de principio a fin en una planta de vidrio en 3D, del reactor vitrificado al producto seco en el filtro-secador, con alarmas, averías y la revisión de Calidad (QA) al final. La guía de la hoja te lleva paso a paso."
            cta="Probar el simulador"
          />
          <PathCard
            href="/temario"
            photo="tabla-periodica.jpg"
            title="Temario completo"
            en="Full course"
            text={`${lessons.length} lecciones en ${blocks.length} bloques, de qué es un átomo al laboratorio de control, las operaciones de planta, las normas GMP y los sistemas informáticos. Alineado con los ciclos de FP de química.`}
            cta="Ver el temario"
          />
        </div>
      </section>

      <section aria-labelledby="como-h">
        <SectionTitle id="como-h">Cómo se aprende aquí</SectionTitle>
        <ol className="grid gap-3 md:grid-cols-3">
          {[
            ["Lee la lección", "Idea clave, ejemplo de planta, qué verías en la hoja de producción y vocabulario en inglés. Todo parte de cero."],
            ["Haz el test", "Un test corto con la explicación de cada respuesta. Al corregirlo, la lección queda hecha y la ves en tu progreso."],
            ["Practícalo", "En el simulador, con problemas de números nuevos cada vez o con tarjetas de repaso de cinco minutos."],
          ].map(([t, d], i) => (
            <li key={t}>
              <Card className="flex h-full gap-3.5 p-5">
                <span aria-hidden className="bubble h-8 w-8 shrink-0 text-sm font-semibold tabular-nums">
                  {i + 1}
                </span>
                <span>
                  <span className="t-card block">{t}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted">{d}</span>
                </span>
              </Card>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-[68ch] text-sm text-muted">
          ¿Buscas algo concreto? Pulsa <kbd className="rounded-[5px] border border-line bg-surface px-1.5 font-sans text-xs">Ctrl K</kbd> o el botón Buscar, o
          abre el{" "}
          <Link href="/glosario" className="text-accent underline underline-offset-2 hover:decoration-2">
            glosario
          </Link>
          . También puedes preparar las{" "}
          <Link href="/certificaciones" className="text-accent underline underline-offset-2 hover:decoration-2">
            certificaciones oficiales
          </Link>{" "}
          con simulacros y supuestos prácticos.
        </p>
      </section>
    </div>
  );
}

function PathCard({ href, photo, title, en, text, cta }: { href: string; photo: string; title: string; en: string; text: string; cta: string }) {
  return (
    <Link
      href={href}
      className="card-link group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)]"
    >
      <span aria-hidden className="relative block h-32 bg-soft">
        <Image src={pub(`/media/${photo}`)} alt="" fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
      </span>
      <span className="flex flex-1 flex-col p-5">
        <span className="t-card block group-hover:text-accent">{title}</span>
        <span lang="en" className="block text-sm text-muted">
          {en}
        </span>
        <span className="mt-2 block flex-1 text-sm leading-relaxed text-muted">{text}</span>
        <span className="mt-4 inline-flex items-center gap-1.5 text-[0.94rem] font-medium text-accent">
          {cta}
          <Icon name="arrow" className="h-4 w-4" />
        </span>
      </span>
    </Link>
  );
}

/** El simulador es lo más diferencial del aula: tarjeta ancha con foto. */
function SimulatorCard() {
  return (
    <Link
      href="/simulador"
      className="card-link group grid overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] sm:grid-cols-[12rem_1fr]"
    >
      <span aria-hidden className="relative hidden min-h-36 bg-soft sm:block">
        <Image src={pub("/media/reactores-encamisados.jpg")} alt="" fill sizes="192px" className="object-cover" />
      </span>
      <span className="flex gap-3.5 p-5">
        <span aria-hidden className="bubble h-10 w-10 shrink-0">
          <Icon name="reactor" className="h-5 w-5" />
        </span>
        <span>
          <span className="t-card block group-hover:text-accent">Fabrica un lote en el simulador de planta</span>
          <span className="mt-0.5 block max-w-[62ch] text-sm leading-relaxed text-muted">
            Una planta de vidrio en 3D: un lote entero en el reactor vitrificado R-501, de las comprobaciones previas al producto seco en el
            filtro-secador FN-551, con la hoja de producción siempre a la vista, alarmas y averías. Aparte, la auditoría de hojas.
          </span>
          <span className="mt-3 inline-flex items-center gap-1.5 text-[0.94rem] font-medium text-accent">
            Abrir el simulador
            <Icon name="arrow" className="h-4 w-4" />
          </span>
        </span>
      </span>
    </Link>
  );
}

function PracticeLink({ href, icon, title, text }: { href: string; icon: IconName; title: string; text: string }) {
  return (
    <Link href={href} className="card-link group flex h-full gap-3.5 rounded-[var(--radius-lg)] border border-line bg-surface p-5 shadow-[var(--shadow)]">
      <span aria-hidden className="bubble h-10 w-10">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span>
        <span className="t-card block group-hover:text-accent">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{text}</span>
      </span>
    </Link>
  );
}

function ProgressCard({ href, icon, title, done, total, note }: { href: string; icon: IconName; title: string; done: number; total: number; note: string }) {
  const pct = Math.round((done / total) * 100);
  return (
    <Card>
      <Link href={href} className="group block rounded-[var(--radius-lg)] p-5">
        <div className="flex items-center gap-3">
          <span aria-hidden className="bubble h-9 w-9">
            <Icon name={icon} className="h-[18px] w-[18px]" />
          </span>
          <span className="t-card flex-1 group-hover:text-accent">{title}</span>
          <span className="text-sm tabular-nums text-muted">
            <span className="font-semibold text-ink">{done}</span> de {total} lecciones
          </span>
        </div>
        <Bar pct={pct} className="mt-3" label={`${title}: ${pct} %`} />
        <p className="mt-2 text-sm text-muted">{note}</p>
      </Link>
    </Card>
  );
}
