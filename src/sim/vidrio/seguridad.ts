// Planta de vidrio (simulador v3): alarmas de proceso, enclavamientos y permisivos (docs/plan/reactor-vidrio.md, 4).
// Enclavamientos (VE):
// - Vapor: PCV-501 no da vapor sin agitación o con la masa por debajo de la carga mínima (el bypass no está enclavado).
// - Boca de carga: no se abre con vacío ni con presión en el reactor (`actuar`).
// - Válvula de fondo: no se abre con vapor en la camisa (`actuar`).
// - Dosificación: FV-511 se cierra sin agitación (SAL-501); vuelve a regular cuando gira otra vez el agitador.
// - Temperatura muy alta en la reacción: se cierra FV-511 y PCV-501.
// - Choque térmico fuera de la gráfica: se cierran PCV-501 y TV-501 (camisa.ts).

import { P } from "./parametros";
import { capCalor } from "./materia";
import { alarma, nuevoEvento, sinCorriente, tMasaSonda, vol } from "./nucleo";
import { producto } from "./productos";
import type { State } from "./tipos";

/** Mensaje de cada enclavamiento, para explicar por qué no deja hacer algo. */
export const ENCLAVAMIENTOS = {
  vapor: "Sin agitación, o con menos de 600 L en el reactor, el vapor calentaría una pared sin líquido que la moje: el vidrio sufre y la masa se quema en la pared.",
  boca: "Con vacío la boca aspiraría aire y lo de fuera; con presión saldrían vapores del reactor a la cara del operador. Primero lleva el reactor a presión atmosférica con N₂.",
  fondo: "Con vapor en la camisa, el producto que sale por la válvula de fondo puede hervir en la línea y el vidrio del fondo se calienta sin líquido. Cierra el vapor y quita la presión de la camisa.",
  reaccion: "La masa pasó del límite de temperatura muy alta durante la reacción: se corta la dosificación y el vapor para que el anhídrido acumulado no la caliente más.",
  choque: "Lo que entraba estaba fuera de la gráfica del vidrio: se cierran las reguladoras de la camisa. El vidrio queda pendiente de inspección.",
  dosificacion: "Sin agitación el anhídrido acético no se mezcla: se queda encima sin reaccionar y, al volver a agitar, reacciona de golpe. Por eso FV-511 se cierra sola mientras el agitador está parado.",
  agitador: "El agitador no arranca con menos de 600 L: las palas cortarían la superficie y el vidrio se daña.",
} as const;

/** Subida adiabática (K) que daría lo que queda por reaccionar: anhídrido con la materia prima, o anhídrido con agua. */
export function potencialAdiabatico(s: State) {
  const R = s.rec["R-501"];
  const m = R.m;
  const pr = producto(s);
  const nAn = m.anhidrido / P.mmAnhidrido;
  const nS = (m[pr.claves.mp] + m[pr.claves.mpS]) / pr.mp.mm;
  const nW = m.agua / P.mmAgua;
  const q = Math.min(nAn, nS) * pr.dHr + Math.min(Math.max(0, nAn - nS), nW) * P.dHh;
  return q / (capCalor(m) + P.cParedR);
}

/** Fase de reacción: dosificando, o con reactivos sin reaccionar que podrían subir la masa más de 3 K (VE). */
export const enReaccion = (s: State) =>
  (s.registros.iniAdicion !== null && s.registros.finAdicion === null) || potencialAdiabatico(s) > 3;

export function permisoVapor(s: State) {
  return s.agitador.marcha && s.agitador.rpm > 5 && vol(s, "R-501") >= P.cargaMinima;
}

/** Agitador girando: el detector de giro SI-501 ve más de 5 rpm. */
export const agitando = (s: State) => s.agitador.marcha && s.agitador.rpm > 5;

/** Permisivo de la dosificación por FV-511: solo con el agitador girando (VE). */
export const permisoDosificar = (s: State) => agitando(s);

/** Alarmas de proceso y enclavamientos de cada paso. */
export function seguridad(s: State) {
  const T = s.rec["R-501"].T;
  const reac = enReaccion(s);
  // En reacción, límites cerca de la ventana de la adición (AAS: 60–65 °C, TAH 67 y TAHH 71; paracetamol: 50–60 °C, TAH 65
  // y TAHH 72; VE); fuera de reacción, por encima del reflujo de la limpieza (unos 118 °C el ácido acético, 100 °C el agua)
  const pr = producto(s);
  const tah = reac ? pr.tah : pr.limpieza.tReflujo + 4;
  const tahh = reac ? pr.tahh : pr.limpieza.tReflujo + 10;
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
  // SAL-501: agitador parado con la reacción en marcha (dosificando o con reactivo por reaccionar) o disparado por avería
  const sal = !agitando(s) && (((s.interno.agitadorDisparado ?? 0) > 0) || (reac && vol(s, "R-501") > 50));
  alarma(s, "SAL-501", sal);
  if (sal && reac && s.registros.iniAdicion !== null && s.registros.finAdicion === null) {
    if (!s.interno.dosifBloqueada) {
      s.interno.dosifBloqueada = 1;
      s.registros.disparos.push({ t: s.t, id: "SAL-501", texto: "Agitador parado en la adición: se cierra FV-511" });
      nuevoEvento(s, `Enclavamiento: agitador parado durante la adición. ${ENCLAVAMIENTOS.dosificacion}`, "enclavamiento");
    }
  } else if (agitando(s)) s.interno.dosifBloqueada = 0;
  alarma(s, "CORTE", sinCorriente(s));
  alarma(s, "LAH-524", vol(s, "D-524") > 0.85 * P.capD524);
  alarma(s, "LAHH-524", vol(s, "D-524") > 0.95 * P.capD524);
  alarma(s, "LAH-541", vol(s, "T-541") > 0.85 * P.capT541);
}
