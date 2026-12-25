// Planta de vidrio (simulador v3): ayudas compartidas por todos los módulos del motor (sin importaciones circulares).

import { P, pSatAcetico } from "./parametros";
import { kg, litros, pVapor } from "./materia";
import { PRIO_ALARMA } from "./planta";
import type { AlarmaId, AveriaId, AveriaEstado, Evento, RecipienteId, State, ValvulaId } from "./tipos";

/** Abertura de una válvula manual (0–1). */
export const ap = (s: State, id: ValvulaId) => s.valvulas[id].pos / 100;
export const abierta = (s: State, id: ValvulaId) => s.valvulas[id].pos > 1;

export const averia = (s: State, id: AveriaId): AveriaEstado | undefined => s.averias.find((a) => a.id === id);
export const activa = (s: State, id: AveriaId) => s.averias.some((a) => a.id === id && a.estado === "activa");

export const vol = (s: State, id: RecipienteId) => litros(s.rec[id].m);
export const kgRec = (s: State, id: RecipienteId) => kg(s.rec[id].m);

/** Corte de corriente en curso. */
export const sinCorriente = (s: State) => activa(s, "corte") && (s.interno.corteFin ?? 0) > s.t;

/** Superficie mojada de la camisa del reactor (m²): fondo abombado y luego la virola (d1 = 2 m). */
export function areaMojada(V: number) {
  if (V <= 0) return 0;
  if (V < P.volFondoR) return (P.areaFondoR * V) / P.volFondoR;
  return Math.min(P.areaCamisa, P.areaFondoR + ((V - P.volFondoR) / 1000 / P.seccionR) * Math.PI * 2);
}

/** Factor de la agitación sobre U (VE). */
export function fAgitacion(s: State) {
  const rpm = s.agitador.rpm;
  if (rpm < 5) return P.fSinAgitar;
  return P.fSinAgitar + (1 - P.fSinAgitar) * Math.min(1, rpm / P.rpmPlenoU);
}

/** Volumen de gas de la cabeza del reactor, condensador y receptor (m³). */
export function volGasR(s: State) {
  return Math.max(0.3, (P.volTotalR - vol(s, "R-501") + P.volCondensador + P.capD524 - vol(s, "D-524")) / 1000);
}

/** Presión de vapor sobre la masa del reactor (bar). */
export function pVaporR(s: State) {
  const r = s.rec["R-501"];
  return vol(s, "R-501") > 1 ? pVapor(r.m, r.T) : 0;
}

/** Presión de los gases no condensables de la cabeza (bar). */
export function pIncondR(s: State) {
  const T = s.rec["R-501"].T + 273.15;
  return ((s.gasR.nN2 + s.gasR.nO2) * P.R * T) / volGasR(s) / 1e5;
}

/** Presión absoluta de la cabeza del reactor (bar a). */
export const pR = (s: State) => pIncondR(s) + pVaporR(s);

/** O₂ en la cabeza (% en volumen, base gas total). */
export function o2R(s: State) {
  const n = s.gasR.nN2 + s.gasR.nO2;
  if (n <= 1e-9) return 0;
  return (s.gasR.nO2 / n) * 100 * (pIncondR(s) / Math.max(pR(s), 1e-6));
}

/** Presión de una esfera de vidrio (bar a). */
export function pEsfera(s: State, id: "HV-511" | "HV-512") {
  const g = s.gasEsfera[id];
  const V = Math.max(0.005, (P.capEsfera + P.volGasEsfera - vol(s, id)) / 1000);
  const T = s.rec[id].T + 273.15;
  const pv = vol(s, id) > 0.5 ? pVapor(s.rec[id].m, s.rec[id].T) : 0;
  return ((g.nN2 + g.nO2) * P.R * T) / V / 1e5 + pv;
}

export const volGasEsfera = (s: State, id: "HV-511" | "HV-512") => Math.max(0.005, (P.capEsfera + P.volGasEsfera - vol(s, id)) / 1000);

/** Presión del FN-551 (bar a). */
export function pFN(s: State) {
  const V = Math.max(0.2, (P.capFN - vol(s, "FN-551")) / 1000);
  return ((s.gasFN.nN2 + s.gasFN.nO2) * P.R * (s.rec["FN-551"].T + 273.15)) / V / 1e5;
}

export const volGasFN = (s: State) => Math.max(0.2, (P.capFN - vol(s, "FN-551")) / 1000);

export function o2FN(s: State) {
  const n = s.gasFN.nN2 + s.gasFN.nO2;
  return n > 1e-9 ? (s.gasFN.nO2 / n) * 100 : 0;
}

/** Temperatura de la masa que lee la sonda de control (A, o B si se ha cambiado). */
export function tMasaSonda(s: State, sonda: "A" | "B" = s.sonda) {
  const T = s.rec["R-501"].T;
  if (sonda === "A" && s.sondaCongelada !== null) return s.sondaCongelada;
  return sonda === "B" ? T + 0.2 : T; // la B está en la válvula de fondo: unas décimas de diferencia (VE)
}

/** Presión de saturación del ácido acético a la temperatura del agua del condensador (para el vapor que escapa). */
export const pSatCond = (t: number) => pSatAcetico(t);

export function nuevoEvento(s: State, texto: string, tipo: Evento["tipo"] = "info") {
  s.eventos.push({ t: s.t, texto, tipo });
  if (s.eventos.length > 400) s.eventos.splice(0, s.eventos.length - 400);
}

export function pausar(s: State, texto: string) {
  if (!s.pausa) s.pausa = { t: s.t, texto };
}

/** Activa o desactiva una alarma (con evento y pausa para las de prioridad alta al activarse). */
export function alarma(s: State, id: AlarmaId, on: boolean) {
  const a = s.alarmas[id];
  if (on && !a.activa) {
    a.activa = true;
    a.reconocida = false;
    a.desde = s.t;
    a.veces++;
    nuevoEvento(s, `Alarma ${id}`, "alarma");
    if (PRIO_ALARMA[id] === "alta") pausar(s, `Alarma ${id}`);
  } else if (!on && a.activa) {
    a.activa = false;
    a.desde = null;
  }
}

/** Cuenta segundos mientras `cond` (para registros de duración). */
export function contar(s: State, clave: string, cond: boolean, dt: number) {
  if (cond) s.interno[clave] = (s.interno[clave] ?? 0) + dt;
}
