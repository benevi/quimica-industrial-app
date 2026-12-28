"use client";

import { useCallback, useEffect, useState } from "react";

/** Progreso de los casos «¿Qué harías si…?»: mejor resultado (aciertos a la primera) y veces hecho. */
export type ProgresoCaso = { mejor: number; total: number; veces: number; fecha: string };

const CLAVE = "quimica-app:casos-planta:v1";

function leer(): Record<string, ProgresoCaso> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "{}");
    return v && typeof v === "object" ? v : {};
  } catch {
    return {};
  }
}

export function useProgresoCasos() {
  const [progreso, setProgreso] = useState<Record<string, ProgresoCaso>>({});
  useEffect(() => {
    setProgreso(leer());
    const onStorage = (e: StorageEvent) => e.key === CLAVE && setProgreso(leer());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const guardar = useCallback((id: string, aciertos: number, total: number) => {
    const todo = leer();
    const antes = todo[id];
    todo[id] = { mejor: Math.max(antes?.mejor ?? 0, aciertos), total, veces: (antes?.veces ?? 0) + 1, fecha: new Date().toISOString() };
    localStorage.setItem(CLAVE, JSON.stringify(todo));
    setProgreso(todo);
  }, []);
  return { progreso, guardar };
}
