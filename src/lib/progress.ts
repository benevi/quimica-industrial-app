"use client";

import { useCallback, useEffect, useState } from "react";
import { migrarProgreso } from "@/content/retiradas";

const KEY = "quimica-app:progreso:v1";
/** Aviso interno de que el progreso ha cambiado en esta pestaña (no es una clave de almacenamiento). */
const EVENT = "quimica-app:progreso-cambia";

export type LessonProgress = { done: boolean; score: number; total: number; date: string };
export type Progress = Record<string, LessonProgress>;

function read(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    // Las lecciones retiradas el 6/12/2026 pasan su progreso a la lección que las recoge (src/content/retiradas.ts)
    return raw ? migrarProgreso(JSON.parse(raw) as Progress) : {};
  } catch {
    return {};
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setProgress(read());
    setLoaded(true);
    // Todas las piezas de la página (test, columna de la lección, portada) y las demás pestañas ven el mismo progreso
    const sync = (e: Event) => {
      if (e instanceof StorageEvent && e.key !== null && e.key !== KEY) return;
      setProgress(read());
    };
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const save = useCallback((slug: string, p: LessonProgress) => {
    // Se parte de lo guardado, no de lo que esta pestaña leyó al abrirse: así dos pestañas
    // (o la sincronización con la nube) no se pisan las lecciones entre sí.
    const next = { ...read(), [slug]: p };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* sin almacenamiento disponible: el progreso solo dura esta visita */
    }
    setProgress(next);
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { progress, loaded, save };
}
