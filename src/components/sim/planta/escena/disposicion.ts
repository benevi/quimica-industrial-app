// Disposición de la planta de vidrio en 3D (metros, eje Y hacia arriba). Todo es ficticio y está simplificado para que
// se lea bien: el reactor R-501 en el centro, atravesando la entreplanta; las esferas de vidrio y el condensador
// horizontal encima, en su bastidor; el receptor, la bomba de vacío y el bidón de anhídrido acético en la entreplanta; el
// filtro-secador, la centrífuga y T-541 en la planta baja; a un lado, en el suelo, la zona de materias primas con el PPV
// de ácido acético y el palé de sacos; las redes de servicios en el fondo.

import type { LineaId, PasoId, ReguladoraId, ValvulaId } from "@/sim/vidrio";

export type V3 = [number, number, number];

/* ───────────── Reactor R-501 ───────────── */

export const R = {
  r: 1.0, // radio interior (d1 = 2000 mm)
  rCamisa: 1.16, // radio exterior de la camisa
  y0: 2.3, // punto más bajo del fondo
  a: 0.32, // profundidad de los fondos abombados
  yc0: 2.62, // empieza la virola
  yc1: 4.95, // acaba la virola
  yCamisa: 4.55, // altura hasta la que llega la camisa
  volFondo: 750, // L del fondo en el modelo
  /** Cuña que se quita para ver el interior: de −10° a 80° (mira a la cámara por defecto). */
  corteIni: (80 * Math.PI) / 180,
  corteLen: (270 * Math.PI) / 180,
};
export const yTapa = R.yc1 + R.a;

/** Radio interior del reactor a la altura y. */
export function radioR(y: number): number {
  if (y <= R.y0) return 0;
  if (y < R.yc0) return R.r * Math.sqrt(Math.max(0, 1 - ((R.yc0 - y) / R.a) ** 2));
  if (y <= R.yc1) return R.r;
  if (y < yTapa) return R.r * Math.sqrt(Math.max(0, 1 - ((y - R.yc1) / R.a) ** 2));
  return 0;
}

/** Altura de la tapa superior a un radio dado (para colocar las bocas). */
export const yTapaEn = (r: number) => R.yc1 + R.a * Math.sqrt(Math.max(0, 1 - (r / R.r) ** 2));

/** Altura del líquido en el reactor según los litros (fondo de 750 L en el modelo y virola de 3,14 m²). */
export function nivelR(litros: number): number {
  if (litros <= 0.5) return R.y0;
  if (litros <= R.volFondo) {
    const f = litros / R.volFondo;
    let lo = 0;
    let hi = R.a;
    for (let i = 0; i < 30; i++) {
      const h = (lo + hi) / 2;
      const fr = (3 * (h / R.a) ** 2 - (h / R.a) ** 3) / 2;
      if (fr < f) lo = h;
      else hi = h;
    }
    return R.y0 + (lo + hi) / 2;
  }
  return Math.min(yTapa - 0.02, R.yc0 + (litros - R.volFondo) / 1000 / (Math.PI * R.r * R.r));
}

/** Boca de la tapa a un ángulo (grados, 0 = +z, 90 = +x) y un radio. */
export function boca(angulo: number, r: number, alto = 0): V3 {
  const a = (angulo * Math.PI) / 180;
  return [r * Math.sin(a), yTapaEn(r) + alto, r * Math.cos(a)];
}

/* ───────────── Posiciones de equipos ───────────── */

export const Y_ENTREPLANTA = 3.2;

export const EQ = {
  hv511: [-2.35, 7.0, -0.6] as V3,
  hv512: [-1.15, 7.0, -1.65] as V3,
  rEsfera: 0.42,
  /** Condensador horizontal de haz tubular: centro de la carcasa de vidrio (de x = 0,33 a 3,33). */
  e521: [1.83, 7.25, -1.0] as V3,
  sg522: [0.85, 5.95, -0.35] as V3, // arriba del tubo de vidrio (baja 0,5 m)
  sg523: [2.95, 5.95, 0.35] as V3, // arriba (baja 0,75 m)
  d524: [2.95, 3.35, 0.35] as V3, // base del receptor de vidrio
  rD524: 0.48,
  hD524: 1.4,
  p531: [2.9, Y_ENTREPLANTA, -1.75] as V3,
  /** PPV de ácido acético, en el suelo, en la zona de materias primas (a la izquierda de la planta). */
  ibc: [-6.4, 0, 0.9] as V3,
  anhidrido: [-3.45, Y_ENTREPLANTA, -0.6] as V3,
  t541: [-3.3, 0, -1.6] as V3,
  rT541: 0.9,
  hT541: 2.0,
  fn551: [2.0, 0, 2.0] as V3,
  c552: [-2.0, 0, 2.0] as V3,
  bocaCarga: boca(340, 0.55),
  /** Mirilla de la tapa (visor de vidrio) y, a su lado, la luz de mirilla que alumbra dentro. */
  mirilla: boca(140, 0.72),
  luzMirilla: boca(176, 0.72),
  /** Palé de sacos de ácido salicílico, en el suelo, en la zona de materias primas. */
  palet: [-6.4, 0, 2.75] as V3,
  /** Plataforma de carga junto a la boca (centro de la chapa), sobre la entreplanta. Mira hacia el reactor (340°). */
  plataforma: [1.82 * Math.sin((340 * Math.PI) / 180), 4.45, 1.82 * Math.cos((340 * Math.PI) / 180)] as V3,
  motor: [0, yTapa, 0] as V3,
};

/** Condensador E-521: largo de la carcasa, radio, inclinación hacia la salida de condensado (rad) y bocas (x local). */
export const E521 = { largo: 3.0, r: 0.28, incl: 0.053, xVapor: -1.3, xSalida: 1.12, xVenteo: 1.25, xCabezal: 1.75 };

/** Punto del condensador a una x local (a lo largo del eje) y una altura sobre el eje. */
export function enE521(x: number, dy = 0): V3 {
  const c = EQ.e521;
  return [c[0] + x * Math.cos(E521.incl), c[1] - x * Math.sin(E521.incl) + dy, c[2]];
}

/** Goteo bajo las esferas: tramo de vidrio (arriba, abajo). */
export const GOTEO = {
  "HV-511": { top: [-2.35, 5.88, -0.6] as V3, bot: [-2.35, 5.55, -0.6] as V3 },
  "HV-512": { top: [-1.15, 6.0, -1.65] as V3, bot: [-1.15, 5.68, -1.65] as V3 },
};

const Z_RED = -2.7;
/** Redes de servicios en el fondo (alturas). */
export const RED = { n2: 8.55, vapor: 8.25, aguaIda: 7.95, aguaRet: 7.7, vacio: 7.42, ap: 7.18, z: Z_RED, x0: -4.3, x1: 4.3 };

/* ───────────── Tuberías ───────────── */

export type Servicio = "vapor" | "agua" | "n2" | "vacio" | "proceso" | "vaporProceso" | "condensado" | "suspension" | "aguasMadres";

export type Tubo = { id: string; lineas: LineaId[]; tipo: Servicio; pts: V3[]; r?: number };

const nV = (ang: number, r: number, alto = 0) => boca(ang, r, alto);
const n511 = nV(235, 0.6);
const n512 = nV(205, 0.62);
const nAc = nV(290, 0.6);
const nVap = nV(118, 0.6);
const nN2 = nV(160, 0.45);
const nRet: V3 = [0.85, yTapaEn(0.92), -0.35];

/**
 * Bocas de la tapa del R-501 a las que llegan tuberías, con su diámetro nominal (VE). Las usa el script de Blender
 * (scripts/blender) para poner en cada una su tubuladura con brida y abrazaderas.
 */
export const BOCAS_TAPA: { id: string; p: V3; dn: number }[] = [
  { id: "HV511", p: n511, dn: 50 },
  { id: "HV512", p: n512, dn: 50 },
  { id: "acetico", p: nAc, dn: 50 },
  { id: "vapores", p: nVap, dn: 150 },
  { id: "N2", p: nN2, dn: 25 },
  { id: "reflujo", p: nRet, dn: 50 },
];
// Bocas del condensador E-521: entrada de vapores (arriba, extremo alto), salida de condensado (abajo, extremo bajo),
// venteo y vacío (arriba, extremo bajo) y agua de torre por los cabezales (entra por el bajo, sale por el alto).
const eVap = enE521(E521.xVapor, E521.r + 0.1);
const eSal = enE521(E521.xSalida, -E521.r - 0.08);
const eVen = enE521(E521.xVenteo, E521.r + 0.06);
const eAguaIn = enE521(E521.xCabezal + 0.06, -0.1);
const eAguaOut = enE521(-E521.xCabezal - 0.06, 0.1);
/** Altura del reparto de condensado bajo el condensador. */
const Y_REPARTO = 6.3;

// Estación de servicios de la camisa (lado izquierdo, x = −1,8)
const XS = -1.8;

export const TUBOS: Tubo[] = [
  // Redes de servicios (se iluminan si alguna de sus líneas lleva algo)
  { id: "red-vapor", tipo: "vapor", lineas: ["VAPOR-CAMISA", "BYPASS-VAPOR"], pts: [[RED.x0, RED.vapor, Z_RED], [RED.x1, RED.vapor, Z_RED]], r: 0.06 },
  { id: "red-n2", tipo: "n2", lineas: ["N2-R501", "N2-CAMISA", "N2-HV511", "N2-HV512", "N2-FN551"], pts: [[RED.x0, RED.n2, Z_RED], [RED.x1, RED.n2, Z_RED]], r: 0.045 },
  { id: "red-agua-ida", tipo: "agua", lineas: ["AGUA-CAMISA", "AGUA-E521"], pts: [[RED.x0, RED.aguaIda, Z_RED], [RED.x1, RED.aguaIda, Z_RED]], r: 0.06 },
  { id: "red-agua-ret", tipo: "agua", lineas: ["CAMISA-RETORNO", "AGUA-E521"], pts: [[RED.x0, RED.aguaRet, Z_RED], [RED.x1, RED.aguaRet, Z_RED]], r: 0.06 },
  { id: "red-vacio", tipo: "vacio", lineas: ["R501-VACIO", "HV511-VACIO", "HV512-VACIO", "FN551-VACIO"], pts: [[RED.x0, RED.vacio, Z_RED], [RED.x1, RED.vacio, Z_RED]], r: 0.055 },
  { id: "red-ap", tipo: "agua", lineas: ["AP-HV512"], pts: [[RED.x0, RED.ap, Z_RED], [-0.6, RED.ap, Z_RED]], r: 0.035 },
  // Bomba de vacío a su red
  { id: "p531-red", tipo: "vacio", lineas: ["R501-VACIO", "HV511-VACIO", "HV512-VACIO", "FN551-VACIO"], pts: [[2.9, 3.75, -1.75], [2.9, 3.75, Z_RED], [2.9, RED.vacio, Z_RED]], r: 0.05 },

  // Carga de ácido acético desde el PPV: manguera de la lanza a la toma de carga y tubería fija hasta la boca del reactor
  { id: "PPV-R501-m", tipo: "proceso", lineas: ["IBC-R501"], pts: [[-6.4, 1.5, 0.9], [-6.4, 1.72, 0.9], [-6.0, 1.4, 1.0], [-5.5, 1.16, 1.12], [-5.08, 1.2, 1.2], [-5.0, 1.3, 1.2]], r: 0.03 },
  { id: "PPV-R501", tipo: "proceso", lineas: ["IBC-R501"], pts: [[-5.0, 1.3, 1.2], [-5.0, 5.9, 1.2], [-1.2, 5.9, 1.2], [-1.2, 5.9, nAc[2]], [nAc[0], 5.9, nAc[2]], nAc] },
  // Esferas: aspiración, vacío, N₂, venteo y bajante al reactor
  { id: "ANH-HV511", tipo: "proceso", lineas: ["ANH-HV511"], pts: [[-3.45, 4.2, -0.6], [-3.45, 7.78, -0.6], [-2.35, 7.78, -0.6], [-2.35, 7.5, -0.6]], r: 0.03 },
  { id: "HV511-VACIO", tipo: "vacio", lineas: ["HV511-VACIO"], pts: [[-2.35, 7.5, -0.6], [-2.35, 7.62, -0.6], [-2.35, 7.62, -1.05], [-2.35, RED.vacio, -1.05], [-2.35, RED.vacio, Z_RED]], r: 0.03 },
  { id: "N2-HV511", tipo: "n2", lineas: ["N2-HV511"], pts: [[-2.2, 7.5, -0.6], [-2.2, 7.9, -0.6], [-2.2, 7.9, Z_RED + 0.3], [-2.2, RED.n2, Z_RED + 0.3], [-2.2, RED.n2, Z_RED]], r: 0.025 },
  { id: "HV511-venteo", tipo: "n2", lineas: [], pts: [[-2.5, 7.5, -0.6], [-2.5, 7.66, -0.6], [-2.5, 7.66, -0.25], [-1.1, 7.66, -0.25], [-1.1, 7.66, -0.1], [-0.1, 7.66, -0.1]], r: 0.025 },
  { id: "HV511-R501", tipo: "proceso", lineas: ["HV511-R501"], pts: [[-2.35, 6.58, -0.6], [-2.35, 5.88, -0.6]], r: 0.035 },
  { id: "HV511-R501-b", tipo: "proceso", lineas: ["HV511-R501"], pts: [[-2.35, 5.55, -0.6], [-2.35, 5.4, -0.6], [n511[0], 5.4, n511[2]], n511], r: 0.035 },
  { id: "AP-HV512", tipo: "agua", lineas: ["AP-HV512"], pts: [[-0.85, RED.ap, Z_RED], [-0.85, 7.8, Z_RED], [-0.85, 7.8, -1.65], [-1.15, 7.8, -1.65], [-1.15, 7.5, -1.65]], r: 0.03 },
  { id: "HV512-VACIO", tipo: "vacio", lineas: ["HV512-VACIO"], pts: [[-1.15, 7.5, -1.65], [-1.15, 7.6, -1.65], [-1.15, 7.6, -2.05], [-1.15, RED.vacio, -2.05], [-1.15, RED.vacio, Z_RED]], r: 0.03 },
  { id: "N2-HV512", tipo: "n2", lineas: ["N2-HV512"], pts: [[-1.0, 7.5, -1.65], [-1.0, 7.95, -1.65], [-1.0, 7.95, Z_RED + 0.2], [-1.0, RED.n2, Z_RED + 0.2], [-1.0, RED.n2, Z_RED]], r: 0.025 },
  { id: "HV512-venteo", tipo: "n2", lineas: [], pts: [[-1.3, 7.5, -1.65], [-1.3, 7.66, -1.65], [-1.3, 7.66, -0.1]], r: 0.025 },
  { id: "HV512-R501", tipo: "agua", lineas: ["HV512-R501", "HV512-LAVADO"], pts: [[-1.15, 6.58, -1.65], [-1.15, 6.0, -1.65]], r: 0.035 },
  { id: "HV512-R501-b", tipo: "agua", lineas: ["HV512-R501"], pts: [[-1.15, 5.68, -1.65], [-1.15, 5.45, -1.65], [n512[0], 5.45, n512[2]], n512], r: 0.035 },
  { id: "HV512-LAVADO", tipo: "agua", lineas: ["HV512-LAVADO"], pts: [[-1.15, 6.35, -1.65], [-1.6, 6.35, -1.65], [-1.6, 0.25, -1.65], [-1.6, 0.25, 0.9], [2.0, 0.25, 0.9], [2.0, 0.25, 1.05]], r: 0.03 },
  { id: "HV512-LAVADO-C", tipo: "agua", lineas: ["HV512-LAVADO"], pts: [[-1.6, 0.25, 0.9], [-2.0, 0.25, 0.9], [-2.0, 0.25, 1.25]], r: 0.03 },

  // Cabeza: N₂, barrido de la boca, vapores al condensador, vacío y venteo
  { id: "N2-R501", tipo: "n2", lineas: ["N2-R501"], pts: [[0.15, RED.n2, Z_RED], [0.15, RED.n2, -0.42], [nN2[0], 8.0, nN2[2]], nN2], r: 0.03 },
  // Barrido de N₂ de la boca: rodea el motorreductor por la derecha y baja a la boca
  { id: "N2-boca", tipo: "n2", lineas: ["N2-R501"], pts: [[nN2[0], 6.6, nN2[2]], [0.55, 6.6, nN2[2]], [0.55, 6.6, EQ.bocaCarga[2]], [EQ.bocaCarga[0] + 0.3, 6.6, EQ.bocaCarga[2]], [EQ.bocaCarga[0] + 0.3, EQ.bocaCarga[1] + 0.18, EQ.bocaCarga[2]], [EQ.bocaCarga[0] + 0.25, EQ.bocaCarga[1] + 0.18, EQ.bocaCarga[2]]], r: 0.02 },
  { id: "R501-E521", tipo: "vaporProceso", lineas: ["R501-E521"], pts: [nVap, [nVap[0], 8.05, nVap[2]], [nVap[0], 8.05, EQ.e521[2]], [nVap[0], eVap[1], EQ.e521[2]]], r: 0.09 },
  { id: "E521-cabeza", tipo: "vaporProceso", lineas: ["R501-VACIO", "R501-VENTEO"], pts: [eVen, [eVen[0], 7.75, eVen[2]], [eVen[0], 7.75, -1.5]], r: 0.04 },
  { id: "R501-VENTEO", tipo: "n2", lineas: ["R501-VENTEO"], pts: [[eVen[0], 7.75, -1.5], [eVen[0], 8.85, -1.5]], r: 0.04 },
  { id: "R501-VACIO", tipo: "vacio", lineas: ["R501-VACIO"], pts: [[eVen[0], 7.75, -1.5], [eVen[0], 7.75, -2.05], [eVen[0], RED.vacio, -2.05], [eVen[0], RED.vacio, Z_RED]], r: 0.04 },
  // Agua de torre al condensador: entra por el cabezal bajo (lado de la salida) y sale por el alto (contracorriente)
  { id: "AGUA-E521", tipo: "agua", lineas: ["AGUA-E521"], pts: [[3.95, RED.aguaIda, Z_RED], [3.95, eAguaIn[1], Z_RED], [3.95, eAguaIn[1], EQ.e521[2]], eAguaIn], r: 0.035 },
  { id: "AGUA-E521-ret", tipo: "agua", lineas: ["AGUA-E521"], pts: [eAguaOut, [-0.2, eAguaOut[1], EQ.e521[2]], [-0.2, 7.85, EQ.e521[2]], [-0.2, 7.85, Z_RED], [-0.2, RED.aguaRet, Z_RED]], r: 0.035 },
  // Condensado: sale por abajo en el extremo bajo y se reparte a SG-522 (reflujo) y SG-523 (destilado)
  { id: "E521-salida", tipo: "condensado", lineas: ["E521-SG522", "E521-SG523"], pts: [eSal, [eSal[0], Y_REPARTO, eSal[2]]], r: 0.035 },
  { id: "E521-SG522", tipo: "condensado", lineas: ["E521-SG522"], pts: [[eSal[0], Y_REPARTO, eSal[2]], [0.85, Y_REPARTO, eSal[2]], [0.85, Y_REPARTO, -0.35], [0.85, 5.95, -0.35]], r: 0.035 },
  { id: "SG522-R501", tipo: "condensado", lineas: ["SG522-R501"], pts: [[0.85, 5.45, -0.35], nRet], r: 0.035 },
  { id: "E521-SG523", tipo: "condensado", lineas: ["E521-SG523"], pts: [[eSal[0], Y_REPARTO, eSal[2]], [2.95, Y_REPARTO, 0.35], [2.95, 5.95, 0.35]], r: 0.035 },
  { id: "SG523-D524", tipo: "condensado", lineas: ["SG523-D524"], pts: [[2.95, 5.2, 0.35], [2.95, 4.85, 0.35]], r: 0.035 },
  { id: "D524-RECUPERADO", tipo: "condensado", lineas: ["D524-RECUPERADO"], pts: [[2.95, 3.3, 0.35], [2.95, 3.45 - 0.25, 0.35], [3.8, 3.2, 0.35], [3.8, 3.2, -0.6], [4.3, 3.2, -0.6]], r: 0.035 },

  // Camisa: vapor (PCV-501, HV-505S y bypass HV-505Y)
  { id: "VAPOR-CAMISA", tipo: "vapor", lineas: ["VAPOR-CAMISA", "BYPASS-VAPOR"], pts: [[XS, RED.vapor, Z_RED], [XS, 4.75, Z_RED], [XS, 4.75, -0.4], [-1.25, 4.75, -0.4], [-1.25, 4.4, -0.4], [-1.12, 4.4, -0.4]], r: 0.05 },
  { id: "BYPASS-VAPOR", tipo: "vapor", lineas: ["BYPASS-VAPOR"], pts: [[XS, 4.75, -1.65], [XS, 5.1, -1.65], [XS, 5.1, -0.85], [XS, 4.75, -0.85]], r: 0.035 },
  // Agua de torre a la camisa: ida por abajo (TV-501, HV-505W) y retorno por arriba (HV-505R)
  { id: "AGUA-CAMISA", tipo: "agua", lineas: ["AGUA-CAMISA"], pts: [[-2.55, RED.aguaIda, Z_RED], [-2.55, 2.75, Z_RED], [-2.55, 2.75, 0.25], [-1.13, 2.75, 0.25]], r: 0.05 },
  { id: "CAMISA-RETORNO", tipo: "agua", lineas: ["CAMISA-RETORNO"], pts: [[-1.14, 4.3, 0.15], [-2.15, 4.3, 0.15], [-2.15, 4.3, Z_RED], [-2.15, RED.aguaRet, Z_RED]], r: 0.05 },
  // Purgador, drenaje, venteo y soplado de la camisa
  { id: "CONDENSADO", tipo: "condensado", lineas: ["CONDENSADO"], pts: [[-0.75, 2.42, -0.82], [-1.75, 2.42, -0.82], [-1.75, 1.6, -0.82]], r: 0.03 },
  { id: "CONDENSADO-bypass", tipo: "condensado", lineas: ["CONDENSADO"], pts: [[-1.15, 2.42, -0.82], [-1.15, 2.2, -0.82], [-1.75, 2.2, -0.82]], r: 0.022 },
  { id: "DRENAJE-CAMISA", tipo: "condensado", lineas: ["DRENAJE-CAMISA"], pts: [[-0.3, 2.3, -0.75], [-0.3, 1.55, -0.75]], r: 0.035 },
  { id: "camisa-venteo", tipo: "vapor", lineas: [], pts: [[-1.08, 4.45, 0.45], [-1.6, 4.45, 0.45], [-1.6, 5.05, 0.45]], r: 0.03 },
  { id: "N2-CAMISA", tipo: "n2", lineas: ["N2-CAMISA"], pts: [[-2.35, RED.n2, Z_RED], [-2.35, 4.55, Z_RED], [-2.35, 4.55, 0.75], [-0.98, 4.55, 0.75], [-0.98, 4.45, 0.75]], r: 0.025 },

  // Fondo del reactor y descargas
  { id: "R501-FONDO", tipo: "suspension", lineas: ["R501-FONDO"], pts: [[0, R.y0, 0], [0, 1.6, 0]], r: 0.06 },
  { id: "FONDO-FN551", tipo: "suspension", lineas: ["FONDO-FN551"], pts: [[0, 1.6, 0], [0, 1.6, 1.1], [1.55, 1.6, 1.1], [1.55, 1.6, 2.0], [1.55, 1.95, 2.0]], r: 0.06 },
  { id: "FONDO-C552", tipo: "suspension", lineas: ["FONDO-C552"], pts: [[0, 1.6, 1.1], [-2.0, 1.6, 1.1], [-2.0, 1.6, 1.6], [-2.0, 1.45, 1.6]], r: 0.06 },
  { id: "FONDO-T541", tipo: "suspension", lineas: ["FONDO-T541"], pts: [[0, 1.6, 0], [0, 1.6, -1.6], [-3.3, 1.6, -1.6], [-3.3, 2.15, -1.6]], r: 0.05 },
  { id: "FN551-T541", tipo: "aguasMadres", lineas: ["FN551-T541"], pts: [[2.0, 0.42, 2.0], [2.0, 0.12, 2.0], [2.0, 0.12, -2.2], [-3.3, 0.12, -2.2], [-3.3, 0.12, -1.6]], r: 0.04 },
  { id: "C552-T541", tipo: "aguasMadres", lineas: ["C552-T541"], pts: [[-2.0, 0.25, 2.0], [-2.0, 0.08, 2.0], [-2.0, 0.08, -0.3], [-3.3, 0.08, -0.3], [-3.3, 0.08, -0.7]], r: 0.04 },
  { id: "C552-FN551", tipo: "suspension", lineas: ["C552-FN551"], pts: [[-1.35, 0.9, 2.3], [-0.5, 0.9, 2.6], [1.25, 1.2, 2.6], [1.3, 1.5, 2.3]], r: 0.07 },
  { id: "N2-FN551", tipo: "n2", lineas: ["N2-FN551"], pts: [[3.95, RED.n2, Z_RED], [3.95, 2.25, Z_RED], [3.95, 2.25, 2.0], [2.45, 2.25, 2.0], [2.45, 1.85, 2.0]], r: 0.03 },
  { id: "FN551-VACIO", tipo: "vacio", lineas: ["FN551-VACIO"], pts: [[2.25, 1.85, 1.55], [2.25, 2.4, 1.55], [3.7, 2.4, 1.55], [3.7, 2.4, Z_RED], [3.7, RED.vacio, Z_RED]], r: 0.035 },
  { id: "FN551-venteo", tipo: "n2", lineas: [], pts: [[1.75, 1.85, 2.45], [1.75, 2.45, 2.45]], r: 0.03 },
  { id: "FN551-ENVASADO", tipo: "suspension", lineas: ["FN551-ENVASADO"], pts: [[2.85, 0.9, 2.0], [3.2, 0.9, 2.0], [3.2, 0.65, 2.0]], r: 0.06 },
];

/* ───────────── Válvulas ───────────── */

export type TipoMando = "volante" | "reguladora";
export type Valvula3D = { id: ValvulaId | ReguladoraId; p: V3; /** Dirección del vástago (hacia donde mira el volante). */ v: V3; tipo: TipoMando };

const up: V3 = [0, 1, 0];
const fr: V3 = [0, 0, 1];
const iz: V3 = [-1, 0, 0];
const de: V3 = [1, 0, 0];

export const VALVULAS_3D: Valvula3D[] = [
  // Reactor
  { id: "HV-503", p: [-1.6, 5.9, 1.2], v: up, tipo: "volante" },
  { id: "HV-501N", p: [nN2[0], 7.2, nN2[2]], v: fr, tipo: "volante" },
  { id: "HV-501B", p: [0.55, 6.6, (nN2[2] + EQ.bocaCarga[2]) / 2], v: de, tipo: "volante" },
  { id: "HV-531", p: [3.08, 7.75, -1.8], v: de, tipo: "volante" },
  { id: "HV-532", p: [3.08, 8.3, -1.5], v: fr, tipo: "volante" },
  { id: "HV-506", p: [0, 1.95, 0], v: fr, tipo: "volante" },
  // Esferas
  { id: "HV-511A", p: [-2.9, 7.78, -0.6], v: up, tipo: "volante" },
  { id: "HV-511P", p: [-2.35, 7.62, -0.85], v: up, tipo: "volante" },
  { id: "HV-511N", p: [-2.2, 7.9, -1.0], v: up, tipo: "volante" },
  { id: "HV-511V", p: [-1.8, 7.66, -0.25], v: up, tipo: "volante" },
  { id: "HV-511F", p: [-2.35, 6.4, -0.6], v: fr, tipo: "volante" },
  { id: "FV-511", p: [-2.35, 6.08, -0.6], v: fr, tipo: "reguladora" },
  { id: "HV-512A", p: [-0.85, 7.8, -2.2], v: up, tipo: "volante" },
  { id: "HV-512P", p: [-1.15, 7.6, -1.9], v: up, tipo: "volante" },
  { id: "HV-512N", p: [-1.0, 7.95, -2.1], v: up, tipo: "volante" },
  { id: "HV-512V", p: [-1.3, 7.66, -1.1], v: up, tipo: "volante" },
  { id: "HV-512F", p: [-1.15, 6.18, -1.65], v: fr, tipo: "volante" },
  { id: "HV-512L", p: [-1.6, 5.8, -1.65], v: fr, tipo: "volante" },
  // Condensador y receptor
  { id: "HV-521", p: [3.95, 7.06, -1.95], v: up, tipo: "volante" },
  { id: "HV-522", p: [1.6, 6.3, -1.0], v: fr, tipo: "volante" },
  { id: "HV-523", p: [2.95, 6.3, -0.35], v: de, tipo: "volante" },
  { id: "HV-524F", p: [3.5, 3.22, 0.35], v: fr, tipo: "volante" },
  // Camisa
  { id: "PCV-501", p: [XS, 4.75, -1.25], v: up, tipo: "reguladora" },
  { id: "HV-505S", p: [XS, 4.75, -0.6], v: iz, tipo: "volante" },
  { id: "HV-505Y", p: [XS, 5.1, -1.25], v: up, tipo: "volante" },
  { id: "TV-501", p: [-2.55, 2.75, -0.6], v: up, tipo: "reguladora" },
  { id: "HV-505W", p: [-1.85, 2.75, 0.25], v: fr, tipo: "volante" },
  { id: "HV-505R", p: [-1.75, 4.3, 0.15], v: fr, tipo: "volante" },
  { id: "HV-505T", p: [-1.45, 2.42, -0.82], v: up, tipo: "volante" },
  { id: "HV-505C", p: [-1.45, 2.2, -0.82], v: fr, tipo: "volante" },
  { id: "HV-505D", p: [-0.3, 1.85, -0.75], v: iz, tipo: "volante" },
  { id: "HV-505E", p: [-1.6, 4.8, 0.45], v: fr, tipo: "volante" },
  { id: "HV-505N", p: [-1.7, 4.55, 0.75], v: up, tipo: "volante" },
  // Descarga y aislamiento
  { id: "HV-551", p: [1.0, 1.6, 1.1], v: up, tipo: "volante" },
  { id: "HV-552", p: [-1.0, 1.6, 1.1], v: up, tipo: "volante" },
  { id: "HV-541", p: [-1.8, 1.6, -1.6], v: up, tipo: "volante" },
  { id: "HV-551N", p: [3.2, 2.25, 2.0], v: up, tipo: "volante" },
  { id: "HV-551V", p: [1.75, 2.2, 2.45], v: fr, tipo: "volante" },
  { id: "HV-551P", p: [2.9, 2.4, 1.55], v: up, tipo: "volante" },
  { id: "HV-551F", p: [2.0, 0.28, 2.0], v: fr, tipo: "volante" },
  { id: "HV-551L", p: [1.4, 0.25, 0.9], v: up, tipo: "volante" },
  { id: "HV-551D", p: [3.05, 0.9, 2.0], v: up, tipo: "volante" },
  { id: "HV-552L", p: [-2.0, 0.25, 1.05], v: de, tipo: "volante" },
];

export const POS_VALVULA: Record<string, V3> = Object.fromEntries(VALVULAS_3D.map((v) => [v.id, v.p]));

/** Dónde está cada cosa que se puede señalar (equipos, válvulas, instrumentos). */
export const POS: Record<string, V3> = {
  ...POS_VALVULA,
  "R-501": [0, 3.9, 0],
  "M-501": [0, yTapa + 0.6, 0],
  boca: [EQ.bocaCarga[0], EQ.bocaCarga[1] + 0.3, EQ.bocaCarga[2]],
  camisa: [-1.5, 3.6, -0.2],
  mirilla: [EQ.mirilla[0], EQ.mirilla[1] + 0.2, EQ.mirilla[2]],
  palet: [EQ.palet[0], EQ.palet[1] + 0.55, EQ.palet[2]],
  plataforma: [EQ.plataforma[0], EQ.plataforma[1] + 0.1, EQ.plataforma[2]],
  bidones: [3.8, 0.7, 3.1],
  fondo: [0, 1.9, 0.3],
  "HV-511": EQ.hv511,
  "HV-512": EQ.hv512,
  "E-521": EQ.e521,
  "SG-522": [0.85, 5.7, -0.35],
  "SG-523": [2.95, 5.55, 0.35],
  "D-524": [2.95, 4.1, 0.35],
  "P-531": [2.9, 3.6, -1.75],
  IBC: [EQ.ibc[0], 0.75, EQ.ibc[2]],
  ANH: [-3.45, 3.7, -0.6],
  "T-541": [-3.3, 1.2, -1.6],
  "FN-551": [2.0, 1.9, 2.0],
  "C-552": [-2.0, 0.9, 2.0],
  servicios: [-3.6, 8.0, Z_RED],
  "PI-501": [nVap[0], 6.2, nVap[2]],
  "TI-501": [0, 3.4, 0],
  "TI-551": [2.0, 1.1, 2.0],
};

/* ───────────── Cámara ───────────── */

export type Vista = { pos: V3; mira: V3 };

export const VISTA_GENERAL: Vista = { pos: [8.6, 7.4, 11.6], mira: [0, 4.1, -0.2] };

export const VISTA_PASO: Record<PasoId, Vista> = {
  previas: VISTA_GENERAL,
  inertizacion: { pos: [6.8, 8.2, 8.2], mira: [0.9, 5.6, -0.6] },
  cargaAcetico: { pos: [1.2, 7.6, 10.8], mira: [-3.4, 3.3, 0.8] },
  cargaSolido: { pos: [0.6, 8.6, 10.8], mira: [-3.0, 3.4, 1.3] },
  calentar: { pos: [-5.8, 5.9, 7.6], mira: [-1.3, 3.8, -0.1] },
  prepararHV511: { pos: [1.2, 8.8, 6.4], mira: [-2.2, 6.9, -0.7] },
  adicion: { pos: [2.2, 7.6, 9.0], mira: [-1.2, 5.3, -0.6] },
  postreaccion: { pos: [6.0, 8.6, 7.4], mira: [1.3, 6.2, -0.6] },
  ipc: { pos: [5.6, 5.8, 7.6], mira: [0, 4.0, 0] },
  destilacion: { pos: [7.4, 7.8, 6.6], mira: [2.0, 5.6, -0.4] },
  prepararHV512: { pos: [2.4, 8.8, 5.8], mira: [-1.1, 7.0, -1.5] },
  antidisolvente: { pos: [3.8, 7.6, 7.4], mira: [-0.6, 5.6, -0.6] },
  cristalizacion: { pos: [3.4, 5.6, 7.0], mira: [-0.4, 3.9, -0.2] },
  prepararAislamiento: { pos: [6.4, 4.4, 8.6], mira: [1.4, 1.3, 1.6] },
  descarga: { pos: [4.9, 3.6, 7.6], mira: [1.0, 1.8, 1.4] },
  lavadoSecado: { pos: [4.8, 2.4, 5.6], mira: [1.7, 1.0, 1.9] },
  envasado: { pos: [6.2, 3.1, 6.8], mira: [2.6, 1.0, 2.2] },
  limpieza: VISTA_GENERAL,
};

/** Vista que encuadra un objeto: desde delante a la derecha, a unos 5 m. */
export function vistaDe(id: string): Vista | null {
  const p = POS[id];
  if (!p) return null;
  const lejos = id === "R-501" || id === "camisa" ? 7 : id === "servicios" ? 8 : 4.2;
  const lado = p[0] < -1 ? -0.55 : 0.55;
  // Lo que está debajo de la entreplanta (de chapa, no deja ver a través) se mira desde debajo de ella
  const bajoChapa = p[1] < Y_ENTREPLANTA && Math.abs(p[0]) < 4.4 && p[2] > -2.45 && p[2] < 2.4;
  const y = bajoChapa ? Math.min(p[1] + lejos * 0.45, Y_ENTREPLANTA - 0.25) : p[1] + lejos * 0.45;
  return { pos: [p[0] + lado * lejos, y, p[2] + lejos * 0.85], mira: p };
}
