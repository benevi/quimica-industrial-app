import type { Lesson } from "./types";
import { recepcionYCuarentena } from "./nivel17-recepcion";
import { almacenamiento } from "./nivel17-almacen";
import { envasadoYEtiquetado } from "./nivel17-envasado";
import { trazabilidadYDistribucion } from "./nivel17-trazabilidad";

export const nivel17: Lesson[] = [
  recepcionYCuarentena,
  almacenamiento,
  envasadoYEtiquetado,
  trazabilidadYDistribucion,
];
