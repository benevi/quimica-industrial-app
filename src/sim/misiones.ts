// Cómo se comprueba cada misión de planta de las certificaciones (la lista está en `src/certs/misiones-planta.ts`).
// Cada simulador llama a su función al terminar; la página de certificaciones repasa además lo guardado en el
// navegador, por si una misión se cumplió antes de existir este registro.
//
// Desde diciembre de 2026 el simulador de planta es la planta de vidrio (reactor vitrificado R-501, `src/sim/vidrio`,
// docs/plan/reactor-vidrio.md): las misiones de planta (mismas ids, que no se renombran) se cumplen con su lote
// (`misionesLoteVidrio`). El lote del R-204 v2 (`/simulador/r204`, solo partidas antiguas) sigue contando con
// `misionesLoteR204`. Las partidas del «Lote completo» FX-101 y del Nutsche FD-401 ya no cuentan, pero lo que ya se
// marcó con ellas sigue marcado en el estado de certificaciones.
import { revisar, type Hoja } from "./reactor/hoja";
import type { State as ReactorState } from "./reactor/model";
import { revisar as revisarV2, type Hoja as HojaV2 } from "./reactor/v2/hoja";
import { misionesReactorV2 } from "./reactor/v2/misiones";
import { esPartidaV2 } from "./reactor/v2/guardado";
import type { State as StateV2 } from "./reactor/v2/tipos";
import { infoAveria } from "./vidrio/averias";
import { esPartida as esPartidaVidrio, CLAVE_VIDRIO } from "./vidrio/guardado";
import { revisar as revisarVidrio } from "./vidrio/hoja";
import { pasoActual as pasoVidrio } from "./vidrio/pasos";
import type { State as StateVidrio } from "./vidrio/tipos";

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
 * Lote del R-204 v2 (`/simulador/r204`, solo partidas antiguas): las misiones propias del reactor (`pl-r204-*`, en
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

/** Planta de vidrio: lote terminado = los 18 pasos firmados (hoja cerrada) y producto envasado. */
export function loteVidrioTerminado(s: StateVidrio): boolean {
  return pasoVidrio(s) === null && s.envasado.kg > 0;
}

/**
 * Simulador de planta (planta de vidrio, `/simulador`): qué misiones cumple el lote. Nada si no está terminado.
 * - «pl-lote-guiado»: lote terminado (con o sin guía).
 * - «pl-lote-liberable»: sin hallazgos críticos ni mayores en la revisión de calidad.
 * - «pl-r204-conforme» (id antigua, ahora «Reactor vitrificado sin sustos»): además, sin choque térmico, golpe de ariete
 *   ni estática en el R-501.
 * - «pl-r204-turno»: dos o más averías, todas con su respuesta correcta y sin hallazgos críticos.
 * - «pl-lote-incidencias»: dos o más averías, avisadas todas las que piden aviso, sin hallazgos críticos.
 * - «pl-lote-turno-duro»: cuatro o más averías bien respondidas, sin críticos ni mayores.
 * - «pl-nutsche» (id antigua, ahora el filtro-secador FN-551): producto seco en especificación (LOD ≤ 0,5 % y producto
 *   ≤ 55 °C) y sin críticos ni mayores. Los dos destinos de la hoja secan en el FN-551.
 */
export function misionesLoteVidrio(s: StateVidrio): string[] {
  if (!loteVidrioTerminado(s)) return [];
  const r = revisarVidrio(s);
  const crit = r.hallazgos.some((x) => x.grav === "crítica");
  const may = r.hallazgos.some((x) => x.grav === "mayor");
  const g = s.registros;
  const salieron = s.averias.filter((a) => a.desde !== null);
  const out: string[] = ["pl-lote-guiado"];
  if (!crit && !may) out.push("pl-lote-liberable");
  const sinSustos = !g.choqueSOP.length && !g.choqueDisparo.length && !g.golpes.length && !g.estatica.length;
  if (!crit && !may && sinSustos) out.push("pl-r204-conforme");
  if (salieron.length >= 2 && !crit) {
    if (salieron.every((a) => a.respuesta !== null)) out.push("pl-r204-turno");
    if (salieron.every((a) => !infoAveria(a.id).avisar || a.aviso !== null)) out.push("pl-lote-incidencias");
  }
  if (salieron.length >= 4 && salieron.every((a) => a.respuesta !== null) && !crit && !may) out.push("pl-lote-turno-duro");
  if (!crit && !may && g.lodFinal !== null && g.lodFinal <= 0.5 && g.tProductoMax <= 55.5) out.push("pl-nutsche");
  return out;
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
  const vidrio = leer<unknown>(CLAVE_VIDRIO);
  if (esPartidaVidrio(vidrio)) intenta(() => misionesLoteVidrio(vidrio.s));
  const auditoria = leer<Record<string, { score: number; max: number }>>("quimica-app:auditoria:v1");
  if (auditoria) intenta(() => misionesAuditoria(auditoria));
  return out;
}
