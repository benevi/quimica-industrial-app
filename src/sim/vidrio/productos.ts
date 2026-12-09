// Planta de vidrio (simulador v3): los dos lotes que se pueden hacer en el R-501.
// - Ácido acetilsalicílico (AAS): ácido salicílico + anhídrido acético en ácido acético (docs/plan/simulador-aspirina.md).
// - Paracetamol: 4-aminofenol + anhídrido acético en agua (docs/plan/simulador-paracetamol.md), 16 pasos: sin destilación
//   ni antidisolvente, porque el paracetamol cristaliza solo en el agua al formarse.
// La química y los productos son reales y públicos; cantidades, límites de la «SOP», tiempos y equipos son ficticios. No es
// un procedimiento de fabricación. Este archivo solo importa los parámetros y los tipos (sin importaciones circulares).

import { P } from "./parametros";
import type { Componente, PasoId, ProductoId, State } from "./tipos";

/** Qué componente de la masa es cada papel del lote. */
export type Claves = {
  /** Materia prima sólida (sin disolver). */
  mpS: Componente;
  /** Materia prima disuelta. */
  mp: Componente;
  /** Producto disuelto. */
  pr: Componente;
  /** Producto cristalizado. */
  prS: Componente;
  /** Líquido que se carga por HV-503 (y con el que se limpia). */
  liq: "acetico" | "agua";
};

export type Producto = {
  id: ProductoId;
  /** «ácido acetilsalicílico», «paracetamol». */
  nombre: string;
  /** Nombre corto para etiquetas («AAS», «paracetamol»). */
  corto: string;
  prefijoLote: string;
  claves: Claves;
  /** Materia prima sólida. */
  mp: { nombre: string; mm: number; saco: number; sacos: number; loteEtiqueta: string };
  /** Producto. */
  pr: { mm: number };
  /** Líquido que se carga por HV-503 al principio. */
  liquido: {
    nombre: string;
    /** «del PPV» o «de la red de agua purificada». */
    origen: string;
    litros: number;
    rango: readonly [number, number];
    /** °C a los que llega. */
    T: number;
    /** Inflamable: pinza de tierra, tubo buzo y caudal limitado. */
    inflamable: boolean;
    /** Litros del recipiente (PPV) o null si viene de una línea sin límite. */
    recipiente: number | null;
  };
  /** Limpieza (paso final): el mismo líquido, a reflujo. */
  limpieza: { nombre: string; litros: number; rango: readonly [number, number]; tReflujo: number };
  /** Anhídrido acético del bidón (kg) y graduación de HV-511 (L). */
  anhidridoBidon: number;
  hv511: readonly [number, number];
  /** Temperatura a la que se calienta antes de la adición (°C). */
  tCalentar: number;
  /** ¿Se disuelve toda la materia prima al calentar? */
  disuelveAlCalentar: boolean;
  /** Ventana de la masa durante la adición (°C): mínima y máxima. */
  adicion: { tMin: number; tMax: number; consigna: number };
  /** Mantenimiento tras la adición: temperatura mínima que cuenta y máxima (°C). */
  post: { tMin: number; tMax: number };
  /** Alarmas de temperatura durante la reacción (°C). */
  tah: number;
  tahh: number;
  /** IPC: nombre de lo que se mide y límite (% de área). */
  ipc: { nombre: string; max: number };
  /** Materia prima libre en el producto seco: límite de la SOP ficticia (% en masa). */
  impurezaMax: number;
  /** Rendimiento mínimo de la SOP ficticia (%). */
  rendMin: number;
  /** Calor de la acetilación (J/mol de producto). */
  dHr: number;
  /** Pasos de la hoja de este lote, en orden. */
  pasos: readonly PasoId[];
};

const PASOS_AAS: readonly PasoId[] = [
  "previas", "inertizacion", "cargaAcetico", "cargaSolido", "calentar", "prepararHV511", "adicion", "postreaccion", "ipc",
  "destilacion", "prepararHV512", "antidisolvente", "cristalizacion", "prepararAislamiento", "descarga", "lavadoSecado",
  "envasado", "limpieza",
];

/** El paracetamol no destila ni lleva antidisolvente: cristaliza en el agua al formarse (16 pasos). */
const PASOS_PCM: readonly PasoId[] = PASOS_AAS.filter((p) => p !== "destilacion" && p !== "antidisolvente");

export const PRODUCTOS: Record<ProductoId, Producto> = {
  aas: {
    id: "aas",
    nombre: "ácido acetilsalicílico",
    corto: "AAS",
    prefijoLote: "AAS",
    claves: { mpS: "salicilicoS", mp: "salicilico", pr: "aas", prS: "aasS", liq: "acetico" },
    mp: { nombre: "ácido salicílico", mm: P.mmSalicilico, saco: P.saco, sacos: P.sacos, loteEtiqueta: "SAL-2611-04" },
    pr: { mm: P.mmAAS },
    liquido: { nombre: "ácido acético", origen: "del PPV", litros: P.aceticoLote, rango: [645, 655], T: P.tPPV, inflamable: true, recipiente: P.ibc },
    limpieza: { nombre: "ácido acético", litros: 800, rango: [790, 810], tReflujo: 118 },
    anhidridoBidon: P.anhidridoBidon,
    hv511: [175, 185],
    tCalentar: 60,
    disuelveAlCalentar: true,
    adicion: { tMin: 60, tMax: 65, consigna: 63 },
    post: { tMin: 78, tMax: 85 },
    tah: 67,
    tahh: 71,
    ipc: { nombre: "Ácido salicílico", max: 0.5 },
    impurezaMax: P.salicilicoMax,
    rendMin: 85,
    dHr: P.dHr,
    pasos: PASOS_AAS,
  },
  paracetamol: {
    id: "paracetamol",
    nombre: "paracetamol",
    corto: "paracetamol",
    prefijoLote: "PCM",
    claves: { mpS: "aminofenolS", mp: "aminofenol", pr: "pcm", prS: "pcmS", liq: "agua" },
    mp: { nombre: "4-aminofenol", mm: P.mmAminofenol, saco: P.sacoAminofenol, sacos: P.sacosAminofenol, loteEtiqueta: "AMF-2611-07" },
    pr: { mm: P.mmParacetamol },
    liquido: { nombre: "agua purificada", origen: "de la red de agua purificada", litros: P.aguaLote, rango: [795, 805], T: P.tAguaPurificada, inflamable: false, recipiente: null },
    limpieza: { nombre: "agua purificada", litros: 800, rango: [790, 810], tReflujo: 100 },
    anhidridoBidon: P.anhidridoBidonPcm,
    hv511: [186, 194],
    tCalentar: 50,
    disuelveAlCalentar: false,
    adicion: { tMin: 50, tMax: 60, consigna: 55 },
    post: { tMin: 55, tMax: 60 },
    tah: 65,
    tahh: 72,
    ipc: { nombre: "4-Aminofenol", max: P.ipcAminofenolMax },
    impurezaMax: P.aminofenolMax,
    rendMin: 85,
    dHr: P.dHrPcm,
    pasos: PASOS_PCM,
  },
};

/** Producto del lote (las partidas antiguas, sin producto, son de AAS). */
export const producto = (s: Pick<State, "producto"> | null | undefined): Producto => PRODUCTOS[s?.producto ?? "aas"];

/** Claves de la masa del lote. */
export const claves = (s: Pick<State, "producto">): Claves => producto(s).claves;

/** Rendimiento teórico del lote (kg de producto): toda la materia prima de la hoja acetilada. */
export function teorico(s: Pick<State, "producto">) {
  const p = producto(s);
  return ((p.mp.saco * p.mp.sacos) / p.mp.mm) * p.pr.mm;
}

/** Litros que quedan para cargar por HV-503: lo que queda en el PPV, o sin límite si el líquido llega de una línea (agua de la red). */
export function liquidoDisponible(s: State): number {
  return producto(s).liquido.recipiente === null ? Infinity : s.ibcLitros;
}
