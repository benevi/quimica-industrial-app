// Catálogo ligero de lecciones para las páginas que se ejecutan en el navegador: título, nivel, minutos y resumen,
// sin el texto ni el test. Se genera desde el contenido con `npm run gen:catalog` (automático antes de dev y build).
import data from "./catalog.generated.json";
import type { Lesson } from "./types";
export { levels } from "./levels";

export type LessonMeta = Pick<Lesson, "slug" | "level" | "order" | "title" | "titleEn" | "minutes" | "summary"> & {
  nTerms: number;
  nQuiz: number;
  /** Duración y resumen de lo esencial, en las lecciones de dos partes (la edición de operador solo muestra eso) */
  esencial?: { minutes: number; summary: string };
};

export const lessons: LessonMeta[] = data;

export function getLesson(slug: string) {
  return lessons.find((l) => l.slug === slug);
}

export function lessonsOfLevel(level: number) {
  return lessons.filter((l) => l.level === level);
}
