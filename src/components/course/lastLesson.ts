"use client";

import { useEffect, useState } from "react";

/**
 * Última lección abierta, para «Continúa donde lo dejaste» en la portada. Clave nueva con el prefijo de la app
 * (entra en la copia de seguridad); no cambia ninguna clave existente.
 */
const KEY = "quimica-app:ultima-leccion:v1";

export type LastLesson = { slug: string; operator: boolean; at: string };

export function readLastLesson(): LastLesson | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as LastLesson) : null;
    return v && typeof v.slug === "string" ? v : null;
  } catch {
    return null;
  }
}

export function writeLastLesson(v: LastLesson) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* sin almacenamiento: la portada propone la siguiente lección pendiente */
  }
}

export function useLastLesson() {
  const [last, setLast] = useState<LastLesson | null>(null);
  useEffect(() => setLast(readLastLesson()), []);
  return last;
}
