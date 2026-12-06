import type { Lesson } from "./types";
import { puntoDeFusionDsc } from "./nivel8-termico";
import { identificacionQuimicaAFondo } from "./nivel6-identificacion";
import { densidadViscosidad } from "./nivel8-densidad";
import { tamanoDeParticula } from "./nivel8-particula";
import { aspectoSolubilidad } from "./nivel8-aspecto";

export const nivel8: Lesson[] = [
  puntoDeFusionDsc,
  identificacionQuimicaAFondo,
  densidadViscosidad,
  tamanoDeParticula,
  aspectoSolubilidad,
];
