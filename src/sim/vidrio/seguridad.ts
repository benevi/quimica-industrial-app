// Planta de vidrio (simulador v3): alarmas de proceso, enclavamientos y permisivos (docs/plan/reactor-vidrio.md, 4).
// Enclavamientos (VE):
// - Vapor: PCV-501 no da vapor sin agitación o con la masa por debajo de la carga mínima (el bypass no está enclavado).
// - Boca de carga: no se abre con vacío ni con presión en el reactor (`actuar`).
// - Válvula de fondo: no se abre con vapor en la camisa (`actuar`).
// - Temperatura muy alta en la reacción: se cierra FV-511 y PCV-501.
// - Choque térmico fuera de la gráfica: se cierran PCV-501 y TV-501 (camisa.ts).

import { P } from "./parametros";
import { alarma, nuevoEvento, sinCorriente, tMasaSonda, vol } from "./nucleo";
import type { State } from "./tipos";

/** Mensaje de cada enclavamiento, para explicar por qué no deja hacer algo. */
export const ENCLAVAMIENTOS = {
  vapor: "Sin agitación, o con menos de 600 L en el reactor, el vapor calentaría una pared sin líquido que la moje: el vidrio sufre y la masa se quema en la pared.",
  boca: "Con vacío la boca aspiraría aire y lo de fuera; con presión saldrían vapores de IPA a la cara del operador. Primero lleva el reactor a presión atmosférica con N₂.",
  fondo: "Con vapor en la camisa, el producto que sale por la válvula de fondo puede hervir en la línea y el vidrio del fondo se calienta sin líquido. Cierra el vapor y quita la presión de la camisa.",
  reaccion: "La masa pasó de 75 °C durante la reacción: se corta la dosificación y el vapor para que la acumulación de B-32 no se dispare.",
  choque: "Lo que entraba estaba fuera de la gráfica del vidrio: se cierran las reguladoras de la camisa. El vidrio queda pendiente de inspección.",
  agitador: "El agitador no arranca con menos de 600 L: las palas cortarían la superficie y el vidrio se daña.",
} as const;

/** Fase de reacción: dosificando o con B-32 sin reaccionar en la masa. */
export const enReaccion = (s: State) =>
  (s.registros.iniAdicion !== null && s.registros.finAdicion === null) || s.rec["R-501"].m.b32 > 2;

export function permisoVapor(s: State) {
  return s.agitador.marcha && s.agitador.rpm > 5 && vol(s, "R-501") >= P.cargaMinima;
}

/** Alarmas de proceso y enclavamientos de cada paso. */
export function seguridad(s: State) {
  const T = s.rec["R-501"].T;
  const reac = enReaccion(s);
  const tah = reac ? 68 : 90;
  const tahh = reac ? 75 : 95;
  const tSonda = tMasaSonda(s);
  alarma(s, "TAH-501", tSonda > tah || T > tah + 3);
  const muyAlta = T > tahh;
  alarma(s, "TAHH-501", muyAlta);
  if (reac) s.registros.tMaxReaccion = Math.max(s.registros.tMaxReaccion, T);
  if (muyAlta && reac && !s.disparo.reaccion) {
    s.disparo.reaccion = true;
    s.registros.disparos.push({ t: s.t, id: "TAHH-501", texto: "Temperatura muy alta en la reacción: se cierran FV-511 y PCV-501" });
    nuevoEvento(s, `Enclavamiento: la masa llega a ${Math.round(T)} °C durante la reacción. ${ENCLAVAMIENTOS.reaccion}`, "enclavamiento");
  }
  alarma(s, "TDA-501", Math.abs(tMasaSonda(s, "A") - tMasaSonda(s, "B")) > 2);
  alarma(s, "SAL-501", s.agitador.marcha === false && (s.interno.agitadorDisparado ?? 0) > 0);
  alarma(s, "CORTE", sinCorriente(s));
  alarma(s, "LAH-524", vol(s, "D-524") > 0.85 * P.capD524);
  alarma(s, "LAHH-524", vol(s, "D-524") > 0.95 * P.capD524);
  alarma(s, "LAH-541", vol(s, "T-541") > 0.85 * P.capT541);
}
