// Hoja de producción v2 PROVISIONAL de la pantalla (docs/plan/reactor-v2.md, 6.1 y 6.3).
//
// El dueño de la hoja y de la revisión es el motor (src/sim/reactor/v2/hoja.ts, fase 5). Mientras no la publique, la
// pantalla usa esta, con la MISMA forma que la de la v1 (Campo, Entry, Hoja, PASOS, CAMPOS, anotar, fueraDeSpec,
// revisar), para que cambiar de una a otra sea cambiar el import. Los datos y especificaciones copian la tabla 6.1; la
// revisión solo hace las comprobaciones generales de hoy (sin anotar, fuera de especificación, sin firmar, alarmas,
// averías sin aviso) y unas pocas de proceso que se leen directamente de `registros`.

import { PASOS_V2, TOTALIZADORES } from "@/sim/reactor/v2/planta";
import { fmt, lecturas } from "@/sim/reactor/v2/model";
import type { PasoId, State } from "@/sim/reactor/v2/tipos";

export type Campo = {
  id: string;
  paso: PasoId;
  label: string;
  unit?: string;
  spec?: string;
  kind: "number" | "time" | "select" | "text";
  options?: string[];
  min?: number;
  max?: number;
  real?: (s: State) => number | string | null;
  tol?: number;
  donde?: string;
};

export type Entry = { value: string; t: number; real: number | string | null; when: number | null };
export type Hoja = { entries: Record<string, Entry>; firmas: Partial<Record<PasoId, number>> };
export const newHoja = (): Hoja => ({ entries: {}, firmas: {} });

const lee = (tag: string) => (s: State) => {
  const l = lecturas(s)[tag];
  return l ? l.valor : null;
};

/** Instrucciones de cada paso: columna «Operador» del apartado 5 (con dónde se lee entre paréntesis). */
const INSTR: Record<PasoId, string[]> = {
  previas: [
    "Comprueba la etiqueta del R-204 («Limpio»), XV-204F cerrada, PI-204D sin presión, LI-204S entre 40 y 80 % y PI-N2 ≥ 4,0 bar g.",
    "Pesos de los tanques de cabeza: HT-211 (WI-211), HT-213 (WI-213), HT-214 (WI-214 y TI-214 ≤ 10 °C) y HT-205 (WI-205), con su etiqueta aprobada.",
    "D-204 vacío (LI-204R 0 %), espacio libre en T-207 y T-208, P-204J en marcha con FI-204J ≥ 6 kg/s y XV-CC abierta.",
  ],
  inertizacion: [
    "Arranca P-206 con PIC-204 en vacío a 200 mbar abs (o abre PV-204P); al llegar, para y rompe con nitrógeno (XV-204N) hasta 1000 mbar abs.",
    "Tres ciclos; anota la presión mínima de cada uno (PIC-204). Oxígeno final AI-204 < 2,0 %.",
    "Deja PIC-204 en presión, automático, a 0,05 bar g.",
  ],
  carga: [
    "Cantidad objetivo WQ-211 = 2610 kg con preaviso de 50 kg: el DCS avisa, pero cierras tú XV-211 al llegar (WI-211).",
    "Los primeros 300 L con HV-211 al 50 % (tubo buzo sin sumergir, ≤ 120 L/min en FI-211); después, HV-211 al 100 %.",
    "Con el aviso WAP-211 prepárate; cierra XV-211 al ver unos 2605 kg y después HV-211 en campo. I-05 no deja abrir con O₂ > 2 %.",
  ],
  agitacion: ["Arranca M-204 a 90 rpm con el nivel por encima de 500 L (SI-204)."],
  calentamiento: ["TIC-204 en automático a 70 °C y TIC-204J en cascada; la diferencia camisa-masa no pasa de 50 °C (TDI-204)."],
  adicion: [
    "Comprueba HT-205 (WI-205). Preselección FQ-205 = 600 kg; FIC-205 a 600 kg/h.",
    "Abre XV-205 y arranca P-205; vigila la masa entre 68 y 75 °C (TI-204). La dosificadora para sola a 600 kg.",
  ],
  reflujo: ["XV-CC y XV-204RF abiertas; consigna TIC-204 a 120 °C. La masa hierve a unos 115 °C; 2 h de reflujo (Tiempos de la hoja)."],
  ipc: ["Toma la muestra de control en proceso con agitación (Laboratorio). Resultado a los 30 min: B ≤ 0,5 %, impureza ≤ 0,30 %."],
  enfriamiento: ["Frío con glicol (TCU) y TIC-204 a 55 °C. El cambio de medio tarda 3 min."],
  lavado1: [
    "PIC-204 en presión (ventea el CO₂). Objetivo WQ-213 = 800 kg; HV-213 al 25 % en campo y abre XV-213: ≥ 20 min, presión ≤ 0,30 bar g (PI-204).",
    "Con WAH-213 cierra XV-213 y HV-213. Agita 15 min a 80 rpm.",
  ],
  decantacion1: [
    "Para el agitador y anota la hora; reposo ≥ 30 min (Tiempos de la hoja). Mide el pH de la acuosa: ≥ 7,5.",
    "Abre XV-207 y XV-204F; HV-204F al 100 % y al 30 % cerca del final; cierra XV-204F al ver orgánica en SG-204F o con AAL-204C; cierra XV-207. Anota interfase y kg (T-207).",
  ],
  lavado2: [
    "Llena HT-212: objetivo WQ-212A = 600 kg, abre XV-212A y ciérrala al aviso.",
    "Objetivo WQ-212 = 600 kg; abre HV-212 y XV-212 y ciérralas al aviso. Agita 15 min.",
  ],
  decantacion2: [
    "Para el agitador; reposo ≥ 10 min. Abre XV-206 y luego XV-204F y HV-204F; pasa la fase inferior y la banda a S-206 hasta ver orgánica clara en SG-204F. Cierra XV-204F y XV-206.",
    "Reposo ≥ 20 min mirando la bola (SG-206). Abre XV-206W y XV-206F; HV-206F al 30 % cerca de la interfase; cierra XV-206F con orgánica o AAL-206C; cierra XV-206W.",
    "Abre XV-206R y XV-206F y arranca P-208 hasta vaciar la bola (LI-206); para y cierra.",
  ],
  secado: ["Abre XV-204SP y cierra XV-204RF; consigna 120 °C. Purga S-204 (XV-204S) cuando LI-204I llegue a 40 L. Anota la hora en que TI-204V pasa de 109 °C."],
  concentracion: [
    "TIC-204 a 70 °C; al llegar, cierra XV-204SP y abre XV-204D. PIC-204 en vacío a 400 mbar abs y baja 50 mbar cada 10 min hasta 200.",
    "Vigila espuma (SG-204), LI-204 y LI-204R. Al llegar a 2200 L, TIC-204 a 60 °C y cierra XV-204D.",
  ],
  ipc2: ["Muestra para Karl Fischer (Laboratorio): agua ≤ 0,05 %. PIC-204 a presión con nitrógeno."],
  siembra: ["TIC-204 a 52 °C; estable entre 51 y 53 °C, siembra 3 kg por SH-204 (campo). Anota lote de semilla y temperatura; madura 30 min."],
  cristalizacion: ["TIC-204: límite camisa-masa 15 °C y rampa a 3 °C a 16 °C/h, frío con glicol. Al llegar, 60 min a 0–5 °C (Tiempos de la hoja)."],
  descarga: [
    "Lee el destino de la hoja (C-215 por defecto o FN-210) y comprueba que está listo (XI-215 o XI-210).",
    "Abre XV-210C (o XV-210F), XV-210 y XV-204F; arranca P-207 con agitación. Vigila LI-215.",
    "Aclarado: objetivo WQ-214 = 300 kg; abre HV-214 y XV-214 y ciérralas al aviso. Al terminar, para P-207 y cierra. Vacía D-204 a T-209 (XV-204R y P-209).",
  ],
  limpieza: ["Rellena HT-211 desde T-210 (P-210, XV-210A) cortando al aviso de WQ-211; carga 260 kg al R-204; agita; TIC-204 a 60 °C 60 min; descarga a T-209; etiqueta «Sucio»."],
  cierre: ["Anota las incidencias y el parte de relevo y firma."],
};

export const PASOS: { id: PasoId; title: string; instr: string[] }[] = PASOS_V2.map((p) => ({ id: p.id, title: `${p.n}. ${p.titulo}`, instr: INSTR[p.id] }));

const INTERFASE = ["Nítida", "Con capa intermedia fina", "Turbia", "Emulsión"];
const n = (id: string, paso: PasoId, label: string, unit: string, min?: number, max?: number, donde?: string, real?: Campo["real"], tol?: number): Campo =>
  ({ id, paso, label, unit, kind: "number", min, max, spec: min !== undefined || max !== undefined ? `${min ?? "—"} a ${max ?? "—"} ${unit}` : undefined, donde, real, tol });
const h = (id: string, paso: PasoId, label: string, donde = "reloj de planta"): Campo => ({ id, paso, label, kind: "time", donde });
const sel = (id: string, paso: PasoId, label: string, options: string[], spec?: string, donde?: string): Campo => ({ id, paso, label, kind: "select", options, spec, donde });

export const CAMPOS: Campo[] = [
  sel("estado", "previas", "Etiqueta del R-204", ["Limpio", "En uso", "Sucio"], "Limpio", "faceplate del R-204"),
  sel("fondo", "previas", "Válvula de fondo XV-204F", ["Cerrada", "Abierta"], "Cerrada", "XV-204F"),
  n("pdisco", "previas", "PI-204D", "bar g", 0, 0, "PI-204D", lee("PI-204D"), 0.01),
  n("barrera", "previas", "Líquido de barrera LI-204S", "%", 40, 80, "faceplate de M-204", lee("LI-204S"), 2),
  n("n2", "previas", "Red de nitrógeno PI-N2", "bar g", 4, undefined, "Servicios", lee("PI-N2"), 0.2),
  n("ht211", "previas", "Peso de HT-211", "kg", 2640, 2660, "WI-211", lee("WI-211"), 5),
  n("ht213", "previas", "Peso de HT-213", "kg", 790, 810, "WI-213", lee("WI-213"), 5),
  n("ht214", "previas", "Peso de HT-214", "kg", 295, 305, "WI-214", lee("WI-214"), 5),
  n("ht205", "previas", "Peso de HT-205", "kg", 605, undefined, "WI-205", lee("WI-205"), 5),
  n("d204", "previas", "Receptor D-204", "%", 0, 0, "LI-204R", lee("LI-204R.pct"), 1),
  sel("tcu", "previas", "Camisa: P-204J y FI-204J ≥ 6 kg/s", ["En marcha y con caudal", "Parada o sin caudal"], "En marcha y con caudal", "faceplate de la TCU"),
  n("ciclo1", "inertizacion", "Ciclo 1: presión mínima", "mbar abs", undefined, 200, "PIC-204"),
  n("ciclo2", "inertizacion", "Ciclo 2: presión mínima", "mbar abs", undefined, 200, "PIC-204"),
  n("ciclo3", "inertizacion", "Ciclo 3: presión mínima", "mbar abs", undefined, 200, "PIC-204"),
  n("o2", "inertizacion", "Oxígeno final AI-204", "%", undefined, 1.99, "AI-204", lee("AI-204"), 0.1),
  n("cargado", "carga", "Cargado desde HT-211", "kg", 2600, 2620, "WQ-211", lee("WQ-211"), 5),
  n("caudalIni", "carga", "Caudal máximo hasta 300 L", "L/min", undefined, 120, "FI-211 (máximo que guarda el DCS)"),
  n("nivelCarga", "carga", "Nivel tras la carga", "%", 45, 55, "LI-204", lee("LI-204.pct"), 2),
  n("rpm", "agitacion", "Velocidad del agitador", "rpm", 85, 95, "SI-204", lee("SI-204"), 2),
  h("horaCal", "calentamiento", "Hora en que llega a 70 °C"),
  n("tmCal", "calentamiento", "Temperatura de masa", "°C", 68, 75, "TI-204", lee("TI-204"), 0.5),
  h("iniAd", "adicion", "Inicio de la adición"),
  h("finAd", "adicion", "Fin de la adición"),
  n("kgB", "adicion", "B dosificado", "kg", 597, 603, "FQ-205", lee("FQ-205"), 1),
  n("tminAd", "adicion", "Temperatura mínima en la adición", "°C", 68, 75, "TI-204 (tendencia)"),
  n("tmaxAd", "adicion", "Temperatura máxima en la adición", "°C", 68, 75, "TI-204 (tendencia)"),
  h("iniRef", "reflujo", "Inicio del reflujo"),
  h("finRef", "reflujo", "Fin del reflujo"),
  n("tmRef", "reflujo", "Temperatura de masa en reflujo", "°C", undefined, undefined, "TI-204", lee("TI-204"), 0.5),
  h("horaIpc", "ipc", "Hora de la muestra", "Laboratorio"),
  n("bRes", "ipc", "B residual", "%", undefined, 0.5, "Laboratorio"),
  n("imp", "ipc", "Impureza", "%", undefined, 0.3, "Laboratorio"),
  n("tmFin", "enfriamiento", "Temperatura al terminar", "°C", 50, 60, "TI-204", lee("TI-204"), 0.5),
  n("kgBic", "lavado1", "Bicarbonato cargado", "kg", 795, 805, "WQ-213", lee("WQ-213"), 3),
  h("iniBic", "lavado1", "Inicio de la carga de bicarbonato"),
  h("finBic", "lavado1", "Fin de la carga de bicarbonato"),
  n("pmaxBic", "lavado1", "Presión máxima en la carga", "bar g", undefined, 0.3, "PI-204"),
  h("paroAg1", "lavado1", "Hora de paro del agitador"),
  sel("interfase1", "decantacion1", "Interfase", INTERFASE, undefined, "SG-204"),
  n("ph1", "decantacion1", "pH de la fase acuosa", "", 7.5, undefined, "Laboratorio"),
  h("iniDec1", "decantacion1", "Inicio de la descarga de la acuosa"),
  h("finDec1", "decantacion1", "Fin de la descarga de la acuosa"),
  n("kgAcuosa1", "decantacion1", "Acuosa a T-207", "kg", 980, 1060, "subida de T-207 (faceplate)"),
  n("kgAgua", "lavado2", "Agua cargada", "kg", 595, 605, "WQ-212", lee("WQ-212"), 3),
  h("paroAg2", "lavado2", "Hora de paro del agitador"),
  n("reposoR2", "decantacion2", "Reposo en el reactor", "min", 10, undefined, "Tiempos de la hoja"),
  sel("interfase2", "decantacion2", "Interfase en la bola", INTERFASE, undefined, "SG-206"),
  h("iniBola", "decantacion2", "Deja de entrar líquido en S-206"),
  h("finBola", "decantacion2", "Empieza a vaciarse S-206"),
  n("kgAcuosa2", "decantacion2", "Acuosa a T-207", "kg", 620, 660, "subida de T-207"),
  sel("bolaVacia", "decantacion2", "Bola S-206 al terminar", ["Vacía", "Con líquido"], "Vacía", "LI-206"),
  h("iniSec", "secado", "Empieza a hervir"),
  n("purgas", "secado", "Agua purgada de S-204", "kg", undefined, undefined, "faceplate de S-204"),
  h("horaTv", "secado", "TI-204V pasa de 109 °C"),
  n("tvFin", "secado", "TI-204V al terminar", "°C", 109, undefined, "TI-204V", lee("TI-204V"), 0.5),
  n("pmin", "concentracion", "Vacío mínimo", "mbar abs", 195, 210, "PIC-204"),
  n("tmaxConc", "concentracion", "Temperatura máxima de masa", "°C", undefined, 75, "TI-204 (tendencia)"),
  n("volFinal", "concentracion", "Volumen final", "L", 2150, 2250, "LI-204", lee("LI-204"), 10),
  n("volDest", "concentracion", "Destilado en D-204", "L", 1000, 1180, "LI-204R", lee("LI-204R"), 10),
  h("horaKf", "ipc2", "Hora de la muestra KF", "Laboratorio"),
  n("kf", "ipc2", "Agua (Karl Fischer)", "%", undefined, 0.05, "Laboratorio"),
  n("tSiembra", "siembra", "Temperatura de siembra", "°C", 51, 53, "TI-204", lee("TI-204"), 0.5),
  n("kgSemilla", "siembra", "Semilla", "kg", 2.9, 3.1, "campo"),
  { id: "loteSemilla", paso: "siembra", label: "Lote de la semilla", kind: "text", donde: "etiqueta del saco (campo)" },
  sel("aspecto", "siembra", "Aspecto tras sembrar", ["Se enturbia poco a poco", "La semilla desaparece", "Espesa de golpe"], "Se enturbia poco a poco", "SG-204"),
  h("iniRampa", "cristalizacion", "Inicio de la rampa"),
  h("finRampa", "cristalizacion", "Fin de la rampa"),
  n("tFinal", "cristalizacion", "Temperatura final", "°C", 0, 5, "TI-204", lee("TI-204"), 0.5),
  h("finMant", "cristalizacion", "Fin del mantenimiento a 0–5 °C", "Tiempos de la hoja"),
  n("maxDTcrist", "cristalizacion", "Diferencia camisa-masa máxima", "°C", undefined, 15, "TDI-204 (tendencia)"),
  sel("destino", "descarga", "Destino de la suspensión", ["Centrífuga C-215", "Filtro FN-210"], undefined, "hoja del lote y faceplate de P-207"),
  h("iniDesc", "descarga", "Inicio de la descarga"),
  h("finDesc", "descarga", "Fin de la descarga"),
  n("kgAclarado", "descarga", "Tolueno de aclarado", "kg", 295, 305, "WQ-214", lee("WQ-214"), 3),
  n("l208", "descarga", "T-208 al final", "L", undefined, undefined, "LI-208", lee("LI-208.L"), 10),
  n("volD204", "descarga", "Vaciado de D-204 a T-209", "L", undefined, undefined, "LI-204R antes y después"),
  n("kgLimp", "limpieza", "Tolueno de limpieza", "kg", 255, 265, "WQ-211", lee("WQ-211"), 3),
  n("tLimp", "limpieza", "Temperatura de limpieza", "°C", 55, 65, "TI-204", lee("TI-204"), 0.5),
  n("minLimp", "limpieza", "Minutos a 60 °C", "min", 60, undefined, "Tiempos de la hoja"),
  sel("estadoFin", "limpieza", "Etiqueta al terminar", ["Limpio", "En uso", "Sucio"], "Sucio", "faceplate del R-204"),
  { id: "relevo", paso: "cierre", label: "Parte de relevo", kind: "text" },
  { id: "incidencias", paso: "cierre", label: "Incidencias", kind: "text" },
];

export function parseNum(v: string): number | null {
  const x = Number(v.replace(/\s/g, "").replace(",", "."));
  return v.trim() !== "" && Number.isFinite(x) ? x : null;
}

export function anotar(hj: Hoja, s: State, id: string, value: string) {
  const c = CAMPOS.find((x) => x.id === id);
  if (!c) return;
  const r = c.real ? c.real(s) : null;
  hj.entries[id] = { value, t: s.t, real: r, when: null };
}

export function fueraDeSpec(c: Campo, v: string): boolean {
  if (c.kind === "select") return c.spec !== undefined && v !== c.spec;
  if (c.kind !== "number") return false;
  const x = parseNum(v);
  if (x === null) return false;
  return (c.min !== undefined && x < c.min) || (c.max !== undefined && x > c.max);
}

export type Gravedad = "crítica" | "mayor" | "menor";
export type Leccion = { slug: string; titulo: string };
export type Hallazgo = { grav: Gravedad; texto: string; porque?: string; leccion?: Leccion };

const LEC = {
  alcoa: { slug: "normas-integridad-a-fondo", titulo: "Integridad de datos a fondo" },
  inert: { slug: "inertizacion-a-fondo", titulo: "Inertización a fondo" },
  hoja: { slug: "hoja-de-produccion-a-fondo", titulo: "La hoja de producción a fondo" },
  turno: { slug: "turno-y-factor-humano-a-fondo", titulo: "El turno y el factor humano a fondo" },
  alarmas: { slug: "alarmas-y-seguridad-a-fondo", titulo: "Alarmas, enclavamientos y sistemas de seguridad a fondo" },
} satisfies Record<string, Leccion>;

/** Revisión provisional (6.3): solo lo general y lo que se lee directo de `registros`. La completa la da el motor. */
export function revisar(s: State, hj: Hoja): { hallazgos: Hallazgo[]; veredicto: string; resumen: string[] } {
  const out: Hallazgo[] = [];
  const add = (grav: Gravedad, texto: string, porque?: string, leccion?: Leccion) => out.push({ grav, texto, porque, leccion });
  const r = s.registros;
  if (r.o2AlCargar !== null && r.o2AlCargar > 2) add("crítica", `Se cargó disolvente con un ${fmt(r.o2AlCargar)} % de oxígeno.`, "Vapor de tolueno con oxígeno por encima del límite: atmósfera inflamable.", LEC.inert);
  const c211 = r.cargas["WQ-211"];
  if (c211 && (c211.kg < 2600 || c211.kg > 2620)) add("mayor", `Carga desde HT-211 fuera de la hoja: ${fmt(c211.kg, 0)} kg (2600 a 2620). El DCS solo avisa: la válvula la cierra el operador.`, "Calidad abriría una desviación y evaluaría el exceso (estequiometría, nivel) antes de decidir si el lote sigue.", LEC.hoja);
  if (c211 && c211.caudalMaxIni > 120) add("mayor", `Carga a ${fmt(c211.caudalMaxIni, 0)} L/min con el tubo buzo sin cubrir (máximo 120).`, "El chorro de disolvente cargado deprisa genera electricidad estática.", LEC.inert);
  if (r.destinoUsado && r.destinoUsado !== s.destinoHoja) add("mayor", `La suspensión fue a ${r.destinoUsado} y la hoja decía ${s.destinoHoja}.`);
  for (const d of r.disparos ?? []) add("mayor", `Disparó el interlock ${d.id} a las ${String(Math.floor((d.t / 3600 + 6) % 24)).padStart(2, "0")}:${String(Math.floor((d.t % 3600) / 60)).padStart(2, "0")}.`, undefined, LEC.alarmas);
  for (const p of PASOS) {
    const campos = CAMPOS.filter((c) => c.paso === p.id);
    const firmado = hj.firmas[p.id] !== undefined;
    const vacios = campos.filter((c) => !(hj.entries[c.id]?.value ?? "").trim() && c.id !== "incidencias");
    if (firmado && vacios.length) add("mayor", `${p.title}: firmado sin anotar ${vacios.map((c) => c.label.toLowerCase()).join(", ")}.`, "Un dato que no se anota no existe para Calidad (ALCOA+: completo).", LEC.alcoa);
    if (!firmado) add("menor", `${p.title}: sin firmar.`);
    for (const c of campos) {
      const e = hj.entries[c.id];
      if (!e) continue;
      if (fueraDeSpec(c, e.value) && !(hj.entries.incidencias?.value ?? "").trim()) add("mayor", `${c.label}: ${e.value} ${c.unit ?? ""} fuera de especificación (${c.spec}) sin explicarlo en incidencias.`, undefined, LEC.hoja);
      if (c.tol !== undefined && typeof e.real === "number") {
        const v = parseNum(e.value);
        if (v !== null && Math.abs(v - e.real) > c.tol) add("mayor", `${c.label}: anotaste ${e.value} y el sistema marcaba ${fmt(e.real, 2)} en ese momento.`, "ALCOA+: exacto. Lo anotado tiene que coincidir con lo que se leía.", LEC.alcoa);
      }
    }
  }
  if (s.alarms.some((a) => !a.acked)) add("menor", "Quedaron alarmas sin reconocer.");
  for (const f of s.faults.filter((x) => x.desde !== null)) if (f.aviso === null) add("mayor", `Avería «${f.id}» sin aviso al jefe de turno ni a mantenimiento.`);
  if (s.t >= 8 * 3600 && r.relevos.length === 0 && !(hj.entries.relevo?.value ?? "").trim()) add("menor", "Sin parte de relevo en el cambio de turno.", undefined, LEC.turno);
  const crit = out.some((x) => x.grav === "crítica");
  const may = out.filter((x) => x.grav === "mayor").length;
  const veredicto = crit ? "Lote retenido: hay hallazgos críticos." : may ? `Lote pendiente de evaluar: ${may} hallazgos mayores.` : out.length ? "Lote aceptable con observaciones menores." : "Hoja correcta.";
  const resumen = [
    `Cargado desde HT-211: ${fmt(s.totales["WQ-211"], 0)} kg (objetivo ${fmt(TOTALIZADORES["WQ-211"].objetivoHoja, 0)}).`,
    `B dosificado: ${fmt(s.bIndicado, 1)} kg.`,
    `Agua purgada de S-204: ${fmt((r as { kgAguaPurgada?: number }).kgAguaPurgada ?? 0, 1)} kg; destilado: ${fmt((r as { volDestilado?: number }).volDestilado ?? 0, 0)} L.`,
  ];
  return { hallazgos: out, veredicto, resumen };
}
