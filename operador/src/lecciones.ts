import { getLesson } from "@/content";
import type { Lesson } from "@/content/types";
import { lessonMedia, type LessonMedia, type Video } from "@/content/media";
import { aplicarAjustes } from "./ajustes";
import { etapas, todasLasLecciones } from "./edicion";

const enEdicion = new Set(todasLasLecciones);

/** Lección de la edición de operador, con sus ajustes de texto. Las que no están en la edición no existen aquí. */
export function getLeccion(slug: string) {
  if (!enEdicion.has(slug)) return undefined;
  const l = getLesson(slug);
  return l && aplicarAjustes(slug, soloLoEsencial(l));
}

/** Marca que separa lo esencial de la parte «A fondo» en las lecciones de dos partes de la edición completa. */
const MARCA_A_FONDO = /\n+---\n+\*\*A fondo\.\*\*/;

/**
 * Esta edición se queda con lo imprescindible: de una lección de dos partes, solo lo esencial (sin la parte «A fondo»
 * del cuerpo, del ejemplo de planta ni de la hoja), con su resumen, su duración y sus preguntas del test.
 */
function soloLoEsencial(l: Lesson): Lesson {
  const e = l.esencial;
  if (!e) return l;
  const corta = (s: string) => {
    const m = s.match(MARCA_A_FONDO);
    return m ? s.slice(0, m.index) + "\n" : s;
  };
  const body = corta(l.body);
  const visible = body.toLowerCase();
  return {
    ...l,
    minutes: e.minutes,
    summary: e.summary,
    body,
    plant: corta(l.plant),
    batchRecord: corta(l.batchRecord),
    // el vocabulario que solo sale en la parte «A fondo» tampoco se muestra
    terms: l.terms.filter((t) => visible.includes(t.es.toLowerCase().split(" (")[0])),
    quiz: l.quiz.slice(0, e.quiz),
  };
}

/**
 * Imágenes de una lección en esta edición: fotos y esquemas de Wikimedia Commons, pictogramas GHS y señales ISO 7010.
 * Sin vídeos (no tienen licencia libre) ni simulaciones PhET (licencia no comercial).
 */
export function mediaDe(slug: string): LessonMedia | undefined {
  const m = lessonMedia[slug];
  if (!m) return undefined;
  const out: LessonMedia = { images: m.images, ghs: m.ghs, signs: m.signs };
  return out.images?.length || out.ghs || out.signs?.length ? out : undefined;
}

/**
 * Vídeos de una lección: solo como enlace a YouTube, nunca insertados en la página. Tienen la licencia estándar de
 * YouTube, no una libre; enlazar no es reutilizar la obra (decisión de Victor del 24/11/2026).
 */
export function videosDe(slug: string): Video[] {
  return lessonMedia[slug]?.videos ?? [];
}

/** Imágenes que usa la edición (etapas y lecciones), para copiarlas y para los créditos. */
export function imagenesUsadas() {
  const ids = new Set(etapas.flatMap((e) => e.images));
  for (const s of todasLasLecciones) for (const id of mediaDe(s)?.images ?? []) ids.add(id);
  return [...ids];
}

export function senalesUsadas() {
  return [...new Set(todasLasLecciones.flatMap((s) => (mediaDe(s)?.signs ?? []).flatMap((g) => g.ids)))];
}
