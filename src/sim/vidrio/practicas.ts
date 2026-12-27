// Planta de vidrio: prácticas cortas. El turno anterior (el operador automático de `operador.ts`) lleva el lote hasta
// el paso de la práctica, lo deja todo firmado y te pasa el relevo; la práctica termina al firmar el paso `hasta` y
// calidad revisa lo que has hecho con la misma nota que un lote completo. Los minutos son de reloj real a ×60
// (aproximados) y los de planta salen del lote de referencia (`REFERENCIA` en nota.ts).

import { pasoActual, pasosDe } from "./pasos";
import { nuevoLote } from "./motor";
import { GUION, crearOperador, type Operador } from "./operador";
import type { AveriaId, Destino, PasoId, ProductoId, State } from "./tipos";

export type Practica = {
  /** Id estable (se guarda en la partida). */
  id: string;
  titulo: string;
  producto: ProductoId;
  destino: Destino;
  /** Primer paso que haces tú. */
  desde: PasoId;
  /** La práctica termina al firmar este paso. */
  hasta: PasoId;
  averias?: AveriaId[];
  /** Lo que te deja el turno anterior y lo que tienes que conseguir. */
  relevo: string;
  objetivo: string;
  /** Lección del Aula que conviene leer antes. */
  leccion: string;
};

export const PRACTICAS: readonly Practica[] = [
  {
    id: "adicion",
    titulo: "Adición de anhídrido acético",
    producto: "aas",
    destino: "FN-551",
    desde: "adicion",
    hasta: "adicion",
    relevo: "El reactor está a unos 60 °C, agitado, con la camisa sin servicio (el vapor ya se cerró) y la esfera HV-511 llena de anhídrido acético.",
    objetivo: "Pasa la camisa a agua de torre sin golpe de ariete, dosifica en 60 minutos o más con la masa entre 60 y 65 °C, sin acumular reactivo, y firma el paso 7.",
    leccion: "calor-de-reaccion",
  },
  {
    id: "adicion-fv511",
    titulo: "La adición con una reguladora que no obedece",
    producto: "aas",
    destino: "FN-551",
    desde: "adicion",
    hasta: "adicion",
    averias: ["fv511Pegada"],
    relevo: "Igual que la adición normal, pero algo va a fallar a mitad. No sabes qué.",
    objetivo: "Descubre qué pasa por las lecturas, corta a tiempo, avisa y termina la adición con la masa dentro de su ventana.",
    leccion: "alarmas-y-enclavamientos",
  },
  {
    id: "cambio-servicio",
    titulo: "Pasar la camisa de agua a vapor sin golpe de ariete",
    producto: "aas",
    destino: "FN-551",
    desde: "postreaccion",
    hasta: "postreaccion",
    relevo: "La adición ha terminado. En la camisa queda agua de torre y la masa está a unos 60 °C.",
    objetivo: "Cierra el agua, drena la camisa y sóplala con N₂ antes de dar vapor por escalones; sube la masa a 80 °C y mantenla una hora.",
    leccion: "calor-vapor-intercambiadores",
  },
  {
    id: "calentar-vapor",
    titulo: "Calentar cuando falla el vapor",
    producto: "aas",
    destino: "FN-551",
    desde: "calentar",
    hasta: "calentar",
    averias: ["faltaVapor"],
    relevo: "El reactor está cargado e inertizado, a temperatura ambiente. Hay que agitar y calentar a 60 °C para disolver el ácido salicílico.",
    objetivo: "Arranca el agitador, da vapor por escalones y, cuando algo no cuadre, actúa como en planta: sin forzar nada y avisando.",
    leccion: "reactor-y-servicios",
  },
  {
    id: "destilacion",
    titulo: "Destilación a vacío y receptor",
    producto: "aas",
    destino: "FN-551",
    desde: "destilacion",
    hasta: "destilacion",
    relevo: "El IPC ha salido bien. El reactor está caliente y el receptor D-524 vacío.",
    objetivo: "Haz vacío, destila unos 300 L de ácido acético al receptor D-524 mirando SG-523, rompe el vacío con N₂ y deja la masa a unos 55 °C.",
    leccion: "destilacion",
  },
  {
    id: "cristalizacion",
    titulo: "Cristalizar sin finos",
    producto: "aas",
    destino: "FN-551",
    desde: "antidisolvente",
    hasta: "cristalizacion",
    relevo: "La destilación ha terminado: la masa está a unos 55 °C y la esfera HV-512 tiene el agua del antidisolvente.",
    objetivo: "Primera agua sin pasar de 62 °C, siembra al ver la turbidez, resto del agua en 60 min o más y enfriamiento lento hasta 30 °C con una hora de mantenimiento.",
    leccion: "cristalizacion",
  },
  {
    id: "centrifuga",
    titulo: "Descargar a la centrífuga",
    producto: "aas",
    destino: "C-552",
    desde: "descarga",
    hasta: "descarga",
    relevo: "La suspensión está por debajo de 30 °C, el aislamiento está preparado y la hoja dice que va a la centrífuga C-552.",
    objetivo: "Carga la cesta sin pasarte de líquido, escurre, rasquetea cada carga al FN-551 y aclara el reactor.",
    leccion: "centrifuga",
  },
  {
    id: "secado",
    titulo: "Lavar y secar hasta la LOD",
    producto: "aas",
    destino: "FN-551",
    desde: "lavadoSecado",
    hasta: "lavadoSecado",
    relevo: "La torta está en el FN-551, filtrada y sin líquido libre.",
    objetivo: "Lava la torta, sóplala con N₂ y sécala a vacío sin pasar de la temperatura máxima del producto hasta una LOD de 0,5 % o menos.",
    leccion: "secaderos",
  },
  {
    id: "descarga-fondo",
    titulo: "Descarga con la válvula de fondo taponada",
    producto: "aas",
    destino: "FN-551",
    desde: "descarga",
    hasta: "descarga",
    averias: ["fondoTaponado"],
    relevo: "La suspensión está fría y el FN-551 inertizado. Toca descargar, y algo va a fallar.",
    objetivo: "Descarga al FN-551; cuando algo no cuadre, actúa sin forzar el vidrio, avisa y termina la descarga y el aclarado.",
    leccion: "filtros",
  },
  {
    id: "secado-aire",
    titulo: "Secado con aire entrando en el filtro-secador",
    producto: "aas",
    destino: "FN-551",
    desde: "lavadoSecado",
    hasta: "lavadoSecado",
    averias: ["vacioFN"],
    relevo: "La torta está en el FN-551, filtrada. A mitad del secado algo va a cambiar.",
    objetivo: "Lava, sopla y seca; no des el producto por seco solo porque sube la temperatura, y llega a una LOD de 0,5 % o menos.",
    leccion: "secaderos",
  },
  {
    id: "adicion-paracetamol",
    titulo: "Adición en agua (paracetamol)",
    producto: "paracetamol",
    destino: "FN-551",
    desde: "adicion",
    hasta: "adicion",
    relevo: "El 4-aminofenol está en agua a unos 50 °C, inertizado y agitado, con la camisa sin servicio y la esfera HV-511 llena de anhídrido acético.",
    objetivo: "Pasa la camisa a agua de torre, dosifica en 60 minutos o más con la masa entre 50 y 60 °C y el oxígeno bajo, y firma el paso 7.",
    leccion: "calor-de-reaccion",
  },
];

export const infoPractica = (id: string) => PRACTICAS.find((p) => p.id === id);

/** Número del primer y del último paso de la práctica en su lote. */
export function pasosPractica(p: Practica) {
  const pasos = pasosDe(p.producto);
  return { de: pasos.findIndex((x) => x.id === p.desde) + 1, a: pasos.findIndex((x) => x.id === p.hasta) + 1, total: pasos.length };
}

/**
 * Prepara una práctica paso a paso: cada `next()` hace un paso del turno anterior (para que la pantalla pueda pintar
 * el progreso entre medias) y el último devuelve el estado listo, con `practica` puesto.
 */
export function* prepararPractica(p: Practica, lote?: string): Generator<{ hechos: number; faltan: number; s: State; op: Operador }, State> {
  const s = nuevoLote({ producto: p.producto, destino: p.destino, averias: p.averias ?? [], ...(lote ? { lote } : {}) });
  const op = crearOperador(s);
  const pasos = pasosDe(s);
  const meta = pasos.findIndex((x) => x.id === p.desde);
  for (let k = 0; k < 40; k++) {
    const actual = pasoActual(s);
    if (actual === null || actual === p.desde) break;
    GUION[actual](op);
    if (pasoActual(s) === actual) throw new Error(`El turno anterior no pudo firmar el paso «${actual}»: ${op.fallos.slice(0, 2).join(" | ")}`);
    yield { hechos: pasos.findIndex((x) => x.id === pasoActual(s)), faltan: meta, s, op };
  }
  if (op.fallos.length) throw new Error(`El turno anterior tuvo problemas: ${op.fallos.slice(0, 2).join(" | ")}`);
  s.practica = { id: p.id, desde: p.desde, hasta: p.hasta };
  return s;
}

/** Prepara la práctica de una vez (para las pruebas). */
export function practicaLista(p: Practica): State {
  const g = prepararPractica(p);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}

/** La práctica está terminada: se firmó su último paso. */
export const practicaTerminada = (s: State) => !!s.practica && s.hoja.firmas[s.practica.hasta] !== undefined;
