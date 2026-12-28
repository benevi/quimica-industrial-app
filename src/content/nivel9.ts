import type { Lesson } from "./types";
import { microorganismosYContaminacion } from "./nivel9-micro";
import { recuentoMicrobianoEndotoxinas } from "./nivel9-ensayos";
import { tecnicasMicrobiologicasAFondo } from "./nivel9-tecnicas";
import { salasLimpias } from "./nivel9-salas";
import { vestimentaYComportamiento } from "./nivel9-vestimenta";

export const nivel9: Lesson[] = [
  microorganismosYContaminacion,
  recuentoMicrobianoEndotoxinas,
  tecnicasMicrobiologicasAFondo,
  salasLimpias,
  vestimentaYComportamiento,
];
