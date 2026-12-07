// Planta de vidrio (simulador v3): partida guardada en `quimica-app:planta-vidrio:v2`. El estado es JSON puro y se
// guarda tal cual, con su número de versión. Toda lectura y escritura va con try/catch (navegación privada, almacenamiento
// lleno o bloqueado): sin almacenamiento la partida sigue en memoria.

import type { State } from "./tipos";

export const CLAVE_VIDRIO = "quimica-app:planta-vidrio:v2";

/** Lo que se guarda: la versión del formato, cuándo se guardó (ms) y el estado del lote. */
export type PartidaVidrio = { version: 1; guardado: number; s: State };

/** Comprueba que un objeto leído es una partida de esta versión que se puede seguir. */
export function esPartida(x: unknown): x is PartidaVidrio {
  const p = x as PartidaVidrio | null;
  return (
    !!p && p.version === 1 && !!p.s && p.s.version === 1 && typeof p.s.t === "number" && !!p.s.rec && !!p.s.rec["R-501"]
    && !!p.s.valvulas && !!p.s.reguladoras && !!p.s.hoja && typeof p.s.hoja.entradas === "object" && Array.isArray(p.s.averias)
    && !!p.s.registros && !!p.s.interno
  );
}

/** Convierte un estado en texto para guardarlo. */
export const serializar = (s: State): string => JSON.stringify({ version: 1, guardado: Date.now(), s } satisfies PartidaVidrio);

/** Lee una partida de un texto (copia de seguridad o almacenamiento). Devuelve null si no vale. */
export function deserializar(texto: string): PartidaVidrio | null {
  try {
    const p = JSON.parse(texto);
    return esPartida(p) ? p : null;
  } catch {
    return null;
  }
}

/** Partida guardada en el navegador (null si no hay o no vale). */
export function leerPartida(): PartidaVidrio | null {
  try {
    const t = globalThis.localStorage?.getItem(CLAVE_VIDRIO);
    return t ? deserializar(t) : null;
  } catch {
    return null;
  }
}

/** Guarda el estado. Devuelve false si el navegador no deja guardar. */
export function guardarPartida(s: State): boolean {
  try {
    if (!globalThis.localStorage) return false;
    globalThis.localStorage.setItem(CLAVE_VIDRIO, serializar(s));
    return true;
  } catch {
    return false;
  }
}

export function borrarPartida() {
  try {
    globalThis.localStorage?.removeItem(CLAVE_VIDRIO);
  } catch {
    /* sin almacenamiento: nada que borrar */
  }
}
