// Reactor R-204 v2: puntos de partida de los tramos B–E (docs/plan/reactor-v2.md, 4.2). Se generan con el operador
// automático (operador.ts), siempre iguales y sin averías salvo las que se elijan para el tramo; se guardan en memoria
// la primera vez (generar el tramo E son unos 6–8 s en Node). Sin destino, el de `newState` (FN-210).

import { loteBienHecho, type Lote } from "./operador";
import { newHoja } from "./hoja";
import { newState } from "./model";
import type { DestinoDescarga, Fault, FaultState, ModoJuego, TramoId } from "./tipos";

const cache = new Map<string, Lote>();

/** Estado y hoja al empezar el tramo `t` (el A es un lote nuevo). Devuelve una copia que se puede mutar. */
export function puntoDePartida(t: TramoId, o: { averias?: Fault[]; destinoHoja?: DestinoDescarga; modo?: ModoJuego } = {}): Lote {
  if (t === "A") return { s: newState({ averias: o.averias, destinoHoja: o.destinoHoja, modo: o.modo }), h: newHoja() };
  const clave = `${t}:${o.destinoHoja ?? "FN-210"}`;
  let base = cache.get(clave);
  if (!base) {
    base = loteBienHecho({ hasta: t, destinoHoja: o.destinoHoja });
    cache.set(clave, base);
  }
  const lote = structuredClone(base);
  lote.s.tramo = t;
  lote.s.modo = o.modo ?? "realista";
  lote.s.pausas = [];
  lote.s.faults = (o.averias ?? []).map((id): FaultState => ({ id, estado: "pendiente", desde: null, fin: null, aviso: null, reparacion: null, respuesta: null, pistas: 0, dato: 0 }));
  return lote;
}

/** Averías de cada tramo para el «turno real» (7). */
export const AVERIAS_POR_TRAMO: Fault[][] = [
  ["vacio", "camisaSucia", "sensor", "disco", "tcuAtascada", "htValvula", "htN2"],
  ["caudalimetro", "agua", "agitador", "valvulaB"],
  ["condensador", "corte", "barrera"],
  ["emulsion", "conductimetro", "aire"],
  ["receptor", "bombaCamisa", "vacioBomba", "nitrogeno"],
  ["vacioSecado", "agitadorSecador", "sondaTorta", "bascula", "telaRota"],
];

/**
 * Turno real: una avería al azar por grupo, con un 30 % de que falte cada una; de dos a cuatro en total (7). El último
 * grupo es el del aislamiento y el secado (14.6); «telaRota» solo sale si la hoja manda la suspensión a C-215.
 */
export function sortearTurno(rnd: () => number = Math.random, destino?: DestinoDescarga): Fault[] {
  for (;;) {
    const out: Fault[] = [];
    for (const g0 of AVERIAS_POR_TRAMO) {
      const g = destino === "FN-210" ? g0.filter((f) => f !== "telaRota") : g0;
      if (rnd() >= 0.3) out.push(g[Math.floor(rnd() * g.length)]);
    }
    if (out.length >= 2 && out.length <= 4) return out;
  }
}
