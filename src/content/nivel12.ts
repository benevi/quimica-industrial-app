import type { Lesson } from "./types";
import { reactorYServicios } from "./nivel12-reactor";
import { agitacionAFondo } from "./nivel12-agitacion";
import { hidrogenacionAFondo } from "./nivel12-hidrogenacion";
import { cargaEInertizacion } from "./nivel12-inertizacion";
import { extraccionLiquidoLiquido } from "./nivel12-extraccion";
import { destilacion } from "./nivel12-destilacion";
import { cristalizacion } from "./nivel12-cristalizacion";
import { adsorcionYAbsorcionAFondo } from "./nivel12-adsorcion";
import { centrifuga } from "./nivel12-centrifuga";
import { filtros } from "./nivel12-filtros";
import { secaderos } from "./nivel12-secado";
import { moliendaYTamizado } from "./nivel12-molienda";
import { limpiezaDeEquipos } from "./nivel12-limpieza";

export const nivel12: Lesson[] = [
  reactorYServicios,
  agitacionAFondo,
  hidrogenacionAFondo,
  cargaEInertizacion,
  extraccionLiquidoLiquido,
  destilacion,
  cristalizacion,
  adsorcionYAbsorcionAFondo,
  centrifuga,
  filtros,
  secaderos,
  moliendaYTamizado,
  limpiezaDeEquipos,
];
