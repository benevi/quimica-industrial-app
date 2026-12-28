// Reactor R-204 v2: misiones de planta (docs/plan/reactor-v2.md, 9.2). Mismos ids que en v1
// (`pl-r204-conforme`, `pl-r204-turno`); cuentan solo si el lote empezó en el tramo A y terminó con el producto seco
// envasado (apartado 14; el mismo criterio que `loteTerminado` en src/sim/misiones.ts).

import { revisar, type Hoja } from "./hoja";
import type { State } from "./tipos";

export function misionesReactorV2(s: State, h: Hoja): string[] {
  if (s.tramo !== "A" || s.mDescargado <= 0 || s.registros.finDescarga === null || s.registros.finEnvasado == null) return [];
  const r = revisar(s, h);
  const crit = r.hallazgos.some((x) => x.grav === "crítica");
  const may = r.hallazgos.some((x) => x.grav === "mayor");
  const out: string[] = [];
  if (!crit && !may) out.push("pl-r204-conforme");
  const salieron = s.faults.filter((f) => f.desde !== null);
  if (s.faults.length >= 2 && salieron.length >= 2 && salieron.every((f) => f.respuesta !== null) && !crit) out.push("pl-r204-turno");
  return out;
}
