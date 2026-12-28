import type { Lesson } from "./types";
import { fluidosAFondo } from "./nivel11-fluidos";
import { tuberiasYValvulas } from "./nivel11-tuberias";
import { materialesYCorrosionAFondo } from "./nivel11-materiales";
import { bombas } from "./nivel11-bombas";
import { calorVaporIntercambiadores } from "./nivel11-vapor";
import { frioYRefrigeracion } from "./nivel11-calor";
import { solidosYBalances } from "./nivel11-solidos";

export const nivel11: Lesson[] = [
  fluidosAFondo,
  tuberiasYValvulas,
  materialesYCorrosionAFondo,
  bombas,
  calorVaporIntercambiadores,
  frioYRefrigeracion,
  solidosYBalances,
];
