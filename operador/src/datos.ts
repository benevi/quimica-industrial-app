import { getLesson } from "@/content/catalog";
import { images } from "@/content/media";
import { etapas, type Etapa } from "./edicion";

export type LeccionBreve = { slug: string; title: string; minutes: number; summary: string };
export type EtapaBreve = Pick<Etapa, "id" | "corto" | "title" | "titleEn" | "icon" | "resumen"> & {
  lecciones: LeccionBreve[];
  ampliacion: LeccionBreve[];
  /** Foto de portada de la etapa (archivo en /media): la primera foto de la etapa que no es un esquema. */
  foto: string;
};

/** Datos ligeros (catálogo) de una lección, para las páginas que se pintan en el navegador. */
export function breve(slug: string): LeccionBreve {
  const l = getLesson(slug);
  if (!l) throw new Error(`Edición de operador: no existe la lección «${slug}»`);
  // de las lecciones de dos partes, esta edición solo muestra lo esencial (ver getLeccion en lecciones.ts)
  return { slug, title: l.title, minutes: l.esencial?.minutes ?? l.minutes, summary: l.esencial?.summary ?? l.summary };
}

export function etapaBreve(e: Etapa): EtapaBreve {
  return {
    id: e.id,
    corto: e.corto,
    title: e.title,
    titleEn: e.titleEn,
    icon: e.icon,
    resumen: e.resumen,
    lecciones: e.lecciones.map(breve),
    ampliacion: (e.ampliacion ?? []).map(breve),
    foto: images[e.images.find((id) => !("kind" in images[id] && images[id].kind === "esquema")) ?? e.images[0]].file,
  };
}

export const etapasBreves = () => etapas.map(etapaBreve);

export { horas } from "./formato";
