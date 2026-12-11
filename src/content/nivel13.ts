import type { Lesson } from "./types";
import { medidasDeProceso } from "./nivel13-instrumentos";
import { pidYSimbologia } from "./nivel13-pid";
import { lazosDeControl } from "./nivel13-lazos";
import { dcsScadaRecetas } from "./nivel13-sistema";
import { alarmasYEnclavamientos } from "./nivel13-alarmas";

export const nivel13: Lesson[] = [
  medidasDeProceso,
  pidYSimbologia,
  lazosDeControl,
  dcsScadaRecetas,
  alarmasYEnclavamientos,
];
