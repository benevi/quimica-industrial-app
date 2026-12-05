// Cómo se comprueba cada misión de planta de las certificaciones (la lista está en `src/certs/misiones-planta.ts`).
// Cada simulador llama a su función al terminar; la página de certificaciones repasa además lo guardado en el
// navegador, por si una misión se cumplió antes de existir este registro.
//
// Desde el 5/12/2026 el simulador de planta es uno solo, el lote del R-204 de principio a fin
// (docs/plan/reactor-v2.md, apartado 13): las misiones que antes daban el «Lote completo» FX-101 y el Nutsche FD-401
// (mismas ids, que no se renombran) se cumplen ahora con ese lote. Las partidas guardadas de esos dos simuladores ya
// no cuentan, pero lo que ya se marcó con ellas sigue marcado en el estado de certificaciones.
import { revisar, type Hoja } from "./reactor/hoja";
import type { State as ReactorState } from "./reactor/model";
import { revisar as revisarV2, type Hoja as HojaV2 } from "./reactor/v2/hoja";
import { misionesReactorV2 } from "./reactor/v2/misiones";
import { esPartidaV2 } from "./reactor/v2/guardado";
import type { State as StateV2 } from "./reactor/v2/tipos";

/** Reactor R-204, versión anterior (`/simulador/reactor-v1`): cuenta cuando el lote se ha descargado. */
export function misionesReactor(s: ReactorState, h: Hoja): string[] {
  if (s.mDescargado <= 0) return [];
  const r = revisar(s, h);
  const crit = r.hallazgos.some((x) => x.grav === "crítica");
  const may = r.hallazgos.some((x) => x.grav === "mayor");
  const out: string[] = [];
  if (!crit && !may) out.push("pl-r204-conforme");
  const salieron = s.faults.filter((f) => f.desde !== null);
  if (s.faults.length >= 2 && salieron.length >= 2 && salieron.every((f) => f.respuesta !== null) && !crit) out.push("pl-r204-turno");
  return out;
}

/**
 * Lote terminado en el simulador de planta: el mismo criterio que `misionesReactorV2` (empezado por el principio y
 * con el producto seco envasado, apartado 14 de docs/plan/reactor-v2.md). Si cambia, se cambia aquí y allí a la vez.
 */
function loteTerminado(s: StateV2): boolean {
  return s.tramo === "A" && s.mDescargado > 0 && s.registros.finDescarga !== null && s.registros.finEnvasado != null;
}

/**
 * Simulador de planta (lote del R-204 de principio a fin): las misiones propias del reactor (`pl-r204-*`, en
 * `reactor/v2/misiones.ts`) y las que antes eran del «Lote completo» y del Nutsche.
 */
export function misionesLoteR204(s: StateV2, h: HojaV2): string[] {
  const out = misionesReactorV2(s, h);
  if (!loteTerminado(s)) return out;
  const r = revisarV2(s, h);
  const crit = r.hallazgos.some((x) => x.grav === "crítica");
  const may = r.hallazgos.some((x) => x.grav === "mayor");
  const salieron = s.faults.filter((f) => f.desde !== null);
  out.push("pl-lote-guiado");
  if (s.modo === "realista" && !crit && !may) out.push("pl-lote-liberable");
  if (salieron.length >= 2 && salieron.every((f) => f.aviso !== null) && !crit) out.push("pl-lote-incidencias");
  if (salieron.length >= 4 && salieron.every((f) => f.respuesta !== null) && !crit && !may) out.push("pl-lote-turno-duro");
  // El producto se secó y se descargó en el filtro-secador FN-210 (los dos caminos de la hoja pasan por él)
  if (s.registros.iniSecadoFN != null && (s.envasado?.cerrados.length ?? 0) > 0 && !crit && !may) out.push("pl-nutsche");
  return Array.from(new Set(out));
}

/** Auditoría de hojas: mejor nota de cada hoja. Nota máxima = todos los errores con su tipo y ninguna línea buena marcada. */
export function misionesAuditoria(best: Record<string, { score: number; max: number }>): string[] {
  return Object.entries(best)
    .filter(([, b]) => b.max > 0 && b.score >= b.max)
    .map(([id]) => `pl-auditoria-${id}`);
}

/** Repasa lo que hay guardado en este navegador (solo en el cliente). */
export function misionesGuardadas(): string[] {
  const out: string[] = [];
  const leer = <T,>(key: string): T | null => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  };
  const intenta = (fn: () => string[]) => {
    try {
      out.push(...fn());
    } catch {
      /* partida de una versión antigua que no se puede leer: no cuenta */
    }
  };
  const reactor = leer<{ s: ReactorState; hoja: Hoja }>("quimica-app:reactor-r204");
  if (reactor?.s && reactor.hoja && Array.isArray(reactor.s.faults)) intenta(() => misionesReactor(reactor.s, reactor.hoja));
  const reactorV2 = leer<unknown>("quimica-app:reactor-r204:v2");
  if (esPartidaV2(reactorV2)) intenta(() => misionesLoteR204(reactorV2.s, reactorV2.hoja));
  const auditoria = leer<Record<string, { score: number; max: number }>>("quimica-app:auditoria:v1");
  if (auditoria) intenta(() => misionesAuditoria(auditoria));
  return out;
}
