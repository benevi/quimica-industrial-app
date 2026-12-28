import type { Lesson } from "./types";
import { laMateria } from "./nivel1-materia";
import { energiaYCalor } from "./nivel1-energia";
import { atomosYTablaPeriodica } from "./nivel1-atomos";
import { enlacesYPolaridad } from "./nivel1-enlaces";
import { elMol } from "./nivel1-mol";
import { disoluciones } from "./nivel1-disoluciones";
import { sistemasDispersosAFondo } from "./nivel1-dispersos";
import { logaritmosYExponenciales } from "./nivel1-logaritmos";
import { acidosBasesPh } from "./nivel1-acidos";

export const nivel1: Lesson[] = [
  laMateria,
  energiaYCalor,
  atomosYTablaPeriodica,
  enlacesYPolaridad,
  elMol,
  disoluciones,
  sistemasDispersosAFondo,
  logaritmosYExponenciales,
  acidosBasesPh,
];
