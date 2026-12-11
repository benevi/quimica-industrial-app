import type { Lesson } from "./types";
import { aguaFarmaceutica } from "./nivel14-agua";
import { aireYNitrogeno } from "./nivel14-gases";
import { hvacYPresiones } from "./nivel14-hvac";
import { mantenimientoGmp } from "./nivel14-mantenimiento";

export const nivel14: Lesson[] = [
  aguaFarmaceutica,
  aireYNitrogeno,
  hvacYPresiones,
  mantenimientoGmp,
];
