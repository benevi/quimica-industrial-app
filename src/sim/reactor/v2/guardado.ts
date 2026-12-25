// Reactor R-204 v2: partida guardada en `quimica-app:reactor-r204:v2` (docs/plan/reactor-v2.md, 9.1).
// La de v1 (`quimica-app:reactor-r204`) no se toca. Toda lectura y escritura va con try/catch (navegación privada).

import type { Hoja } from "./hoja";
import type { ModoJuego, State, TramoId } from "./tipos";

export const CLAVE_V2 = "quimica-app:reactor-r204:v2";
export const CLAVE_PREFS = "quimica-app:reactor-r204-prefs";

export type PartidaV2 = { version: 2; s: State; hoja: Hoja; started: boolean; scenario: string; tramo: TramoId; modo: ModoJuego };

/** Comprueba que un objeto leído es una partida v2 utilizable. */
export function esPartidaV2(x: unknown): x is PartidaV2 {
  const p = x as PartidaV2 | null;
  return !!p && p.version === 2 && !!p.s && p.s.version === 2 && Array.isArray(p.s.faults) && !!p.hoja && typeof p.hoja.entries === "object"
    && !!p.s.recipientes && !!p.s.interno
    // Cambio n.º 5 (apartado 14): las partidas guardadas antes del FN-210 y C-215 completos no se pueden seguir
    && !!p.s.fn && !!p.s.cf && !!p.s.envasado && Array.isArray(p.s.muestrasSecado) && !!p.s.recipientes["D-210"];
}

/** Hay una partida guardada en la clave v2 que ya no vale (anterior al apartado 14): la pantalla puede avisar. */
export function hayPartidaAntigua(): boolean {
  try {
    const t = globalThis.localStorage?.getItem(CLAVE_V2);
    if (!t) return false;
    const p = JSON.parse(t) as PartidaV2 | null;
    return !!p && p.version === 2 && !esPartidaV2(p);
  } catch {
    return false;
  }
}

export function leerPartida(): PartidaV2 | null {
  try {
    const t = globalThis.localStorage?.getItem(CLAVE_V2);
    if (!t) return null;
    const p = JSON.parse(t);
    return esPartidaV2(p) ? p : null;
  } catch {
    return null;
  }
}

export function guardarPartida(p: PartidaV2): boolean {
  try {
    globalThis.localStorage?.setItem(CLAVE_V2, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function borrarPartida() {
  try {
    globalThis.localStorage?.removeItem(CLAVE_V2);
  } catch {
    /* sin almacenamiento: nada que borrar */
  }
}
