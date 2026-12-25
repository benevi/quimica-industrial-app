import type { Lesson } from "./types";
import { ecuacionesYEstequiometria } from "./nivel2-estequiometria";
import { rendimientoYBalance } from "./nivel2-balance";
import { calorDeReaccion } from "./nivel2-termoquimica";
import { velocidadYCatalisis } from "./nivel2-cinetica";
import { equilibrioQuimico } from "./nivel2-equilibrio";
import { gasesAFondo } from "./nivel1-gases";
import { diagramasDeFasesAFondo } from "./nivel1-fases";
import { oxidacionReduccion } from "./nivel2-redox";
import { formulacionInorganicaAFondo } from "./nivel1-formulacion";

export const nivel2: Lesson[] = [
  ecuacionesYEstequiometria,
  rendimientoYBalance,
  calorDeReaccion,
  velocidadYCatalisis,
  equilibrioQuimico,
  gasesAFondo,
  diagramasDeFasesAFondo,
  oxidacionReduccion,
  formulacionInorganicaAFondo,
];
