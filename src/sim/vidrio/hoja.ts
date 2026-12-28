// Planta de vidrio (simulador v3): hoja de producción (batch record) y revisión de calidad. El lote de AAS tiene 18 pasos;
// el de paracetamol, 16 (sin destilación ni antidisolvente).
// Cada casilla guarda lo que se escribió, la hora y lo que marcaba la planta al escribirlo: así se comprueba la
// exactitud, que sea contemporáneo y que no se anote algo que no ha pasado (ALCOA+).

import { fmt, fmtHora, kg } from "./materia";
import { P } from "./parametros";
import { infoAveria } from "./averias";
import { pasosDe } from "./pasos";
import { o2FN, o2R, vol } from "./nucleo";
import { PRODUCTOS, producto, teorico } from "./productos";
import type { PasoId, ProductoId, State } from "./tipos";

export type Campo = {
  id: string;
  paso: PasoId;
  label: string;
  unidad?: string;
  tipo: "numero" | "hora" | "opcion" | "texto";
  opciones?: string[];
  /** Especificación (para la pantalla). */
  spec?: string;
  min?: number;
  max?: number;
  /** En una casilla de opción, la respuesta conforme. */
  conforme?: string;
  /** Valor real en el momento de anotar. */
  real?: (s: State) => number | string | null;
  tol?: number;
  /** Cuándo ocurrió lo que se anota. */
  cuando?: (s: State) => number | null;
  /** Dónde se lee. */
  donde?: string;
  /** Casilla que puede quedar vacía. */
  opcional?: boolean;
};

/** Rendimiento teórico del lote de AAS: 220 kg de ácido salicílico (1593 mol) → 287,0 kg de AAS. El del lote de
 * paracetamol (200 kg de 4-aminofenol, 1833 mol → 277,0 kg) lo da `teorico(s)`. */
export const TEORICO = teorico({ producto: "aas" });

const SI_NO = ["Sí", "No"];
/** Límites de la SOP ficticia ajustados con el lote bueno del operador automático (VE). */
const DEST_NIVEL = [665, 705] as const;
const ANTI_LITROS = [15, 45] as const;
const REND_MIN = PRODUCTOS.aas.rendMin;
const muestra = (s: State, que: "ipc" | "lod") => [...s.muestras].reverse().find((m) => m.que === que && m.listo <= s.t) ?? null;
const r = (s: State) => s.registros;

export const CAMPOS: readonly Campo[] = [
  // 1
  { id: "previas.limpio", paso: "previas", label: "Reactor con etiqueta «Limpio»", tipo: "opcion", opciones: SI_NO, conforme: "Sí", real: (s) => (s.etiqueta === "Limpio" ? "Sí" : "No"), donde: "Etiqueta del reactor" },
  { id: "previas.vidrio", paso: "previas", label: "Vidrio sin daños visibles (mirilla)", tipo: "opcion", opciones: SI_NO, conforme: "Sí", real: (s) => (s.interno.inspeccionInicial !== undefined ? (s.vidrioPendiente ? "No" : "Sí") : null), cuando: (s) => s.interno.inspeccionInicial ?? null, donde: "Inspección por la mirilla" },
  { id: "previas.fondo", paso: "previas", label: "Válvula de fondo HV-506 cerrada", tipo: "opcion", opciones: SI_NO, conforme: "Sí", real: (s) => (s.valvulas["HV-506"].pos < 1 ? "Sí" : "No"), donde: "HV-506" },
  { id: "previas.d524", paso: "previas", label: "Nivel de D-524", unidad: "L", tipo: "numero", max: 20, spec: "≤ 20 L", real: (s) => vol(s, "D-524"), tol: 5, donde: "LI-524" },
  { id: "previas.t541", paso: "previas", label: "Nivel de T-541", unidad: "L", tipo: "numero", max: 2000, spec: "≤ 2000 L", real: (s) => vol(s, "T-541"), tol: 20, donde: "LI-541" },
  // 2
  { id: "inert.ciclos", paso: "inertizacion", label: "Ciclos de vacío y N₂", tipo: "numero", min: 3, spec: "3", real: (s) => r(s).minPresionCiclos.length, tol: 0 },
  { id: "inert.pmin", paso: "inertizacion", label: "Peor fondo de vacío de los ciclos", unidad: "bar g", tipo: "numero", max: -0.9, spec: "≤ −0,90", real: (s) => (r(s).minPresionCiclos.length ? Math.max(...r(s).minPresionCiclos) / 1000 - P.pAtm : null), tol: 0.01, donde: "PI-501" },
  { id: "inert.o2", paso: "inertizacion", label: "O₂ final", unidad: "%", tipo: "numero", max: P.o2Max, spec: "< 2,0", real: (s) => o2R(s), tol: 0.3, donde: "AI-501" },
  // 3
  { id: "acetico.ini", paso: "cargaAcetico", label: "Hora de inicio de la carga", tipo: "hora", real: (s) => r(s).iniCargaAcetico, cuando: (s) => r(s).iniCargaAcetico, tol: 300 },
  { id: "acetico.fin", paso: "cargaAcetico", label: "Hora de fin de la carga", tipo: "hora", real: (s) => r(s).finCargaAcetico, cuando: (s) => r(s).finCargaAcetico, tol: 300 },
  { id: "acetico.litros", paso: "cargaAcetico", label: "Ácido acético cargado (FQ-503)", unidad: "L", tipo: "numero", min: 645, max: 655, spec: "645–655", real: (s) => s.fq503, tol: 5, donde: "FQ-503" },
  { id: "acetico.pinza", paso: "cargaAcetico", label: "Pinza de tierra del PPV conectada", tipo: "opcion", opciones: SI_NO, conforme: "Sí", real: (s) => (r(s).sinPinza > 0 ? "No" : "Sí") },
  // 4
  { id: "solido.sacos", paso: "cargaSolido", label: "Sacos de ácido salicílico cargados", tipo: "numero", min: 11, max: 11, spec: "11", real: (s) => r(s).sacos, tol: 0 },
  { id: "solido.kg", paso: "cargaSolido", label: "Ácido salicílico cargado", unidad: "kg", tipo: "numero", min: 220, max: 220, spec: "220", real: (s) => r(s).sacos * producto(s).mp.saco, tol: 0.5 },
  { id: "solido.lote", paso: "cargaSolido", label: "Lote del ácido salicílico (etiqueta del saco)", tipo: "texto", real: () => "SAL-2611-04" },
  { id: "solido.o2max", paso: "cargaSolido", label: "O₂ máximo con la boca abierta", unidad: "%", tipo: "numero", max: P.o2MaxBoca, spec: "≤ 8", real: (s) => r(s).o2MaxBoca, tol: 0.5, donde: "AI-501" },
  { id: "solido.o2", paso: "cargaSolido", label: "O₂ tras reinertizar", unidad: "%", tipo: "numero", max: P.o2Max, spec: "< 2,0", real: (s) => o2R(s), tol: 0.3, donde: "AI-501" },
  // 5
  { id: "cal.rpm", paso: "calentar", label: "Velocidad del agitador", unidad: "rpm", tipo: "numero", min: 55, max: 65, spec: "55–65", real: (s) => s.agitador.rpm, tol: 3, donde: "SI-501" },
  { id: "cal.pvap", paso: "calentar", label: "Presión máxima de vapor", unidad: "bar g", tipo: "numero", max: 3, spec: "≤ 3,0", real: (s) => r(s).presVaporMax, tol: 0.15, donde: "PI-501J" },
  { id: "cal.hora60", paso: "calentar", label: "Hora a 60 °C", tipo: "hora", real: (s) => r(s).hora60, cuando: (s) => r(s).hora60, tol: 300 },
  { id: "cal.disuelto", paso: "calentar", label: "Sólido disuelto (mirilla clara)", tipo: "opcion", opciones: SI_NO, conforme: "Sí", real: (s) => (s.rec["R-501"].m.salicilicoS < 1 ? "Sí" : "No"), donde: "Mirilla" },
  // 6
  { id: "hv511.litros", paso: "prepararHV511", label: "Graduación de HV-511 (anhídrido acético)", unidad: "L", tipo: "numero", min: 175, max: 185, spec: "175–185", real: (s) => vol(s, "HV-511"), tol: 3, donde: "LI-511" },
  // 7
  { id: "ad.ini", paso: "adicion", label: "Hora de inicio de la adición", tipo: "hora", real: (s) => r(s).iniAdicion, cuando: (s) => r(s).iniAdicion, tol: 300 },
  { id: "ad.fin", paso: "adicion", label: "Hora de fin de la adición", tipo: "hora", real: (s) => r(s).finAdicion, cuando: (s) => r(s).finAdicion, tol: 300 },
  { id: "ad.min", paso: "adicion", label: "Duración de la adición", unidad: "min", tipo: "numero", min: 60, spec: "≥ 60", real: (s) => (r(s).finAdicion !== null && r(s).iniAdicion !== null ? ((r(s).finAdicion as number) - (r(s).iniAdicion as number)) / 60 : null), tol: 2 },
  { id: "ad.tmax", paso: "adicion", label: "Temperatura máxima de la masa", unidad: "°C", tipo: "numero", min: 60, max: 65, spec: "60–65", real: (s) => r(s).tMaxAdicion, tol: 0.5, donde: "TI-501" },
  // 8
  { id: "post.t", paso: "postreaccion", label: "Temperatura máxima de la postreacción", unidad: "°C", tipo: "numero", min: 78, max: 85, spec: "78–85", real: (s) => r(s).tPost, tol: 0.5, donde: "TI-501" },
  { id: "post.min", paso: "postreaccion", label: "Tiempo a 78 °C o más", unidad: "min", tipo: "numero", min: 60, spec: "≥ 60", real: (s) => r(s).tiempoPost / 60, tol: 3, donde: "TI-501" },
  // 9
  { id: "ipc.hora", paso: "ipc", label: "Hora de la muestra", tipo: "hora", real: (s) => s.muestras.find((m) => m.que === "ipc")?.t ?? null, cuando: (s) => s.muestras.find((m) => m.que === "ipc")?.t ?? null, tol: 300 },
  { id: "ipc.salicilico", paso: "ipc", label: "Ácido salicílico (HPLC, % de área)", unidad: "%", tipo: "numero", max: 0.5, spec: "≤ 0,5", real: (s) => muestra(s, "ipc")?.valor ?? null, cuando: (s) => muestra(s, "ipc")?.listo ?? null, tol: 0.02, donde: "Resultado del laboratorio" },
  // 10
  { id: "dest.p", paso: "destilacion", label: "Vacío durante la destilación (el más bajo)", unidad: "bar g", tipo: "numero", max: -0.75, spec: "≤ −0,75", real: (s) => { const p = r(s).pMinDest; return p === null ? null : p / 1000 - P.pAtm; }, tol: 0.01, donde: "PI-501" },
  { id: "dest.tmax", paso: "destilacion", label: "Temperatura máxima de la masa destilando (pasados 10 min)", unidad: "°C", tipo: "numero", max: 75, spec: "≤ 75", real: (s) => r(s).tMaxDest, tol: 0.5, donde: "TI-501" },
  { id: "dest.litros", paso: "destilacion", label: "Ácido acético destilado (D-524)", unidad: "L", tipo: "numero", min: 290, max: 310, spec: "290–310", real: (s) => r(s).destilado, tol: 5, donde: "LI-524" },
  { id: "dest.nivel", paso: "destilacion", label: "Nivel final del reactor", unidad: "L", tipo: "numero", min: DEST_NIVEL[0], max: DEST_NIVEL[1], spec: `${DEST_NIVEL[0]}–${DEST_NIVEL[1]}`, real: (s) => r(s).volFinalDest, tol: 10, donde: "LI-501" },
  // 11
  { id: "hv512.litros", paso: "prepararHV512", label: "Graduación de HV-512", unidad: "L", tipo: "numero", min: 185, max: 195, spec: "185–195", real: (s) => vol(s, "HV-512"), tol: 3, donde: "LI-512" },
  // 12
  { id: "anti.tmax", paso: "antidisolvente", label: "Temperatura máxima con la primera agua", unidad: "°C", tipo: "numero", max: 62, spec: "≤ 62", real: (s) => r(s).tMaxAgua, tol: 0.5, donde: "TI-501" },
  { id: "anti.litros", paso: "antidisolvente", label: "Agua hasta la turbidez", unidad: "L", tipo: "numero", min: ANTI_LITROS[0], max: ANTI_LITROS[1], spec: `${ANTI_LITROS[0]}–${ANTI_LITROS[1]}`, real: (s) => r(s).litrosAguaTurbidez, tol: 3, donde: "LI-512" },
  { id: "anti.t", paso: "antidisolvente", label: "Temperatura de siembra", unidad: "°C", tipo: "numero", min: 55, max: 62, spec: "55–62", real: (s) => r(s).siembra?.T ?? null, tol: 0.5, donde: "TI-501" },
  { id: "anti.semilla", paso: "antidisolvente", label: "Semilla de AAS", unidad: "kg", tipo: "numero", min: 1.4, max: 1.6, spec: "1,4–1,6", real: (s) => r(s).siembra?.kg ?? null, tol: 0.05 },
  { id: "anti.hora", paso: "antidisolvente", label: "Hora de la siembra", tipo: "hora", real: (s) => r(s).siembra?.t ?? null, cuando: (s) => r(s).siembra?.t ?? null, tol: 300 },
  // 13
  { id: "crist.ini", paso: "cristalizacion", label: "Hora de inicio del enfriamiento", tipo: "hora", real: (s) => r(s).iniEnfriamiento, cuando: (s) => r(s).iniEnfriamiento, tol: 300 },
  { id: "crist.rampa", paso: "cristalizacion", label: "Rampa máxima (tramos de 15 min)", unidad: "°C/h", tipo: "numero", max: 10, spec: "≤ 10", real: (s) => r(s).rampaMax, tol: 0.5 },
  { id: "crist.hora30", paso: "cristalizacion", label: "Hora a 30 °C", tipo: "hora", real: (s) => r(s).hora30, cuando: (s) => r(s).hora30, tol: 300 },
  { id: "crist.tfin", paso: "cristalizacion", label: "Temperatura al terminar el mantenimiento", unidad: "°C", tipo: "numero", min: 25, max: 30.5, spec: "25–30,5", real: (s) => s.rec["R-501"].T, tol: 0.5, donde: "TI-501" },
  // 14
  { id: "ais.destino", paso: "prepararAislamiento", label: "Destino de la suspensión", tipo: "opcion", opciones: ["FN-551", "C-552"], real: (s) => s.destinoHoja },
  { id: "ais.o2", paso: "prepararAislamiento", label: "O₂ en el FN-551", unidad: "%", tipo: "numero", max: P.o2Max, spec: "< 2,0", real: (s) => o2FN(s), tol: 0.3, donde: "AI-551" },
  // 15
  { id: "desc.ini", paso: "descarga", label: "Hora de inicio de la descarga", tipo: "hora", real: (s) => r(s).iniDescarga, cuando: (s) => r(s).iniDescarga, tol: 300 },
  { id: "desc.fin", paso: "descarga", label: "Hora de reactor vacío", tipo: "hora", real: (s) => r(s).finDescarga, cuando: (s) => r(s).finDescarga, tol: 300 },
  { id: "desc.t541", paso: "descarga", label: "Nivel de T-541", unidad: "L", tipo: "numero", real: (s) => vol(s, "T-541"), tol: 20, donde: "LI-541" },
  // 16
  { id: "sec.lavado", paso: "lavadoSecado", label: "Agua de lavado de la torta", unidad: "kg", tipo: "numero", min: 290, max: 310, spec: "290–310", real: (s) => r(s).lavadoKg, tol: 5, donde: "LI-512" },
  { id: "sec.tmax", paso: "lavadoSecado", label: "Temperatura máxima del producto", unidad: "°C", tipo: "numero", max: P.tProductoMax, spec: "≤ 55", real: (s) => r(s).tProductoMax, tol: 0.5, donde: "TI-551" },
  { id: "sec.lod", paso: "lavadoSecado", label: "Pérdida por secado (LOD)", unidad: "%", tipo: "numero", max: 0.5, spec: "≤ 0,5", real: (s) => muestra(s, "lod")?.valor ?? null, cuando: (s) => muestra(s, "lod")?.listo ?? null, tol: 0.03, donde: "Resultado del laboratorio" },
  // 17
  { id: "env.kg", paso: "envasado", label: "Producto envasado", unidad: "kg", tipo: "numero", real: (s) => s.envasado.kg, tol: 0.5, donde: "Báscula" },
  { id: "env.bidones", paso: "envasado", label: "Bidones", tipo: "numero", real: (s) => s.envasado.bidones.length, tol: 0 },
  { id: "env.rend", paso: "envasado", label: "Rendimiento", unidad: "%", tipo: "numero", min: REND_MIN, spec: `≥ ${REND_MIN}`, real: (s) => (s.envasado.kg / teorico(s)) * 100, tol: 0.5 },
  // 18
  { id: "limp.litros", paso: "limpieza", label: "Ácido acético de limpieza (FQ-503)", unidad: "L", tipo: "numero", min: 790, max: 810, spec: "790–810", real: (s) => r(s).limpiezaL, tol: 5, donde: "FQ-503" },
  { id: "limp.reflujo", paso: "limpieza", label: "Reflujo de limpieza", unidad: "min", tipo: "numero", min: 30, spec: "≥ 30", real: (s) => r(s).reflujoLimpieza / 60, tol: 3 },
  { id: "limp.vidrio", paso: "limpieza", label: "Inspección del vidrio", tipo: "opcion", opciones: ["Sin daños", "Daño visible"], conforme: "Sin daños", real: (s) => (r(s).inspeccionVidrio === null ? null : r(s).inspeccionVidrio === "ok" && !s.vidrioPendiente ? "Sin daños" : "Daño visible"), donde: "Mirilla" },
  { id: "limp.etiqueta", paso: "limpieza", label: "Etiqueta del reactor", tipo: "opcion", opciones: ["Limpio", "Fuera de servicio"], real: (s) => s.etiqueta },
  { id: "incidencias", paso: "limpieza", label: "Incidencias del lote", tipo: "texto", opcional: true },
];

/** Casillas del lote de paracetamol que cambian respecto a las del AAS (el resto, igual; VE salvo lo que se dice). */
const CAMBIOS_PCM: Record<string, Partial<Campo>> = {
  "acetico.ini": { label: "Hora de inicio de la carga de agua" },
  "acetico.fin": { label: "Hora de fin de la carga de agua" },
  "acetico.litros": { label: "Agua purificada cargada (FQ-503)", min: 795, max: 805, spec: "795–805" },
  "solido.sacos": { label: "Sacos de 4-aminofenol cargados", min: P.sacosAminofenol, max: P.sacosAminofenol, spec: String(P.sacosAminofenol) },
  "solido.kg": { label: "4-Aminofenol cargado", min: 200, max: 200, spec: "200" },
  "solido.lote": { label: "Lote del 4-aminofenol (etiqueta del saco)", real: () => PRODUCTOS.paracetamol.mp.loteEtiqueta },
  "cal.hora60": { label: "Hora a 50 °C" },
  "hv511.litros": { min: 186, max: 194, spec: "186–194" },
  "ad.tmax": { min: 55, max: 60, spec: "55–60" },
  "post.t": { label: "Temperatura máxima del mantenimiento", min: 55, max: 60, spec: "55–60" },
  "post.min": { label: "Tiempo a 55 °C o más" },
  "ipc.salicilico": { label: "4-Aminofenol (HPLC, % de área)", max: P.ipcAminofenolMax, spec: `≤ ${fmt(P.ipcAminofenolMax, 1)}` },
  "hv512.litros": { label: "Graduación de HV-512 (agua de aclarado y lavado)" },
  "limp.litros": { label: "Agua purificada de limpieza (FQ-503)" },
};
/** Casillas que no tiene el lote de paracetamol: el agua no necesita pinza de tierra y el 4-aminofenol no se disuelve
 * entero al calentar (se queda en suspensión y se va disolviendo al reaccionar). */
const SIN_PCM = new Set(["acetico.pinza", "cal.disuelto"]);

const CAMPOS_PCM: readonly Campo[] = CAMPOS.filter((c) => PRODUCTOS.paracetamol.pasos.includes(c.paso) && !SIN_PCM.has(c.id)).map((c) => ({ ...c, ...(CAMBIOS_PCM[c.id] ?? {}) }));

/** Casillas de la hoja del lote. */
export const camposLote = (prod: ProductoId | Pick<State, "producto">): readonly Campo[] =>
  (typeof prod === "string" ? prod : producto(prod).id) === "paracetamol" ? CAMPOS_PCM : CAMPOS;

/** Pasos que necesitan la verificación de un segundo operador. */
export const VERIFICACION: readonly PasoId[] = ["cargaAcetico", "cargaSolido", "prepararHV511", "adicion", "lavadoSecado", "envasado"];

/** Casillas de un paso (del lote de AAS si no se dice el producto). */
export const camposDe = (paso: PasoId, prod: ProductoId | Pick<State, "producto"> = "aas") => camposLote(prod).filter((c) => c.paso === paso);

export function parseNum(v: string): number | null {
  const n = Number(v.replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", "."));
  return v.trim() !== "" && Number.isFinite(n) ? n : null;
}

/** «hh:mm» → segundos de planta (el lote empieza a las 06:00 y puede pasar de medianoche). */
export function parseHora(v: string, cerca = 0): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  let min = Number(m[1]) * 60 + Number(m[2]) - P.hora0 / 60;
  if (min < 0) min += 24 * 60;
  let t = min * 60;
  while (t + 12 * 3600 < cerca) t += 24 * 3600;
  return t;
}

/** Anota una casilla (la guarda con la hora y lo que marcaba la planta). */
export function anotar(s: State, id: string, valor: string): string | null {
  const c = camposLote(s).find((x) => x.id === id);
  if (!c) return `No hay ninguna casilla «${id}» en la hoja.`;
  if (s.hoja.firmas[c.paso] !== undefined) return "Ese paso ya está firmado: una corrección se hace con una nota de incidencia, no reescribiendo.";
  s.hoja.entradas[id] = { valor, t: s.t, real: c.real ? c.real(s) : null, cuando: c.cuando ? c.cuando(s) : null };
  return null;
}

/** Lo que anotaría un operador cuidadoso ahora (el valor real con el formato de la hoja). */
export function valorParaAnotar(s: State, id: string): string {
  const c = camposLote(s).find((x) => x.id === id);
  if (!c || !c.real) return "";
  const v = c.real(s);
  if (v === null) return "";
  if (typeof v === "string") return v;
  if (c.tipo === "hora") return fmtHora(v);
  const d = c.unidad === "bar g" ? 2 : c.unidad === "L" || c.unidad === "rpm" || c.unidad === "min" ? 0 : c.unidad === "%" && c.max !== undefined && c.max < 1 ? 2 : c.unidad === "kg" && (c.max ?? 99) < 5 ? 2 : 1;
  return fmt(v, d);
}

/** Si lo anotado en una casilla no cuadra con lo que marcaba la planta al anotarlo (lo mismo que mira calidad, sin dar el
 * valor): «antes» si aún no había pasado, «distinto» si no coincide, o null si cuadra o no se puede comprobar. */
export function discrepancia(s: State, id: string): "antes" | "distinto" | null {
  const c = camposLote(s).find((x) => x.id === id);
  const e = s.hoja.entradas[id];
  if (!c || !e || !c.real || c.tipo === "texto") return null;
  if (e.real === null || e.real === undefined) return "antes";
  if (c.tipo === "numero" && typeof e.real === "number") {
    const n = parseNum(e.valor);
    return n === null || Math.abs(n - e.real) > (c.tol ?? 0.5) + 1e-9 ? "distinto" : null;
  }
  if (c.tipo === "hora" && typeof e.real === "number") {
    const t = parseHora(e.valor, e.real);
    return t === null || Math.abs(t - e.real) > (c.tol ?? 300) ? "distinto" : null;
  }
  if (c.tipo === "opcion" && typeof e.real === "string") return e.valor !== e.real ? "distinto" : null;
  return null;
}

export function fueraDeSpec(c: Campo, v: string): boolean {
  if (c.tipo === "opcion") return c.conforme !== undefined && v !== c.conforme;
  if (c.tipo !== "numero") return false;
  const n = parseNum(v);
  if (n === null) return false;
  return (c.min !== undefined && n < c.min - 1e-9) || (c.max !== undefined && n > c.max + 1e-9);
}

/** Firma un paso: solo el paso en curso y con todas sus casillas escritas. */
export function firmar(s: State, paso: PasoId): string | null {
  const orden = pasosDe(s).map((p) => p.id);
  const i = orden.indexOf(paso);
  if (i < 0) return "Este lote no tiene ese paso.";
  for (let k = 0; k < i; k++) if (s.hoja.firmas[orden[k]] === undefined) return `Antes hay que firmar el paso ${k + 1}.`;
  if (s.hoja.firmas[paso] !== undefined) return "Ese paso ya está firmado.";
  const faltan = camposDe(paso, s).filter((c) => !c.opcional && !(s.hoja.entradas[c.id]?.valor ?? "").trim());
  if (faltan.length) return `Faltan casillas por anotar: ${faltan.map((c) => c.label).join(", ")}.`;
  s.hoja.firmas[paso] = s.t;
  return null;
}

export function verificar(s: State, paso: PasoId): string | null {
  if (!VERIFICACION.includes(paso) || !producto(s).pasos.includes(paso)) return "Este paso no lleva verificación de un segundo operador.";
  if (s.hoja.firmas[paso] === undefined) return "Primero firma el paso; luego lo verifica el segundo operador.";
  s.hoja.verificaciones[paso] = s.t;
  return null;
}

/* ───────────────────────────── Revisión de calidad ───────────────────────────── */

export type Gravedad = "crítica" | "mayor" | "menor";
/** Parte del trabajo que mira el hallazgo, para la nota: seguridad, calidad del producto, hoja (ALCOA+) o averías. */
export type Area = "seguridad" | "calidad" | "hoja" | "averias";
export type Hallazgo = { grav: Gravedad; texto: string; porque?: string; leccion?: string; area: Area };

/** Área de cada lección que citan los hallazgos (las demás son de calidad del producto). */
const AREA_LECCION: Record<string, Area> = {
  "reactor-y-servicios": "seguridad",
  "calor-vapor-intercambiadores": "seguridad",
  "incendio-y-atex": "seguridad",
  "carga-e-inertizacion": "seguridad",
  "calor-de-reaccion": "seguridad",
  "alarmas-y-enclavamientos": "seguridad",
  "alcoa-plus": "hoja",
  desviaciones: "hoja",
};

/** % en masa → «12 ppm». */
const fmtPpm = (pct: number) => `${fmt(pct * 1e4, 0)} ppm`;

/** Materia prima libre en el producto envasado (% en masa): ácido salicílico en el AAS, 4-aminofenol en el paracetamol.
 * null si no se ha envasado nada. */
export function salicilicoProducto(s: State) {
  return s.envasado.kg > 1 ? (s.registros.salicilicoEnvasado / s.envasado.kg) * 100 : null;
}

/** Lo que ha entrado al lote (kg). */
export function entradas(s: State) {
  const g = s.registros;
  return g.entradaAcetico + g.entradaSalicilico + g.entradaAnhidrido + g.entradaAgua + g.entradaSemilla;
}

/** Lo que hay ahora en los recipientes más lo que ha salido (kg). */
export function encontrado(s: State) {
  const g = s.registros;
  let hay = 0;
  for (const id of ["R-501", "HV-511", "HV-512", "D-524", "T-541", "FN-551", "C-552"] as const) hay += kg(s.rec[id].m);
  return hay + s.envasado.kg + g.salidaVenteo + g.salidaRecuperado + g.salidaMuestras;
}

/** Cierre del balance de materia (%). */
export function cierreBalance(s: State) {
  const e = entradas(s);
  return e > 0 ? ((encontrado(s) - e) / e) * 100 : 0;
}

export function revisar(s: State): { hallazgos: Hallazgo[]; veredicto: string; resumen: string[] } {
  const out: Hallazgo[] = [];
  const add = (grav: Gravedad, texto: string, porque?: string, leccion?: string, area?: Area) =>
    out.push({ grav, texto, porque, leccion, area: area ?? (leccion ? AREA_LECCION[leccion] : undefined) ?? "calidad" });
  const g = s.registros;
  const h = s.hoja;
  const pr = producto(s);
  const pcm = pr.id === "paracetamol";
  const campos = camposLote(s);
  const pasos = pasosDe(s);
  const nPaso = (id: PasoId) => pasos.findIndex((p) => p.id === id) + 1;

  // Vidrio, choque térmico, golpe de ariete y estática
  for (const c of g.choqueDisparo) add("crítica", `Choque térmico fuera de la gráfica del vidrio a las ${fmtHora(c.t)}: ${c.texto} El reactor queda pendiente de inspección del vidrio.`, "El vidrio aguanta poca tracción: un salto de temperatura más allá de la gráfica del fabricante lo puede agrietar o saltar.", "reactor-y-servicios");
  if (g.choqueSOP.length && !g.choqueDisparo.length) add("mayor", `Fuera del margen de choque térmico de la SOP (${g.choqueSOP.length} vez o veces): ${g.choqueSOP[0].texto}`, "La SOP deja 30 K de margen dentro de la gráfica del vidrio; se sube el vapor por escalones y no se carga producto frío con vapor fuerte en la camisa.", "calor-vapor-intercambiadores");
  if (g.golpes.length) add("mayor", `Golpe de ariete en la camisa (${g.golpes.length}): ${g.golpes[0].texto} El lote queda en observación.`, "El agua que entra en una camisa con vapor lo condensa de golpe: el vacío que deja lanza el agua contra el acero. Antes de cambiar de servicio: cerrar, drenar y soplar con N₂.", "calor-vapor-intercambiadores");
  if (g.estatica.length) add("mayor", `Electricidad estática: ${g.estatica.map((x) => x.texto).join(" ")}`, "El vidrio no deja escapar la carga: con caída libre, polvo seco o agitación rápida se acumula hasta perforar el vitrificado o dar una chispa.", "incendio-y-atex");
  for (const p of g.psvEsfera) add("crítica", `La esfera ${p.id} llegó a ${fmt(p.p, 2)} bar g y abrió su válvula de seguridad (límite de la SOP: 0,5 bar g).`, "Las esferas de vidrio aguantan vacío pero muy poca presión: el N₂ solo se usa para romper el vacío o empujar un poco.", undefined, "seguridad");
  // Inertización y oxígeno
  if ((s.interno.o2Aminofenol ?? 0) > 60) add("mayor", `El 4-aminofenol estuvo ${fmt((s.interno.o2Aminofenol ?? 0) / 60, 0)} min en caliente con más del ${fmt(P.o2Max, 0)} % de O₂ en la cabeza.`, "El 4-aminofenol se oxida con el aire y da productos de color rosa a violeta que tiñen el paracetamol: por eso se carga y se calienta inertizado.", "carga-e-inertizacion", "calidad");
  if (g.aireConDisolvente > 0) add("crítica", `Entró aire en el reactor con ácido acético dentro (${g.aireConDisolvente} vez o veces).`, "El ácido acético es inflamable (H226): con su vapor y aire la mezcla puede arder; el vacío se rompe con N₂, nunca por el venteo, y la lanza no se deja aspirar aire.", "carga-e-inertizacion");
  if (g.minPresionCiclos.length < 3 && h.firmas.inertizacion !== undefined) add("mayor", `Solo ${g.minPresionCiclos.length} ciclos de inertización (la hoja pide 3).`, undefined, "carga-e-inertizacion");
  if (g.o2MaxBoca > P.o2MaxBoca) add("mayor", `O₂ del ${fmt(g.o2MaxBoca)} % con la boca abierta (máximo ${P.o2MaxBoca}).`, "Sin barrido de N₂ entra aire por la boca.", "incendio-y-atex");
  if (g.bocaSinBarrido > 60) add("mayor", `Boca de carga abierta ${fmt(g.bocaSinBarrido / 60, 0)} min sin barrido de N₂.`, undefined, "incendio-y-atex");
  // Cargas
  const [lMin, lMax] = pr.liquido.rango;
  if (g.litrosAcetico > 0 && (g.litrosAcetico < lMin || g.litrosAcetico > lMax)) add("mayor", `${pr.liquido.nombre[0].toUpperCase()}${pr.liquido.nombre.slice(1)} cargado: ${fmt(g.litrosAcetico, 0)} L (${lMin}–${lMax}).`);
  if (g.sacos !== pr.mp.sacos && h.firmas.cargaSolido !== undefined) add("mayor", `Sacos de ${pr.mp.nombre}: ${g.sacos} (la hoja pide ${pr.mp.sacos}).`);
  // Reacción
  if (g.iniAdicion === null) {
    // Solo cuando ya tocaba (paso de la adición firmado): a mitad de lote o en una práctica corta aún no ha llegado
    if (h.firmas.adicion !== undefined) add("crítica", "No se hizo la adición de anhídrido acético.", undefined, "calor-de-reaccion");
  }
  else {
    const dur = ((g.finAdicion ?? s.t) - g.iniAdicion) / 60;
    if (g.finAdicion !== null && dur < 59.5) add("mayor", `Adición en ${fmt(dur, 0)} min (mínimo 60).`, "Dosificar deprisa libera el calor de reacción más rápido de lo que la camisa puede quitarlo.", "calor-de-reaccion");
    if (g.tMaxAdicion !== null && g.tMaxAdicion > pr.adicion.tMax + 0.5) add("mayor", `La masa llegó a ${fmt(g.tMaxAdicion)} °C en la adición (máximo ${pr.adicion.tMax}).`, undefined, "calor-de-reaccion");
    if (g.tMinAdicion !== null && g.tMinAdicion < pr.adicion.tMin - 0.5) add("mayor", `La masa bajó a ${fmt(g.tMinAdicion)} °C en la adición: riesgo de acumulación.`, "En frío el anhídrido entra pero reacciona más despacio: se acumula y luego reacciona de golpe.", "calor-de-reaccion");
  }
  if (g.disparos.some((d) => d.id === "TAHH-501")) add("crítica", `Fuga térmica: la masa llegó a ${fmt(g.tMaxReaccion)} °C con anhídrido sin reaccionar y disparó el enclavamiento.`, "La acumulación de reactivo sin reaccionar convierte un calor que se iba a soltar en una hora en un calor que se suelta en minutos.", "calor-de-reaccion");
  if (g.disparos.some((d) => d.id === "SAL-501") && !s.averias.some((a) => a.id === "agitadorParado" && a.desde !== null)) add("mayor", "Se paró el agitador durante la adición de anhídrido acético y saltó el enclavamiento de la dosificación.", "Sin agitar, el anhídrido no se mezcla con la masa: se acumula sin reaccionar y, al volver a agitar, suelta su calor de golpe. El agitador no se para con la reacción en marcha.", "calor-de-reaccion");
  if (g.finAdicion !== null && h.firmas.postreaccion !== undefined && g.tiempoPost < 59 * 60) add("mayor", `Postreacción de ${fmt(g.tiempoPost / 60, 0)} min a ${pr.post.tMin} °C o más (mínimo 60).`, `Sin ese tiempo puede quedar ${pr.mp.nombre} sin acetilar: el IPC puede salir fuera.`, "velocidad-y-catalisis");
  const ipc = s.muestras.find((m) => m.que === "ipc");
  if (h.firmas.ipc !== undefined && !ipc) add("mayor", "No consta la muestra de control en proceso.", undefined, "toma-de-muestras");
  if (ipc && ipc.listo <= s.t && ipc.valor > pr.ipc.max) add("crítica", `IPC fuera de especificación: ${pr.mp.nombre} ${fmt(ipc.valor, 2)} % (máximo ${fmt(pr.ipc.max, 1)}).`);
  if (ipc && h.firmas.ipc !== undefined && h.firmas.ipc < ipc.listo) add("mayor", "Se firmó el IPC antes de tener el resultado del laboratorio.", "Seguir sin el resultado es trabajar a ciegas.", "toma-de-muestras");
  // Destilación
  if (g.perdidaCondensador > 20) add("mayor", `Salieron ${fmt(g.perdidaCondensador, 0)} kg de vapor de ácido acético sin condensar por el venteo.`, "Sin agua en el condensador (o con más vapor del que puede condensar) el disolvente se va a la atmósfera.", "destilacion");
  if (g.volFinalDest !== null && (g.volFinalDest < DEST_NIVEL[0] || g.volFinalDest > DEST_NIVEL[1])) add("mayor", `Nivel final de la destilación ${fmt(g.volFinalDest, 0)} L (${DEST_NIVEL[0]}–${DEST_NIVEL[1]}).`, "El volumen fija cuánto producto queda disuelto al cristalizar.", "destilacion");
  if (g.tMaxDest !== null && g.tMaxDest > 75.5) add("mayor", `La masa llegó a ${fmt(g.tMaxDest)} °C destilando (máximo 75).`, "Con poco vacío el ácido acético hierve más caliente: el producto pasa más tiempo caliente y puede degradarse.", "destilacion");
  // Cristalización
  if (s.interno.finos) add("mayor", "Nucleación espontánea o secundaria: cristal fino.", pcm ? "Con la sobresaturación muy alta (al enfriar deprisa) el producto sale de golpe como cristal fino, que filtra y se lava mal." : "Añadir el agua deprisa o sin sembrar saca el producto de golpe como cristal fino, que filtra y se lava mal.", "cristalizacion");
  if (g.tMaxAgua !== null && g.tMaxAgua > 62.5) add("mayor", `La masa estaba a ${fmt(g.tMaxAgua)} °C con la primera agua (máximo 62).`, "Con agua y calor el AAS se hidroliza y vuelve a ácido salicílico, que es su impureza principal.", "cristalizacion");
  if (g.siembra && (g.siembra.T < 55 || g.siembra.T > 62)) add("mayor", `Siembra a ${fmt(g.siembra.T)} °C (55–62).`, undefined, "cristalizacion");
  if (g.rampaMax > 10.5) add("mayor", `Enfriamiento a ${fmt(g.rampaMax)} °C/h (máximo 10).`, "Enfriar deprisa da finos.", "cristalizacion");
  if (g.iniDescarga !== null && g.hora30 === null) add("mayor", "Se descargó sin llegar a 30 °C.", "Más caliente queda más producto disuelto en las aguas madres.", "cristalizacion");
  if (g.iniDescarga !== null && g.hora30 !== null && g.iniDescarga - g.hora30 < 3600 - 60) add("mayor", "Se descargó sin la hora de mantenimiento a 30 °C.", undefined, "cristalizacion");
  if (g.agitacionAltaCrist > 60) add("mayor", "Agitación por encima de 80 rpm con el cristal formado.", "Romper el cristal da finos y la fricción carga el vidrio.", "agitacion-a-fondo");
  // Aislamiento
  if (g.destinoUsado && g.destinoUsado !== s.destinoHoja) add("mayor", `La suspensión fue a ${g.destinoUsado} y la hoja del lote dice ${s.destinoHoja}.`);
  if ((s.interno.cestaLlenaVeces ?? 0) > 0) add("menor", `La cesta de C-552 pasó de ${P.cestaLiquido} L de líquido (${s.interno.cestaLlenaVeces} vez o veces).`, "Con mucho líquido la cesta se desequilibra y vibra.", "centrifuga");
  if (g.tProductoMax > P.tProductoMax + 0.5) add("mayor", `El producto llegó a ${fmt(g.tProductoMax)} °C en el secado (máximo ${P.tProductoMax}).`, undefined, "secaderos");
  const lod = [...s.muestras].reverse().find((m) => m.que === "lod" && m.listo <= s.t);
  if (s.envasado.kg > 0 && (!lod || lod.valor > 0.5)) add("crítica", lod ? `Se envasó con LOD ${fmt(lod.valor, 2)} % (máximo 0,5).` : "Se envasó sin resultado de LOD.", undefined, "secaderos");
  if (h.firmas.envasado !== undefined) {
    const rend = (s.envasado.kg / teorico(s)) * 100;
    if (rend < pr.rendMin) add("mayor", `Rendimiento del ${fmt(rend, 1)} % (mínimo ${pr.rendMin}).`, undefined, "rendimiento-y-balance");
  }
  const sal = salicilicoProducto(s);
  if (sal !== null && sal > pr.impurezaMax) {
    if (pcm) add("crítica", `4-Aminofenol libre en el producto: ${fmtPpm(sal)} (máximo ${fmtPpm(pr.impurezaMax)} de la SOP ficticia).`, "El 4-aminofenol que no reacciona se queda en las aguas madres que mojan la torta; si el lavado no lo quita, sale con el producto. Es tóxico y se vigila en partes por millón: el lote no se puede liberar.", "impurezas-ich");
    else add("crítica", `Ácido salicílico libre en el producto: ${fmt(sal, 2)} % (máximo ${fmt(P.salicilicoMax, 2)} de la SOP ficticia).`, "El AAS se hidroliza con agua y calor y vuelve a ácido salicílico; si pasa del límite, precipita con el producto y el lote no se puede liberar.", "impurezas-ich");
  }
  // Balance
  const cierre = cierreBalance(s);
  if (Math.abs(cierre) > 0.5) add("mayor", `El balance de materia no cuadra: ${fmt(cierre, 2)} % (±0,5).`, undefined, "rendimiento-y-balance");
  // Seguridad general
  if (g.pMaxR > P.pahhR) add("mayor", `La cabeza del reactor llegó a ${fmt(g.pMaxR, 2)} bar g (PAHH a ${fmt(P.pahhR, 1)}).`, "Calentar con el reactor cerrado sube la presión con la del vapor del disolvente.", "alarmas-y-enclavamientos");
  if (g.presVaporMax > 3.05) add("mayor", `Vapor a ${fmt(g.presVaporMax, 2)} bar g en la camisa (máximo 3 de la SOP).`, undefined, "calor-vapor-intercambiadores");
  if (s.vidrioPendiente && !g.choqueDisparo.length) add("crítica", "El reactor quedó pendiente de inspección del vidrio.", undefined, undefined, "seguridad");
  if (Object.values(s.alarmas).some((a) => a.activa && !a.reconocida)) add("menor", "Quedaron alarmas activas sin reconocer al terminar.", undefined, "alarmas-y-enclavamientos");
  // Averías
  const incid = (h.entradas.incidencias?.valor ?? "").trim();
  const ocurridas = s.averias.filter((a) => a.desde !== null);
  for (const a of ocurridas) {
    const i = infoAveria(a.id);
    if (i.avisar && a.aviso === null) add("mayor", `${i.titulo}: no consta aviso al jefe de turno ni a mantenimiento.`, undefined, undefined, "averias");
    else if (i.avisar && a.aviso !== null && a.desde !== null && a.aviso - a.desde > 30 * 60) add("menor", `${i.titulo}: el aviso llegó ${fmt((a.aviso - a.desde) / 60, 0)} min después.`, undefined, undefined, "averias");
    if (a.respuesta === null) add("mayor", `${i.titulo}: no se hizo lo que pedía la situación (${i.clave}).`, undefined, undefined, "averias");
  }
  // Las incidencias se escriben al cerrar la hoja (paso de limpieza): antes, o en una práctica corta, aún no toca
  if (h.firmas.limpieza !== undefined && (ocurridas.length > 0 || g.golpes.length > 0 || g.choqueSOP.length > 0) && incid === "") add("mayor", "Las averías y desviaciones del lote no aparecen en las incidencias de la hoja.", "Lo que no está escrito no ha pasado.", "desviaciones");
  // Hoja (ALCOA+)
  for (const c of campos) {
    const e = h.entradas[c.id];
    const firmado = h.firmas[c.paso] !== undefined;
    if (!e) {
      if (firmado && !c.opcional) add("mayor", `Paso ${nPaso(c.paso)}: «${c.label}» sin anotar.`, undefined, "alcoa-plus");
      continue;
    }
    if (c.real && (e.real === null || e.real === undefined) && c.tipo !== "texto") {
      add("mayor", `«${c.label}»: se anotó un valor de algo que aún no había pasado.`, "Escribir antes de que ocurra es inventar el dato.", "alcoa-plus");
      continue;
    }
    if (c.tipo === "numero" && typeof e.real === "number") {
      const n = parseNum(e.valor);
      if (n === null) add("mayor", `«${c.label}»: «${e.valor}» no es un número legible.`, undefined, "alcoa-plus");
      else if (Math.abs(n - e.real) > (c.tol ?? 0.5) + 1e-9) add("mayor", `«${c.label}»: se anotó ${e.valor} ${c.unidad ?? ""} y la planta marcaba ${fmt(e.real, 2)}.`, "El dato tiene que ser exacto: el que se lee, no el que se espera.", "alcoa-plus");
    } else if (c.tipo === "hora" && typeof e.real === "number") {
      const t = parseHora(e.valor, e.real);
      if (t === null || Math.abs(t - e.real) > (c.tol ?? 300)) add("mayor", `«${c.label}»: se anotó ${e.valor} y fue a las ${fmtHora(e.real)}.`, undefined, "alcoa-plus");
    } else if (c.tipo === "opcion" && typeof e.real === "string" && e.valor !== e.real) add("mayor", `«${c.label}»: se anotó «${e.valor}» y lo real era «${e.real}».`, undefined, "alcoa-plus");
    if (e.cuando !== null && e.t - e.cuando > 30 * 60) add("menor", `«${c.label}» se anotó ${fmt((e.t - e.cuando) / 60, 0)} min después de que pasara.`, "Contemporáneo: se escribe en el momento.", "alcoa-plus");
    if (fueraDeSpec(c, e.valor) && incid === "") add("mayor", `«${c.label}» fuera de especificación (${e.valor}; ${c.spec ?? ""}) sin explicación en las incidencias.`, undefined, "desviaciones");
  }
  for (const p of VERIFICACION) if (h.firmas[p] !== undefined && h.verificaciones[p] === undefined) add("mayor", `Paso ${nPaso(p)}: falta la verificación del segundo operador.`, undefined, "alcoa-plus");
  if (h.firmas.limpieza === undefined && s.envasado.kg > 0) add("menor", "La hoja no está cerrada (falta la firma del último paso).", undefined, "alcoa-plus");

  const crit = out.filter((x) => x.grav === "crítica").length;
  const may = out.filter((x) => x.grav === "mayor").length;
  const men = out.filter((x) => x.grav === "menor").length;
  const veredicto = s.practica
    ? crit > 0
      ? "Práctica con hallazgos críticos: en planta, este lote se rechazaría o quedaría en investigación."
      : may > 0
        ? "Práctica con desviaciones mayores: en planta, el lote quedaría en espera hasta cerrarlas."
        : "Práctica bien hecha: sin hallazgos críticos ni mayores."
    : crit > 0
      ? "Lote rechazado o en investigación: hay hallazgos críticos."
      : may > 0
        ? "Lote en espera: hay que cerrar las desviaciones mayores antes de liberarlo."
        : "Lote conforme: se puede liberar.";
  const rend = (s.envasado.kg / teorico(s)) * 100;
  const imp = salicilicoProducto(s);
  const resumen = s.practica && s.envasado.kg === 0 ? [`Hallazgos: ${crit} críticos, ${may} mayores, ${men} menores.`] : [
    `Hallazgos: ${crit} críticos, ${may} mayores, ${men} menores.`,
    `Producto envasado: ${fmt(s.envasado.kg, 1)} kg de ${pr.nombre} en ${s.envasado.bidones.length} bidones; rendimiento ${fmt(rend, 1)} % sobre ${fmt(teorico(s), 1)} kg teóricos.`,
    ...(imp !== null ? [pcm ? `4-Aminofenol libre en el producto: ${fmtPpm(imp)} (máximo ${fmtPpm(pr.impurezaMax)}).` : `Ácido salicílico libre en el producto: ${fmt(imp, 3)} % (máximo ${fmt(P.salicilicoMax, 2)}).`] : []),
    `Balance de materia: entran ${fmt(entradas(s), 1)} kg y se encuentran ${fmt(encontrado(s), 1)} kg (${fmt(cierreBalance(s), 2)} %).`,
    `Duración del lote: ${fmt(s.t / 3600, 1)} h.`,
  ];
  return { hallazgos: out, veredicto, resumen };
}
