/**
 * Prefijo de la web cuando se publica en una subcarpeta (GitHub Pages: /quimica-industrial-app).
 * Next añade el prefijo solo a los enlaces y a sus propios archivos; las imágenes de public/ lo llevan con pub().
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Ruta de un archivo de public/ con el prefijo de publicación. */
export const pub = (ruta: string) => `${BASE}${ruta}`;
