import type { Lesson } from "./types";
import { pictogramasYFds } from "./nivel15-fds";
import { epi } from "./nivel15-epi";
import { incendioYAtex } from "./nivel15-atex";
import { exposicionYContencion } from "./nivel15-exposicion";
import { permisosYConsignacion } from "./nivel15-permisos";
import { emergenciasYResiduos } from "./nivel15-emergencias";

export const nivel15: Lesson[] = [
  pictogramasYFds,
  epi,
  incendioYAtex,
  exposicionYContencion,
  permisosYConsignacion,
  emergenciasYResiduos,
];
