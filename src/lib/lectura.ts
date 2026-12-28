// Lectura de las lecciones de dos partes (desde el 6/12/2026): lo esencial arriba y, tras la marca «**A fondo.**»,
// el tema con calma. La página de la lección enseña cada parte en su sección y un índice con los apartados (###).

/** Marca que separa lo esencial de la parte «A fondo» (la misma que usa la edición de operador). */
export const MARCA_A_FONDO = /\n+---\n+\*\*A fondo\.\*\*[ \t]*/;

/** Parte un texto en lo esencial y lo de «A fondo» (null si no tiene marca). */
export function partir(md: string): { esencial: string; fondo: string | null } {
  const m = md.match(MARCA_A_FONDO);
  if (!m || m.index === undefined) return { esencial: md, fondo: null };
  return { esencial: md.slice(0, m.index), fondo: md.slice(m.index + m[0].length) };
}

/** En el ejemplo de planta y la hoja, la marca se convierte en un apartado «A fondo». */
export const apartadoAFondo = (md: string) => md.replace(MARCA_A_FONDO, "\n\n### A fondo\n\n");

/** Texto de los apartados (### …) de un texto en Markdown, en orden y sin marcas de formato. */
export function apartados(md: string): string[] {
  const out: string[] = [];
  let enCodigo = false;
  for (const linea of md.split("\n")) {
    if (/^```/.test(linea)) enCodigo = !enCodigo;
    const m = !enCodigo && linea.match(/^###\s+(.+?)\s*#*\s*$/);
    if (m) out.push(m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim());
  }
  return out;
}

/** Id del apartado n de una sección (lo pone `Markdown` con `anclas`). */
export const idApartado = (seccion: string, n: number) => `${seccion}-${n + 1}`;
