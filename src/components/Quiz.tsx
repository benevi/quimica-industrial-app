"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Question } from "@/content/types";
import { isRight } from "@/certs/grading";
import { QuestionItem } from "@/components/certs/QuestionItem";
import { useProgress } from "@/lib/progress";
import { useLessonRoute } from "@/components/course/useLessonRoute";
import { btn } from "@/components/ui";
import { Icon } from "@/components/icons";

type Next = { href: string; title: string; label?: string };

type Practice = { href: string; label: string; detalle?: string };

/** Test de la edición completa. `practice` lo pasa la página de la lección (practica.ts no se importa aquí: lo usa también la edición de operador). */
export function Quiz({ slug, questions, practice }: { slug: string; questions: Question[]; practice?: Practice[] }) {
  const route = useLessonRoute(slug);
  const next: Next | undefined = route.next
    ? { href: `/leccion/${route.next.slug}${route.suffix}`, title: route.next.title }
    : route.operator
      ? { href: "/operador", title: "Ruta del operador", label: "Has llegado al final de la ruta: volver a la ruta del operador" }
      : undefined;
  return <QuizCore slug={slug} questions={questions} next={next} reviewHref="#idea" practice={practice} />;
}

/**
 * El test sin la navegación del temario: quien lo usa dice cuál es la siguiente lección (la edición de operador).
 * `reviewHref` (ancla para releer la lección) y `practice` (simuladores) son opcionales.
 */
export function QuizCore({
  slug,
  questions,
  next,
  reviewHref,
  practice,
}: {
  slug: string;
  questions: Question[];
  next?: Next;
  reviewHref?: string;
  practice?: Practice[];
}) {
  const { progress, save } = useProgress();
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [checked, setChecked] = useState(false);
  // cambia en cada repetición para que las opciones salgan en otro orden
  const [attempt, setAttempt] = useState(0);
  const result = useRef<HTMLDivElement>(null);

  const score = questions.filter((q, i) => isRight(q, answers[i])).length;
  const answered = questions.filter((_, i) => answers[i] !== undefined && answers[i] !== "").length;
  const allAnswered = answered === questions.length;
  const prev = progress[slug];
  const pct = questions.length ? score / questions.length : 0;

  // Al corregir, el foco va al resultado: quien usa teclado o lector de pantalla sabe qué hacer después
  useEffect(() => {
    if (checked) result.current?.focus();
  }, [checked]);

  function check() {
    setChecked(true);
    save(slug, { done: true, score, total: questions.length, date: new Date().toISOString() });
  }

  function retry() {
    setAnswers({});
    setChecked(false);
    setAttempt((n) => n + 1);
  }

  const verdict =
    pct >= 0.8
      ? { title: "Muy bien", text: "Dominas lo esencial de esta lección." }
      : pct >= 0.5
        ? { title: "Vas bien", text: "Lee la explicación de las preguntas que has fallado: está debajo de cada una." }
        : {
            title: "Te conviene repasar",
            text: "La lección queda marcada como hecha, pero aún no la dominas. Vuelve a leer la idea clave y repite el test: las opciones cambian de orden.",
          };
  const weak = pct < 0.5;

  return (
    <section aria-labelledby={`test-${slug}`} className="rounded-[var(--radius-lg)] border border-line bg-surface px-5 py-6 shadow-[var(--shadow)] sm:px-7">
      <h2 id={`test-${slug}`} className="mb-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="t-h2">Comprueba lo que sabes</span> <span lang="en" className="text-sm font-normal text-muted">Quick check</span>
      </h2>
      {prev?.done && !checked ? (
        <p className="mb-3 text-sm text-muted">
          Ya la completaste ({prev.score}/{prev.total}). Puedes repetir el test.
        </p>
      ) : (
        !checked && <p className="mb-3 text-sm text-muted">Al corregir verás la explicación de cada respuesta. La lección cuenta como hecha al corregir el test.</p>
      )}
      <ol className="mt-4 space-y-6">
        {questions.map((q, i) => (
          <QuestionItem
            key={i}
            n={i + 1}
            name={`q${i}`}
            q={q}
            answer={answers[i]}
            checked={checked}
            seed={attempt}
            onAnswer={(a) => setAnswers((x) => ({ ...x, [i]: a }))}
          />
        ))}
      </ol>

      <div className="mt-7 border-t border-line pt-5">
        {!checked ? (
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={check} disabled={!allAnswered} className={`${btn.primary} disabled:cursor-not-allowed`}>
              Corregir el test
            </button>
            <p className="text-sm text-muted" aria-live="polite">
              {allAnswered
                ? "Todo respondido."
                : `Responde las ${questions.length} preguntas para corregir: ${answered === 0 ? "aún no has respondido ninguna" : `llevas ${answered}`}.`}
            </p>
          </div>
        ) : (
          <div ref={result} tabIndex={-1} role="status" className="space-y-4 rounded-[var(--radius)] outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-lg font-semibold tabular-nums">
                Resultado: {score} de {questions.length}
              </p>
              <p className="font-medium text-ink">{verdict.title}.</p>
            </div>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted">{verdict.text}</p>

            <div className="flex flex-wrap items-center gap-3">
              {weak && reviewHref ? (
                <>
                  <a href={reviewHref} className={btn.primary}>
                    Volver a la idea clave
                  </a>
                  <button onClick={retry} className={btn.secondary}>
                    Repetir el test
                  </button>
                  {next && (
                    <Link href={next.href} className={btn.quiet}>
                      {next.label ?? `Seguir con: ${next.title}`}
                    </Link>
                  )}
                </>
              ) : (
                <>
                  {next && (
                    <Link href={next.href} className={btn.primary}>
                      {next.label ?? `Siguiente lección: ${next.title}`}
                      <Icon name="arrow" className="h-4 w-4" />
                    </Link>
                  )}
                  <button onClick={retry} className={btn.secondary}>
                    Repetir el test
                  </button>
                </>
              )}
            </div>

            {practice && practice.length > 0 && (
              <div className="rounded-[var(--radius)] bg-soft px-4 py-3">
                <p className="text-sm font-medium">Practícalo antes de seguir</p>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {practice.map((p) => (
                    <li key={p.href + p.label + p.detalle}>
                      <Link href={p.href} className="font-medium text-accent underline-offset-2 hover:underline">
                        {p.label}
                      </Link>
                      {p.detalle && <span className="text-muted">: {p.detalle}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
