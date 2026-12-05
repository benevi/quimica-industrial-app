// Reactor R-204 v2: motor del simulador (docs/plan/reactor-v2.md).
//
// FASES 1 y 2 (5/12/2026): recipientes con su composición; cargas por gravedad desde los HT (caudal ∝ √altura y
// apertura; el peso del HT baja y el nivel del reactor sube solos; el DCS solo avisa con WAP y WAH y el operador corta,
// decisión 12.3); llenado de HT-212 desde la red; dosificación de B con FQ-205, que sí para sola; reactor de v1 portado
// (gases con N₂, venteo, vacío y fugas; camisa monofluido con TCU, rango partido y cascada; reacción con acumulación;
// ebullición y reflujo); interlocks I-01…I-12 y permisivos; fases líquidas con reposo, banda dispersa y capa
// intermedia; CO₂ del bicarbonato; pH y conductividad; decantación por la válvula de fondo a T-207 y a la bola de fondo
// S-206, con su reposo y su vuelta con P-208 (decisión 12.1); cronómetros de la hoja y pausas automáticas.
// Llegan después: S-204 y D-204 con el secado azeotrópico y la concentración (fase 3); cristalización, descarga y
// limpieza (fase 4); hoja, revisión, respuesta a averías y tramos guardados (fase 5).
//
// Organización: nucleo.ts (parámetros, masa, fases, gases), fisica.ts (trasvases, fondo, reacción, camisa, ebullición,
// gas), control.ts (lazos, avisos, cronómetros, registros), seguridad.ts (interlocks, permisivos, alarmas) y
// averias.ts. Este archivo junta el paso de tiempo, los mandos y lo que lee la pantalla.
//
// Proceso, producto y equipos son ficticios. Las cifras con «VE» son valores de ejemplo (ver el documento).

import { DESTINOS, INSTRUMENTOS, INSTRUMENTOS_LISTA, LAZOS, LINEAS, TOTALIZADORES, VALVULAS } from "./planta";
import {
  P2, abiertaOPedida, activa, auditar, averia, evento, faseInferior, fmt, fmtHora, kgTotal, litros,
  masa, masaVacia, nivelPct, o2, pGauge, pausar, qCamisa, redondea, reparto, setAlarm, solucionAX21, tmControl, tmReal,
  tmSondaA, volumen,
} from "./nucleo";
import { activarAverias, evaluarRespuestas } from "./averias";
import { avisosCarga, ciclos, registrosCristal, controlPresion, controlTemperatura, cronometros, pausasProceso, registros, valvulasLazo } from "./control";
import { bolaCabeza, bombas, camisa, cristalizar, descarga, dosificarB, feedIndicado, fondo, gas, masaYEbullicion, neutralizar, reaccion, reposo, trasvasesHT } from "./fisica";
import {
  aislamiento, empezarRasqueteo, intensidadM210, lodFN, pesoBascula, solidoDe, tiFN,
} from "./aislamiento";
import { alarmas, bloqueoMotor, bloqueoValvula, forzadaCerrada, interlocks } from "./seguridad";
import {
  type Comando, type Cronometro, type EventoPausa, type Fases, type Fault, type FaultState, type Flujo, type Fluido, type Inputs,
  type LazoId, type Lectura, type LineaId, type Mirilla, type MotorId, type NuevoLote, type RecipienteId, type Registros,
  type State, type TotalizadorId, type ValvulaId, type ValvulaLazoId, type XvId,
} from "./tipos";

// Lo que ya exportaba la fase 0 sigue saliendo de aquí (la pantalla y fixtures.ts lo importan de model.ts)
export {
  P2, RHO, CP, masaVacia, masa, kgTotal, litros, volumen, nivelPct, reparto, separarFases, conductividad, faseInferior,
  capasFondo, alturaReactor, areaMojada, coefU, qCamisa, pGauge, o2, tmReal, tmSondaA, tmControl, activa, averia,
  hayAveriaActiva, solucionAX21, bicarbonato, setAlarm, pausar, evento, pSatTol, pSatAgua, tEbullicion, pAbsR,
  pVaporMasa, fmt, fmtHora, solubilidad, tSaturacion, tEbMasa, aguaLibre, aguaRetenida, xTolueno,
} from "./nucleo";
export { bloqueoMotor, bloqueoValvula } from "./seguridad";
export { feedReal, feedIndicado, caudalGravedadHT } from "./fisica";

/** Averías que se pueden elegir, con la fase en la que aparecen (apartado 7). */
export const FAULTS_V2: { id: Fault; title: string; when: string }[] = [
  { id: "vacio", title: "Entra aire por una junta mientras se hace vacío", when: "en la inertización" },
  { id: "camisaSucia", title: "La camisa está sucia por fuera y transmite peor el calor", when: "todo el lote" },
  { id: "sensor", title: "La sonda de temperatura principal se queda congelada", when: "al calentar" },
  { id: "disco", title: "El disco de ruptura empieza a fugar", when: "al calentar" },
  { id: "tcuAtascada", title: "La válvula de vapor de la unidad de la camisa se atasca", when: "al calentar" },
  { id: "htValvula", title: "XV-211 no cierra cuando la mandas cerrar", when: "en la carga" },
  { id: "htN2", title: "El regulador de nitrógeno de HT-211 no abre", when: "en la carga" },
  { id: "caudalimetro", title: "El caudalímetro de la adición marca de menos", when: "durante la adición" },
  { id: "agua", title: "Se pierde el agua de torre de la unidad de la camisa", when: "durante la adición" },
  { id: "agitador", title: "El agitador dispara por sobreintensidad", when: "durante la adición" },
  { id: "valvulaB", title: "La válvula de la adición no cierra bien y sigue pasando B", when: "al terminar la adición" },
  { id: "condensador", title: "Falla el agua del condensador", when: "durante el reflujo" },
  { id: "corte", title: "Corte de corriente de tres minutos", when: "durante el reflujo" },
  { id: "barrera", title: "Baja el nivel del líquido de barrera del cierre", when: "durante el reflujo" },
  { id: "emulsion", title: "Emulsión en el lavado 1", when: "en la decantación 1" },
  { id: "conductimetro", title: "El conductímetro de la línea de fondo se queda alto", when: "en una decantación" },
  { id: "aire", title: "Falta el aire de instrumentos cinco minutos", when: "en el lavado 2 o la descarga" },
  { id: "receptor", title: "D-204 no se vació en el lote anterior", when: "en la concentración" },
  { id: "bombaCamisa", title: "Dispara la bomba de circulación de la camisa", when: "en la concentración o la rampa" },
  { id: "vacioBomba", title: "La bomba de vacío pierde el líquido del anillo", when: "en la concentración" },
  { id: "nitrogeno", title: "Se queda sin presión la red de nitrógeno", when: "al romper el vacío" },
  { id: "telaRota", title: "Se rompe la tela de la cesta de C-215 y pasan finos al filtrado", when: "en la segunda carga de la centrífuga" },
  { id: "vacioSecado", title: "No baja el vacío del secado: entra aire por la junta de la tapa del FN-210", when: "en el secado" },
  { id: "agitadorSecador", title: "Se bloquea el agitador del FN-210 con la torta", when: "en el secado" },
  { id: "sondaTorta", title: "La sonda de temperatura del producto del FN-210 queda al aire", when: "al enfriar el producto" },
  { id: "bascula", title: "La báscula de envasado marca de menos", when: "al verificarla antes de envasar" },
];

/** Las averías que no arregla mantenimiento durante el lote (apartado 7). */
const SIN_REPARACION: Fault[] = ["camisaSucia", "corte", "receptor", "emulsion", "aire", "telaRota", "sondaTorta"];

/* ───────────────────────────── Estado inicial ───────────────────────────── */

const XVS = (Object.keys(VALVULAS) as ValvulaId[]).filter((v): v is XvId => VALVULAS[v].tipo === "XV");
const HVS = (Object.keys(VALVULAS) as ValvulaId[]).filter((v) => VALVULAS[v].tipo === "HV");
const TODAS_VALVULAS = Object.keys(VALVULAS) as ValvulaId[];
const MOTORES_IDS: MotorId[] = ["M-204", "P-205", "P-206", "P-207", "P-208", "P-209", "P-210", "P-204J", "P-204JB", "M-210", "P-211", "M-215"];
const LINEAS_IDS = Object.keys(LINEAS) as LineaId[];
const TOTALES_IDS = Object.keys(TOTALIZADORES) as TotalizadorId[];

/** Válvulas que quedan abiertas del lote anterior: el agua del condensador y las manuales de aislamiento y de fondo (VE). */
const ABIERTAS_INICIO: Partial<Record<ValvulaId, number>> = { "XV-CC": 100, "HV-205": 100, "HV-204F": 100, "HV-206F": 100 };

function cronometrosIniciales(): Cronometro[] {
  const c = (id: Cronometro["id"], texto: string, min: number): Cronometro =>
    ({ id, texto, desde: null, cumpleEn: min * 60, acumulado: 0, activo: false, cumplido: null, reinicios: [] });
  return [
    c("reflujo", "Reflujo", 120),
    c("agitLavado1", "Agitación del lavado 1", 15),
    c("reposo1", "Reposo del lavado 1", 30),
    c("agitLavado2", "Agitación del lavado 2", 15),
    c("reposoR2", "Reposo del lavado 2 en el reactor", 10),
    c("reposoBola", "Reposo en la bola S-206", 20),
    c("maduracion", "Maduración tras la siembra", 30),
    c("mantenimiento", "Mantenimiento a 0–5 °C", 60),
    c("soplado", "Soplado de la torta con N₂", 30),
    c("limpieza", "Limpieza a 60 °C", 60),
  ];
}

function registrosIniciales(): Registros {
  return {
    maxTm: 20, maxP: 0, maxDT: 0, tiempoDTexcedido: 0, o2AlCargar: null, ciclos: [], enCiclo: null, cargas: {},
    inicioAdicion: null, finAdicion: null, minTmAdicion: null, maxTmAdicion: null, inicioReflujo: null,
    tiempoReflujo: 0, emisionVapor: 0, vaporVenteo: 0, agitBajoMinimo: 0, pmaxBic: null, co2Total: 0,
    paroAgitador: [], decantaciones: [], purgasS204: [], reboseS204: false, iniSecado: null, horaTv109: null,
    pminConc: null, tmaxConc: null, arrastreEspuma: 0, cristalizoEnConc: false, aireConMasaCaliente: false,
    siembra: null, iniRampa: null, finRampa: null, maxRampa: 0, maxDTcrist: 0, mantenimientoDesde: null,
    iniDescarga: null, finDescarga: null, destinoUsado: null, maxLiquidoCesta: 0, productoEnFondo: 0,
    tAclarado: null, relevos: [], disparos: [], co2Max: 0, semillaDisuelta: false, volDestilado: 0, kgAguaPurgada: 0,
    finos30: 0,
    ciclosFN: [], o2FN: null, iniFiltracion: null, finFiltracion: null, pmaxFN: 0, lavadosTorta: [], cargasC215: [],
    finosT208: 0, iniSoplado: null, finSoplado: null, iniSecadoFN: null, pminSecado: null, tmaxProducto: 20,
    agitoPastosa: false, aireEnFN: false, iniEnfriado: null, tDescargaFN: null, pDescargaFN: null, iniEnvasado: null,
    finEnvasado: null, derramado: 0, verificacionBascula: null,
  };
}

function inputsIniciales(): Inputs {
  const valvulas = Object.fromEntries(TODAS_VALVULAS.map((v) => [v, ABIERTAS_INICIO[v] ?? 0])) as Record<ValvulaId, number>;
  const motores = Object.fromEntries(MOTORES_IDS.map((m) => [m, false])) as Record<MotorId, boolean>;
  motores["P-204J"] = true; // la circulación de la camisa está siempre en marcha
  const presel = Object.fromEntries(
    TOTALES_IDS.map((id) => [id, { kg: 0, preaviso: TOTALIZADORES[id].preavisoDef, anticipo: TOTALIZADORES[id].anticipoDef }]),
  ) as Inputs["presel"];
  return {
    valvulas,
    motores,
    agitSp: 90,
    lazos: {
      "TIC-204": { modo: "AUTO", sp: 20, out: 0, on: false, rampa: null, limiteDT: 50 },
      "TIC-204J": { modo: "MAN", sp: 20, out: 0, on: true, rampa: null },
      "PIC-204": { modo: "AUTO", sp: 0.05, out: 0, on: false, rampa: null, pModo: "presion" },
      "FIC-205": { modo: "AUTO", sp: 600, out: 0, on: false, rampa: null },
    },
    frio: "agua",
    sondaControl: "A",
    presel,
    purgaS204: "MAN",
    corteAuto: false,
    etiqueta: "Limpio",
  };
}

const fasesVacias = (): Fases => ({ reposoDesde: null, f: 0, capaIntermedia: 0, condInicial: null });

/**
 * Estado al empezar el lote (tramo A): R-204 limpio, vacío y con aire; HT-211, HT-213, HT-214 y HT-205 llenos y
 * aprobados; HT-212 vacío; receptores vacíos (salvo con la avería «receptor»: 600 L en D-204); P-204J en marcha; XV-CC,
 * HV-205, HV-204F y HV-206F abiertas. Los tramos B–E saldrán de `tramos.ts` (fase 5).
 */
export function newState(o: NuevoLote = {}): State {
  const aire = (P2.pAtm * 1e5 * P2.volTotalR) / (P2.R * 293.15); // mol de aire en el R-204 vacío
  const rec = (m: State["recipientes"]["R-204"]["m"], T = 20, pGas = P2.pAtm + 0.03) => ({ m, T, pGas });
  const averias = o.averias ?? [];
  const recipientes: State["recipientes"] = {
    "HT-211": rec(solucionAX21(2650)),
    "HT-212": rec(masaVacia()),
    "HT-213": rec(masa({ bic: 40, agua: 760 })),
    "HT-214": rec(masa({ tol: 300 }), 6),
    "HT-205": rec(masa({ b: 650 })),
    "R-204": rec(masaVacia(), 20, P2.pAtm),
    "S-204": rec(masaVacia(), 20, P2.pAtm),
    "S-206": rec(masaVacia(), 20, P2.pAtm),
    "D-204": rec(averias.includes("receptor") ? masa({ tol: 522 }) : masaVacia(), 20, P2.pAtm),
    "T-207": rec(masaVacia(), 20, P2.pAtm),
    "T-208": rec(masaVacia(), 20, P2.pAtm),
    "T-209": rec(masaVacia(), 20, P2.pAtm),
    "T-210": rec(masa({ tol: 8700 }), 20, P2.pAtm),
    "C-215": rec(masaVacia(), 20, P2.pAtm),
    "FN-210": rec(masaVacia(), 20, P2.pAtm),
    "D-210": rec(masaVacia(), 20, P2.pAtm),
  };
  const valvulas = Object.fromEntries(
    TODAS_VALVULAS.map((v) => {
      const pos = ABIERTAS_INICIO[v] ?? 0;
      return [v, { cmd: pos, pos, estado: pos > 5 ? "abierta" : "cerrada", tCmd: 0, bloqueo: null }];
    }),
  ) as State["valvulas"];
  const motores = Object.fromEntries(
    MOTORES_IDS.map((m) => [m, { marcha: m === "P-204J", funciona: m === "P-204J", disparado: false }]),
  ) as State["motores"];
  const faults: FaultState[] = averias.map((id) => ({
    id, estado: "pendiente", desde: null, fin: null, aviso: null, reparacion: null, respuesta: null, pistas: 0, dato: 0,
  }));
  return {
    version: 2,
    t: 0,
    tramo: o.tramo ?? "A",
    modo: o.modo ?? "realista",
    destinoHoja: o.destinoHoja ?? "FN-210",
    recipientes,
    fases: { "R-204": fasesVacias(), "S-206": fasesVacias() },
    r: {
      nN2: aire * 0.791, nO2: aire * 0.209, nCO2: 0,
      tj: 20, tjIn: 20, tjOut: 20, circ: P2.circNominal,
      pDisco: 0, discoRoto: false, psvAbierta: false, rpm: 0, barrera: 65, espuma: false, hirviendo: false, tv: 20,
      cristal: { sembrado: null, nucleacion: "no", finos: 0, costra: 0 },
      tcu: { medio: "agua", cambiandoHasta: null, u: 0, iMasa: 0, iJacket: 0, jSpCalc: 20, expansion: 55 },
      tmSensorCongelado: null, sinCorriente: false, sinAire: false, paroEmergencia: false,
    },
    receptores: {
      "C-215": { listo: true, mTorta: 0, liquido: 0 },
      "FN-210": { listo: false, mTorta: 0, liquido: 0 }, // listo al inertizarlo (paso preparacionFN)
    },
    fn: {
      retenido: masaVacia(), T: 20, tj: 20, spCamisa: 20, p: P2.pAtm, o2: 20.9, altura: 100, alturaSp: 100,
      grietas: false, talon: P2.talonFN, vaciadoKg: 0,
    },
    cf: { rpm: 0, sp: 800, retenido: masaVacia(), rasqueteoHasta: null, rasqueteoKg: 0, cargaMaxLiquido: 0 },
    envasado: { enBascula: null, cerrados: [], m: masaVacia() },
    muestrasSecado: [],
    valvulas,
    valvulasLazo: { "PV-204N": 0, "PV-204V": 0, "PV-204P": 0, "TV-204H": 0, "TV-204W": 0, "TV-204G": 0 },
    motores,
    totales: Object.fromEntries(TOTALES_IDS.map((id) => [id, 0])) as State["totales"],
    caudales: Object.fromEntries(LINEAS_IDS.map((id) => [id, 0])) as State["caudales"],
    bIndicado: 0,
    bAlimentado: 0,
    mDescargado: 0,
    cronometros: cronometrosIniciales(),
    campo: [],
    trips: [],
    alarms: [],
    faults,
    hist: [],
    samples: [],
    registros: registrosIniciales(),
    pausas: [],
    eventos: [],
    auditoria: [],
    inputs: inputsIniciales(),
    observaciones: { "SG-204": null, "SG-204F": null, "SG-204S": null, "SG-206": null },
    interno: {
      mezclado: { "R-204": false, "S-206": false }, cont: {}, enConsigna: false, spAnterior: 20, co2Ahora: 0,
      agitAntes: false, bolaUsada: false, entraBola: false, purgaKg: 0, fondoCristal: 0, nucleaDesde: null,
      ventana: null, flash: 0,
    },
  };
}

/* ───────────────────────────── Válvulas, motores, campo ───────────────────────────── */

const posFallo = (id: XvId) => (VALVULAS[id].fallo === "FO" ? 100 : 0);

function textoEstado(cmd: number, pos: number, discrepancia: boolean) {
  if (discrepancia) return "discrepancia" as const;
  if (cmd >= 50) return pos >= 95 ? ("abierta" as const) : ("abriendo" as const);
  return pos <= 5 ? ("cerrada" as const) : ("cerrando" as const);
}

function moverValvulas(s: State) {
  for (const id of XVS) {
    const v = s.valvulas[id];
    const forzada = s.r.sinAire ? null : forzadaCerrada(s, id);
    const pedido = s.r.sinAire ? posFallo(id) : forzada ? 0 : s.inputs.valvulas[id] >= 50 ? 100 : 0;
    v.bloqueo = s.r.sinAire ? "Sin aire de instrumentos: posición de fallo" : forzada;
    if (pedido !== v.cmd) {
      v.cmd = pedido;
      v.tCmd = s.t;
    }
    // XV-211 (htValvula) y XV-205 (valvulaB) se quedan al 20 % al mandarlas cerrar: sigue pasando caudal
    const atascada = v.cmd === 0 && v.pos > 20 && ((id === "XV-211" && activa(s, "htValvula")) || (id === "XV-205" && activa(s, "valvulaB")));
    const destino = atascada ? 20 : v.cmd;
    const d = destino - v.pos;
    v.pos += Math.sign(d) * Math.min(Math.abs(d), P2.carrera);
    const llega = v.cmd >= 50 ? v.pos >= 95 : v.pos <= 5;
    const disc = !llega && s.t - v.tCmd > P2.discrepancia;
    v.estado = textoEstado(v.cmd, v.pos, disc);
    setAlarm(s, `ZA-${id}`, disc);
  }
  for (const id of HVS) {
    const v = s.valvulas[id];
    v.pos = v.cmd;
    v.estado = v.pos <= 5 ? "cerrada" : "abierta"; // una HV reguladora al 50 % está «abierta» (al 50 %)
  }
}

function moverMotores(s: State) {
  for (const id of MOTORES_IDS) {
    const m = s.motores[id];
    m.marcha = s.inputs.motores[id] && !m.disparado;
    m.funciona = m.marcha && !s.r.sinCorriente;
  }
  // Agitador con variador: va a su consigna con una constante de unos 8 s (v1)
  const obj = s.motores["M-204"].funciona ? Math.min(Math.max(s.inputs.agitSp, 0), P2.rpmMax) : 0;
  s.r.rpm += (obj - s.r.rpm) / 8;
  if (s.r.rpm < 0.5 && obj === 0) s.r.rpm = 0;
  s.r.circ = s.motores["P-204J"].funciona || s.motores["P-204JB"].funciona ? P2.circNominal : 0;
}

function procesarCampo(s: State) {
  const a = s.campo[0];
  if (!a || a.hasta > s.t) return;
  s.campo.shift();
  aplicarCampo(s, a.comando);
}

function registrarHist(s: State) {
  if (s.t % 10 !== 0) return;
  s.hist.push({
    t: s.t, tm: tmControl(s), tj: s.r.tj, tjIn: s.r.tjIn, tjOut: s.r.tjOut, sp: s.inputs.lazos["TIC-204"].sp,
    p: pGauge(s), pAbs: s.recipientes["R-204"].pGas * 1000, feed: s.caudales["HT205-R204"], nivel: volumen(s, "R-204"),
    rpm: s.r.rpm, tv: s.r.tv, lr: volumen(s, "D-204"),
    cond: s.caudales["R204-FONDO"] > 0.01 ? faseInferior(s, "R-204").cond : 0,
    tfn: tiFN(s), pfn: s.fn.p * 1000, tjfn: s.fn.tj, lodfn: lodFN(s),
  });
  // Muestra cada 10 s en las últimas 2 h y cada 60 s del resto (9.1)
  const corte = s.t - 2 * 3600;
  if (s.t % 600 === 0 && s.hist.length > 800 && s.hist[0].t < corte) {
    s.hist = s.hist.filter((h) => h.t >= corte || h.t % 60 === 0);
  }
}

/* ───────────────────────────── Paso de tiempo ───────────────────────────── */

/**
 * Avanza el tiempo `dt` segundos, en pasos de 1 s de planta. Cada segundo: acciones de campo, averías, interlocks,
 * motores y válvulas, lazos, trasvases y fondo, reposo, neutralización, reacción, camisa, masa y ebullición, gas,
 * avisos de carga, registros, cronómetros, alarmas y pausas.
 */
export function step(s: State, dt = 1) {
  const n = Math.max(1, Math.round(dt));
  for (let k = 0; k < n; k++) paso(s);
}

function paso(s: State) {
  s.t += 1;
  procesarCampo(s);
  activarAverias(s);
  interlocks(s);
  moverMotores(s);
  moverValvulas(s);
  controlTemperatura(s);
  controlPresion(s);
  valvulasLazo(s);
  for (const id of LINEAS_IDS) s.caudales[id] = 0;
  trasvasesHT(s);
  dosificarB(s);
  fondo(s);
  bombas(s);
  reposo(s);
  neutralizar(s);
  descarga(s);
  aislamiento(s);
  const qr = reaccion(s) + cristalizar(s);
  const qj = camisa(s);
  masaYEbullicion(s, qj, qr);
  bolaCabeza(s);
  gas(s);
  s.caudales["CW-E204"] = activa(s, "condensador") ? 0 : 20 * (s.valvulas["XV-CC"].pos / 100);
  avisosCarga(s);
  registros(s);
  ciclos(s);
  registrosCristal(s);
  cronometros(s);
  alarmas(s, feedIndicado(s));
  pausasProceso(s);
  evaluarRespuestas(s);
  if ((P2.turnos as readonly number[]).includes(s.t)) {
    pausar(s, "turno", `Cambio de turno a las ${fmtHora(s.t)}: anota el parte de relevo en la hoja`);
  }
  registrarHist(s);
}

/* ───────────────────────────── Mandos ───────────────────────────── */

const MIRILLA_TEXTO: Record<Mirilla, string> = {
  "SG-204": "la mirilla del reactor SG-204",
  "SG-204F": "la mirilla de línea SG-204F",
  "SG-204S": "la bola de cabeza S-204",
  "SG-206": "la bola de fondo S-206",
};

function textoCampo(c: Comando): string {
  if (c.tipo === "valvula") return `En campo: dejando ${c.id} al ${fmt(c.valor, 0)} %`;
  if (c.tipo === "campo") {
    if (c.accion === "sembrar") return `En campo: sembrando ${fmt(c.kg, 1)} kg por la tolva SH-204`;
    if (c.accion === "muestra") return `En campo: tomando muestra (${c.que === "ipc" ? "control en proceso" : c.que === "ph" ? "pH de la acuosa" : "Karl Fischer"})`;
    if (c.accion === "rellenarBarrera") return "En campo: rellenando el líquido de barrera";
    if (c.accion === "muestraSecado") return c.que === "lod" ? "En campo: tomando muestra del FN-210 para la pérdida por secado (LOD)" : "En campo: tomando la muestra del producto para Calidad";
    if (c.accion === "verificarBascula") return "En campo: verificando WI-210E con la pesa patrón de 20 kg";
    return `En campo: mirando ${MIRILLA_TEXTO[c.que]}`;
  }
  return "En campo";
}

/** pH de la fase acuosa (3.3): 8,2 si sobra bicarbonato, 4,5 si falta (VE). Sin acuosa, el del agua (VE). */
function phAcuosa(m: State["recipientes"]["R-204"]["m"]) {
  if (reparto(m).aguaLibre <= 0.5) return 7.0;
  if (m.bic > 0.5) return 8.2;
  return m.ha > 0.05 ? 4.5 : 6.8;
}

/** Efecto de una acción de campo al terminar (o al momento en el modo aprendizaje). */
function aplicarCampo(s: State, c: Comando) {
  if (c.tipo === "valvula") {
    const v = s.valvulas[c.id];
    auditar(s, "operador", c.id, `${fmt(v.cmd, 0)} %`, `${fmt(c.valor, 0)} %`);
    v.cmd = c.valor;
    v.pos = c.valor;
    v.tCmd = s.t;
    s.inputs.valvulas[c.id] = c.valor;
    evento(s, `${c.id} al ${fmt(c.valor, 0)} % en campo`);
    return;
  }
  if (c.tipo !== "campo") return;
  const R = s.recipientes["R-204"].m;
  if (c.accion === "sembrar") {
    R.ax22s += c.kg;
    s.r.cristal.sembrado = s.t;
    s.registros.siembra = { t: s.t, tm: tmReal(s), kg: c.kg };
    evento(s, `Siembra de ${fmt(c.kg, 1)} kg a ${fmt(tmReal(s), 1)} °C`);
  } else if (c.accion === "muestra") {
    if (c.que === "ipc") {
      const total = R.b + R.ax22 + R.ax22s + R.imp;
      const bRes = total > 0 ? (R.b / total) * 100 : 0;
      const imp = R.ax22 + R.ax22s + R.imp > 0 ? (R.imp / (R.ax22 + R.ax22s + R.imp)) * 100 : 0;
      s.samples.push({ que: "ipc", t: s.t, ready: s.t + 30 * 60, bResidual: redondea(bRes, 2), impureza: redondea(imp, 2), conversion: redondea(100 - bRes, 2) });
    } else if (c.que === "ph") {
      s.samples.push({ que: "ph", t: s.t, ready: s.t + 2 * 60, ph: phAcuosa(R) });
    } else {
      const r = reparto(R);
      const agua = r.organicaKg > 0 ? ((R.agua - r.aguaLibre) / r.organicaKg) * 100 : 0;
      s.samples.push({ que: "kf", t: s.t, ready: s.t + 30 * 60, agua: redondea(agua, 3) });
    }
    evento(s, `Muestra ${c.que.toUpperCase()} tomada`);
  } else if (c.accion === "rellenarBarrera") {
    s.r.barrera = 65;
    evento(s, "Líquido de barrera rellenado");
  } else if (c.accion === "muestraSecado") {
    if (c.que === "lod") {
      const lod = redondea(lodFN(s), 2);
      s.muestrasSecado.push({ que: "lod", t: s.t, ready: s.t + P2.lodLab, lod });
      evento(s, "Muestra del FN-210 para la pérdida por secado (LOD) tomada");
    } else {
      const n = s.envasado.cerrados.length + (s.envasado.enBascula ? 1 : 0);
      s.muestrasSecado.push({ que: "qc", t: s.t, ready: s.t, envase: Math.max(1, n) });
      evento(s, `Muestra del producto para Calidad tomada (envase ${Math.max(1, n)})`);
    }
  } else if (c.accion === "verificarBascula") {
    const leido = redondea(20 * (activa(s, "bascula") ? 1 - P2.errorBascula : 1), 1);
    s.registros.verificacionBascula = { t: s.t, leido };
    evento(s, `Verificación de WI-210E con la pesa de 20 kg: marca ${fmt(leido, 1)} kg`);
  } else {
    const texto = String(valor(s, c.que));
    s.observaciones[c.que] = { t: s.t, texto };
    evento(s, `Lectura de ${MIRILLA_TEXTO[c.que]}: ${texto}`);
  }
}

function aCampo(s: State, c: Comando) {
  if (s.modo === "aprendizaje") {
    aplicarCampo(s, c);
    return;
  }
  const ultima = s.campo.length ? s.campo[s.campo.length - 1].hasta : s.t;
  const hasta = Math.max(ultima, s.t) + P2.campo;
  s.campo.push({ texto: textoCampo(c), hasta, comando: c });
}

/**
 * Único modo de cambiar el estado desde la pantalla. Devuelve null si se hizo, o el motivo del rechazo en texto (que
 * también queda en el registro de acciones).
 */
export function mandar(s: State, c: Comando): string | null {
  const rechazo = (texto: string) => {
    evento(s, `Rechazado: ${texto}`);
    return texto;
  };
  switch (c.tipo) {
    case "valvula": {
      const def = VALVULAS[c.id];
      if (!def) return rechazo(`No existe la válvula ${c.id as string}`);
      if (!Number.isFinite(c.valor) || c.valor < 0 || c.valor > 100) return rechazo(`${c.id}: la apertura va de 0 a 100 %`);
      if (def.tipo === "HV") {
        if (!def.reguladora && c.valor !== 0 && c.valor !== 100) return rechazo(`${c.id} es de bola: 0 o 100 %`);
        aCampo(s, c);
        return null;
      }
      if (c.valor !== 0 && c.valor !== 100) return rechazo(`${c.id} es todo/nada: abrir (100) o cerrar (0)`);
      if (s.r.sinAire) return rechazo(`${c.id} no se mueve: no hay aire de instrumentos`);
      const b = bloqueoValvula(s, c.id, c.valor);
      if (b) return rechazo(b);
      auditar(s, "operador", c.id, s.inputs.valvulas[c.id] >= 50 ? "abrir" : "cerrar", c.valor >= 50 ? "abrir" : "cerrar");
      s.inputs.valvulas[c.id] = c.valor;
      evento(s, `${c.valor >= 50 ? "Abrir" : "Cerrar"} ${c.id}`);
      return null;
    }
    case "motor": {
      if (c.marcha) {
        const b = bloqueoMotor(s, c.id);
        if (b) return rechazo(b);
      }
      auditar(s, "operador", c.id, s.inputs.motores[c.id] ? "marcha" : "paro", c.marcha ? "marcha" : "paro");
      s.inputs.motores[c.id] = c.marcha;
      evento(s, `${c.marcha ? "Arrancar" : "Parar"} ${c.id}`);
      return null;
    }
    case "agitador": {
      if (!Number.isFinite(c.sp) || c.sp < 0 || c.sp > 120) return rechazo("M-204: la consigna va de 0 a 120 rpm");
      auditar(s, "operador", "M-204 consigna", `${fmt(s.inputs.agitSp, 0)} rpm`, `${fmt(c.sp, 0)} rpm`);
      s.inputs.agitSp = c.sp;
      return null;
    }
    case "lazo": {
      const lz = s.inputs.lazos[c.id];
      const def = LAZOS[c.id];
      const ch = c.cambios;
      if (ch.modo && !def.modos.includes(ch.modo)) return rechazo(`${c.id} no tiene modo ${ch.modo}`);
      const pModo = ch.pModo ?? lz.pModo;
      if (ch.sp !== undefined) {
        const [lo, hi] = c.id === "PIC-204" && pModo === "vacio" ? [50, 1100] : def.spRango;
        if (!Number.isFinite(ch.sp) || ch.sp < lo || ch.sp > hi) return rechazo(`${c.id}: la consigna va de ${fmt(lo, 0)} a ${fmt(hi, 0)}`);
      }
      if (ch.out !== undefined) {
        const [lo, hi] = def.outRango;
        if (!Number.isFinite(ch.out) || ch.out < lo || ch.out > hi) return rechazo(`${c.id}: la salida va de ${lo} a ${hi} %`);
      }
      if (ch.limiteDT !== undefined && (c.id !== "TIC-204" || ch.limiteDT < 5 || ch.limiteDT > 50)) {
        return rechazo("El límite camisa-masa solo está en TIC-204 y va de 5 a 50 °C");
      }
      if (ch.pModo !== undefined && c.id !== "PIC-204") return rechazo("Solo PIC-204 tiene modo presión o vacío");
      if (ch.pModo !== undefined && ch.pModo !== lz.pModo && ch.sp === undefined) {
        return rechazo("PIC-204: al cambiar de modo presión a vacío (o al revés) pon también la consigna en su unidad");
      }
      if (ch.rampa && (ch.rampa.porHora === 0 || !Number.isFinite(ch.rampa.porHora) || !Number.isFinite(ch.rampa.destino))) return rechazo(`${c.id}: rampa no válida`);
      const antes = JSON.stringify(lz);
      Object.assign(lz, ch);
      auditar(s, "operador", c.id, antes, JSON.stringify(lz));
      evento(s, `${c.id}: ${describirCambios(ch)}`);
      return null;
    }
    case "frio":
      if (s.inputs.frio === c.valor) return null;
      auditar(s, "operador", "Medio de frío", s.inputs.frio, c.valor);
      s.inputs.frio = c.valor;
      evento(s, `Medio de frío: ${c.valor === "agua" ? "agua de torre" : "glicol"}`);
      return null;
    case "sonda":
      auditar(s, "operador", "Sonda de control", s.inputs.sondaControl, c.valor);
      s.inputs.sondaControl = c.valor;
      evento(s, `TIC-204 usa la sonda TI-204${c.valor}`);
      return null;
    case "preseleccion": {
      if (!Number.isFinite(c.kg) || c.kg < 0) return rechazo(`${c.id}: cantidad no válida`);
      const p = s.inputs.presel[c.id];
      const antes = `${fmt(p.kg, 0)} kg`;
      p.kg = c.kg;
      if (c.preaviso !== undefined) p.preaviso = Math.max(0, c.preaviso);
      if (c.anticipo !== undefined) p.anticipo = Math.max(0, c.anticipo);
      auditar(s, "operador", `${c.id} objetivo`, antes, `${fmt(c.kg, 0)} kg`);
      evento(s, `${c.id}: ${TOTALIZADORES[c.id].corta ? "preselección" : "cantidad objetivo"} ${fmt(c.kg, 0)} kg`);
      return null;
    }
    case "totalizadorACero":
      auditar(s, "operador", c.id, `${fmt(s.totales[c.id], 1)} kg`, "0 kg");
      s.totales[c.id] = 0;
      if (c.id === "FQ-205") s.bIndicado = 0;
      evento(s, `${c.id} a cero`);
      return null;
    case "purgaS204":
      s.inputs.purgaS204 = c.valor;
      evento(s, `Purga de S-204 en ${c.valor}`);
      return null;
    case "corteAuto":
      s.inputs.corteAuto = c.valor;
      evento(s, `Corte automático por conductividad ${c.valor ? "activado" : "desactivado"}`);
      return null;
    case "campo": {
      if (c.accion === "sembrar" && (!Number.isFinite(c.kg) || c.kg <= 0 || c.kg > 5)) return rechazo("La tolva SH-204 admite hasta 5 kg");
      if (c.accion === "muestra") {
        if (volumen(s, "R-204") < 100) return rechazo("No hay masa en el reactor para muestrear");
        if (c.que !== "ph" && s.r.rpm < 45) return rechazo("Con el agitador parado la muestra no es representativa: agita antes de muestrear");
        if (c.que === "ph" && reparto(s.recipientes["R-204"].m).aguaLibre <= 0.5) return rechazo("No hay fase acuosa en el reactor para medir el pH");
        if (s.samples.some((x) => x.ready > s.t && x.que === c.que)) return rechazo("Ya hay una muestra de ese tipo pendiente; espera el resultado");
      }
      if (c.accion === "muestraSecado") {
        if (c.que === "lod") {
          if (solidoDe(s.recipientes["FN-210"].m) < 20) return rechazo("No hay torta en el FN-210 para muestrear");
          if (s.fn.p < P2.pAtm - 0.05 || s.fn.p > P2.pAtm + 0.05) return rechazo("El tomamuestras del FN-210 solo se abre a presión atmosférica: rompe el vacío con N₂ antes");
          if (s.muestrasSecado.some((x) => x.que === "lod" && x.ready > s.t)) return rechazo("Ya hay una muestra de LOD pendiente; espera el resultado");
        } else if (!s.envasado.enBascula && s.envasado.cerrados.length === 0) return rechazo("Aún no hay producto envasado que muestrear");
      }
      if (c.accion === "verificarBascula" && s.envasado.enBascula && s.envasado.enBascula.kg > 0) return rechazo("Para verificar la báscula, quita antes el envase con producto");
      aCampo(s, c);
      return null;
    }
    case "camisaFN": {
      if (!Number.isFinite(c.sp) || c.sp < 5 || c.sp > 90) return rechazo("TIC-210: la consigna va de 5 a 90 °C");
      auditar(s, "operador", "TIC-210 consigna", `${fmt(s.fn.spCamisa, 1)} °C`, `${fmt(c.sp, 1)} °C`);
      s.fn.spCamisa = c.sp;
      evento(s, `TIC-210: camisa del FN-210 a ${fmt(c.sp, 1)} °C`);
      return null;
    }
    case "palasFN": {
      if (!Number.isFinite(c.altura) || c.altura < 0 || c.altura > 100) return rechazo("M-210: la altura de las palas va de 0 a 100 %");
      auditar(s, "operador", "M-210 altura", `${fmt(s.fn.alturaSp, 0)} %`, `${fmt(c.altura, 0)} %`);
      s.fn.alturaSp = c.altura;
      evento(s, `M-210: palas a ${fmt(c.altura, 0)} %`);
      return null;
    }
    case "centrifuga": {
      if (!Number.isFinite(c.sp) || c.sp < 0 || c.sp > 1200) return rechazo("SIC-215: la consigna va de 0 a 1200 rpm");
      auditar(s, "operador", "SIC-215 consigna", `${fmt(s.cf.sp, 0)} rpm`, `${fmt(c.sp, 0)} rpm`);
      s.cf.sp = c.sp;
      evento(s, `C-215 a ${fmt(c.sp, 0)} rpm`);
      return null;
    }
    case "rasquetear": {
      const b = empezarRasqueteo(s);
      if (b) return rechazo(b);
      auditar(s, "operador", "Rasqueta C-215", "arriba", "ciclo");
      return null;
    }
    case "envase": {
      const E = s.envasado;
      if (c.accion === "poner") {
        if (E.enBascula) return rechazo("Ya hay un envase en la báscula: ciérralo antes de poner otro");
        E.enBascula = { envase: c.envase, kg: 0, desde: s.t };
        evento(s, `${c.envase === "bidon" ? "Bidón" : "Big-bag"} vacío en la báscula WI-210E (tara hecha)`);
        return null;
      }
      const e = E.enBascula;
      if (!e) return rechazo("No hay envase en la báscula");
      if (s.valvulas["XV-210D"].pos > 5) return rechazo("Cierra XV-210D antes de cerrar el envase");
      if (e.kg < 0.05) {
        E.enBascula = null;
        evento(s, "Envase vacío retirado de la báscula");
        return null;
      }
      const n = E.cerrados.length + 1;
      const indicado = redondea(pesoBascula(s), 1);
      const etiqueta = `Lote ficticio AX-22 · envase ${n} · ${fmt(indicado, 1)} kg netos`;
      E.cerrados.push({ n, envase: e.envase, neto: redondea(e.kg, 2), indicado, etiqueta, t: s.t, tProducto: redondea(s.recipientes["FN-210"].T, 1) });
      E.enBascula = null;
      evento(s, `Envase ${n} cerrado y etiquetado: ${fmt(indicado, 1)} kg en la báscula`);
      if (solidoDe(s.recipientes["FN-210"].m) <= s.fn.talon + 0.5 && s.registros.finEnvasado === null) {
        s.registros.finEnvasado = s.t;
        evento(s, `Fin del envasado: ${n} envases`);
      }
      return null;
    }
    case "ackAlarma":
      ackAlarm(s, c.id);
      return null;
    case "rearme":
      if (c.id === "I-10") {
        s.r.paroEmergencia = false;
        s.trips = s.trips.filter((x) => x !== "I-10");
        setAlarm(s, "ESD", false);
        evento(s, "Rearme del paro de emergencia");
      } else {
        s.motores[c.id].disparado = false;
        s.inputs.motores[c.id] = false;
        evento(s, `Rearme de ${c.id}`);
      }
      return null;
    case "paroEmergencia":
      s.r.paroEmergencia = true;
      if (!s.trips.includes("I-10")) {
        s.trips.push("I-10");
        s.registros.disparos.push({ t: s.t, id: "I-10" });
      }
      setAlarm(s, "ESD", true);
      auditar(s, "operador", "Paro de emergencia", "normal", "activado");
      evento(s, "Paro de emergencia del R-204");
      return null;
    case "etiqueta":
      auditar(s, "operador", "Etiqueta del R-204", s.inputs.etiqueta, c.valor);
      s.inputs.etiqueta = c.valor;
      evento(s, `Etiqueta: ${c.valor}`);
      return null;
  }
}

function describirCambios(ch: Partial<{ modo: string; sp: number; out: number; on: boolean; limiteDT: number; pModo: string; rampa: { destino: number; porHora: number } | null }>) {
  const p: string[] = [];
  if (ch.on !== undefined) p.push(ch.on ? "en servicio" : "fuera de servicio");
  if (ch.modo) p.push(`modo ${ch.modo}`);
  if (ch.pModo) p.push(`modo ${ch.pModo}`);
  if (ch.sp !== undefined) p.push(`consigna ${fmt(ch.sp, 2)}`);
  if (ch.out !== undefined) p.push(`salida ${fmt(ch.out, 0)} %`);
  if (ch.limiteDT !== undefined) p.push(`límite camisa-masa ${fmt(ch.limiteDT, 0)} °C`);
  if (ch.rampa) p.push(`rampa a ${fmt(ch.rampa.destino, 1)} a ${fmt(ch.rampa.porHora, 1)} por hora`);
  if (ch.rampa === null) p.push("sin rampa");
  return p.join(", ");
}

/* ───────────────────────────── Lecturas ───────────────────────────── */

function vistaFases(s: State, id: "R-204" | "S-206"): string {
  const m = s.recipientes[id].m;
  const v = litros(m);
  if (v < 1) return "Vacía: se ve el fondo";
  const r = reparto(m);
  const fa = s.fases[id];
  const agitado = id === "R-204" && s.r.rpm > 0;
  if (id === "R-204" && s.r.espuma) return "Espuma sobre la superficie";
  if (m.ax22s + m.semilla > 5) return agitado ? "Suspensión blanca que se mueve con el agitador" : "Los cristales se van al fondo";
  if (r.acuosaL < 1) return id === "R-204" && s.r.hirviendo ? "Hierve: burbujas en la superficie" : "Solución amarilla transparente, una sola fase";
  if (agitado || (fa.reposoDesde === null && fa.f < 0.05)) return "Mezcla turbia: las dos fases dispersas";
  if (fa.f < 0.5) return "Turbia; empieza a verse la interfase";
  const banda = Math.round(r.acuosaL * (1 - fa.f));
  if (fa.f < 0.97) return `Interfase visible; banda turbia de unos ${banda} L`;
  return fa.capaIntermedia > 30 ? "Interfase con una capa intermedia gruesa, como nata" : "Interfase nítida, franja fina de nata";
}

function vistaLineaFondo(s: State, id: "R-204" | "S-206", caudal: number): string {
  if (caudal <= 0.1) return "Línea parada";
  const f = faseInferior(s, id);
  switch (f.tipo) {
    case "acuosa": return "Acuosa transparente";
    case "intermedia": return "Turbia, con nata";
    case "banda": return "Mezcla de las dos fases";
    case "organica": return "Orgánica amarilla";
    case "suspension": return "Suspensión blanca";
    default: return "Línea vacía";
  }
}

/** Valor crudo de cada instrumento (número o texto). */
function valor(s: State, tag: string): number | string {
  const R = s.recipientes["R-204"];
  const kgHT = (id: RecipienteId) => kgTotal(s.recipientes[id].m);
  const cFondo = s.caudales["R204-FONDO"];
  const cBola = s.caudales["S206-FONDO"];
  switch (tag) {
    case "TI-204A": return tmSondaA(s);
    case "TI-204B": return R.T;
    case "TI-204": return tmControl(s);
    case "TDI-204": return s.r.tj - R.T;
    case "PI-204": return R.pGas - P2.pAtm;
    case "PI-204.abs": return R.pGas * 1000;
    case "PI-204D": return s.r.pDisco;
    case "LI-204": return volumen(s, "R-204") * (s.r.espuma ? 1.05 : 1);
    case "LI-204.pct": return nivelPct(s, "R-204") * (s.r.espuma ? 1.05 : 1);
    case "SI-204": return s.r.rpm;
    case "JI-204": return volumen(s, "R-204") < 500 ? 0.7 * 2.4 * (s.r.rpm / 90) ** 3 : 2.4 * (s.r.rpm / 90) ** 3;
    case "AI-204": return o2(s);
    case "LI-204S": return s.r.barrera;
    case "SG-204": return vistaFases(s, "R-204");
    case "TI-204J": return s.r.tj;
    case "TI-204JE": return s.r.tjIn;
    case "TI-204JS": return s.r.tjOut;
    case "FI-204J": return s.r.circ;
    case "LI-204J": return s.r.tcu.expansion;
    case "QI-204": return qCamisa(s) / 1000;
    case "TV-204H":
    case "TV-204W":
    case "TV-204G": return s.valvulasLazo[tag as ValvulaLazoId];
    case "TI-204V": return s.r.tv;
    case "TI-CC": {
      const kw = (s.caudales["R204-E204"] * 360) / 3600; // kg/h × 360 kJ/kg
      const agua = abiertaOPedida(s, "XV-CC") && !activa(s, "condensador") ? 20 : 0;
      return agua > 0 ? 15 + kw / ((agua * 1000 * 4.18) / 3600) : 15;
    }
    case "FI-CC": return abiertaOPedida(s, "XV-CC") && !activa(s, "condensador") ? 20 * (s.valvulas["XV-CC"].pos / 100) : 0;
    case "FI-V": return s.registros.vaporVenteo;
    case "LI-204I": return reparto(s.recipientes["S-204"].m, false).aguaLibre;
    case "SG-204S": {
      const r = reparto(s.recipientes["S-204"].m, false);
      const vol = volumen(s, "S-204");
      if (vol < 1) return "Vacía";
      return `Agua abajo: ${Math.round(r.acuosaL)} L; tolueno arriba${vol > 150 ? ", rebosando al reactor" : ""}`;
    }
    case "LI-204R": return volumen(s, "D-204");
    case "LI-204R.pct": return nivelPct(s, "D-204");
    case "WI-211": return kgHT("HT-211");
    case "WI-212": return kgHT("HT-212");
    case "WI-213": return kgHT("HT-213");
    case "WI-214": return kgHT("HT-214");
    case "WI-205": return kgHT("HT-205");
    case "WQ-211":
    case "WQ-212A":
    case "WQ-212":
    case "WQ-213":
    case "WQ-214":
    case "FQ-205": return tag === "FQ-205" ? s.bIndicado : s.totales[tag as TotalizadorId];
    case "FI-211": return s.caudales["HT211-R204"];
    case "FI-212": return s.caudales["HT212-R204"];
    case "FI-213": return s.caudales["HT213-R204"];
    case "FI-214": return s.caudales["HT214-R204"];
    case "PI-211": return s.recipientes["HT-211"].pGas - P2.pAtm;
    case "PI-212": return s.recipientes["HT-212"].pGas - P2.pAtm;
    case "PI-213": return s.recipientes["HT-213"].pGas - P2.pAtm;
    case "PI-214": return s.recipientes["HT-214"].pGas - P2.pAtm;
    case "TI-214": return s.recipientes["HT-214"].T;
    case "LSHH-212": return nivelPct(s, "HT-212") >= 95 ? "Activado (HT-212 lleno)" : "Normal";
    case "FI-205": return feedIndicado(s);
    case "AI-204C":
      if (activa(s, "conductimetro")) return Math.max(averia(s, "conductimetro")?.dato ?? 30, 25);
      return cFondo > 0.1 ? faseInferior(s, "R-204").cond : 0;
    case "SG-204F": return vistaLineaFondo(s, "R-204", cFondo);
    case "LI-206": return volumen(s, "S-206");
    case "LI-206.pct": return nivelPct(s, "S-206");
    case "LI-206I": {
      const r = reparto(s.recipientes["S-206"].m);
      return r.acuosaL * Math.max(s.fases["S-206"].f, 0);
    }
    case "AI-206C": return cBola > 0.1 ? faseInferior(s, "S-206").cond : 0;
    case "SG-206": return vistaFases(s, "S-206");
    case "LI-207": return nivelPct(s, "T-207");
    case "LI-207.kg": return kgTotal(s.recipientes["T-207"].m);
    case "LI-208": return nivelPct(s, "T-208");
    case "LI-208.L": return volumen(s, "T-208");
    case "LI-209": return nivelPct(s, "T-209");
    case "XI-215": return s.receptores["C-215"].listo ? DESTINOS["C-215"].listo : DESTINOS["C-215"].noListo;
    case "SI-215": return s.cf.rpm;
    case "LI-215": return s.receptores["C-215"].liquido;
    case "WI-215": return s.receptores["C-215"].mTorta;
    case "XI-210": return s.receptores["FN-210"].listo ? DESTINOS["FN-210"].listo : DESTINOS["FN-210"].noListo;
    case "LI-210F": return s.receptores["FN-210"].liquido;
    case "WI-210F": return s.receptores["FN-210"].mTorta;
    case "AI-210": return s.fn.o2;
    case "PI-210": return s.fn.p - P2.pAtm;
    case "PI-210.abs": return s.fn.p * 1000;
    case "TI-210": return tiFN(s);
    case "TI-210B": return s.recipientes["FN-210"].T;
    case "TI-210J": return s.fn.tj;
    case "TIC-210": return s.fn.spCamisa;
    case "ZI-210": return s.fn.altura;
    case "SI-210": return s.motores["M-210"].funciona ? P2.mPalasRpm : 0;
    case "II-210": return s.motores["M-210"].disparado ? 0 : intensidadM210(s);
    case "FI-210S": return s.caudales["FN210-T208"];
    case "LI-210C": return volumen(s, "D-210");
    case "WI-210E": return pesoBascula(s);
    case "XI-210E": {
      const e = s.envasado.enBascula;
      if (!e) return `Sin envase (${s.envasado.cerrados.length} cerrados)`;
      return `${e.envase === "bidon" ? "Bidón" : "Big-bag"} ${s.envasado.cerrados.length + 1} en la báscula`;
    }
    case "SG-215": {
      if (s.caudales["C215-T208"] <= 0.1) return "Sin filtrado";
      return (s.interno.cont.finosHasta ?? 0) >= s.t ? "Filtrado turbio, blanco: pasan cristales" : "Filtrado amarillo claro";
    }
    case "XI-215R": return s.cf.rasqueteoHasta !== null ? "Rasqueteando" : "Arriba (en reposo)";
    case "PI-N2": return activa(s, "nitrogeno") ? 0.3 : 4.1;
    case "PI-AI": return s.r.sinAire ? 0.8 : 6.0;
    case "PI-VAP": return 6.0;
    case "TI-CW": return 15;
    case "FI-CW": return activa(s, "agua") ? 0 : 25;
    case "TI-GL": return -10;
    case "LI-210": return nivelPct(s, "T-210");
    default: return Number.NaN;
  }
}

const tagBase = (tag: string) => tag.split(".")[0];

/** Todas las lecturas de los instrumentos de `planta.ts`, redondeadas a sus decimales y con su estado. */
export function lecturas(s: State): Record<string, Lectura> {
  const conAlarma = new Set(s.alarms.filter((a) => a.active).map((a) => a.tag));
  const out: Record<string, Lectura> = {};
  for (const def of INSTRUMENTOS_LISTA) {
    const v = valor(s, def.tag);
    let estado: Lectura["estado"] = "normal";
    if (typeof v === "number") {
      if (!Number.isFinite(v)) {
        out[def.tag] = { valor: "—", unidad: def.unidad, estado: "fallo" };
        continue;
      }
      if (def.rango && (v < def.rango[0] - 1e-9 || v > def.rango[1] + 1e-9)) estado = "fallo";
      else if (def.limites && ((def.limites.bajo !== undefined && v < def.limites.bajo) || (def.limites.alto !== undefined && v > def.limites.alto))) estado = "fuera";
    }
    if (estado === "normal" && conAlarma.has(tagBase(def.tag))) estado = "alarma";
    out[def.tag] = { valor: typeof v === "number" ? redondea(v, def.decimales) : v, unidad: def.unidad, estado };
  }
  return out;
}

/* ───────────────────────────── Flujos ───────────────────────────── */

function fluidoFondo(s: State, id: "R-204" | "S-206"): Fluido {
  const f = faseInferior(s, id).tipo;
  if (f === "suspension") return "suspension";
  if (f === "organica") return "organica";
  return "acuosa";
}

function textoCaudal(q: number, unidad: string) {
  if (unidad === "mol/s") return `${fmt(q, 2)} mol/s`;
  if (unidad === "kg/s") return `${fmt(q, 1)} kg/s`;
  if (unidad === "m³/h") return `${fmt(q, 1)} m³/h`;
  return `${fmt(q, 0)} ${unidad}`;
}

/** Estado de cada línea del sinóptico (clave = LineaId de `planta.ts`). */
export function flujos(s: State): Record<LineaId, Flujo> {
  const out = {} as Record<LineaId, Flujo>;
  for (const id of LINEAS_IDS) {
    const def = LINEAS[id];
    const q = s.caudales[id];
    let fluido = def.fluido;
    if (id === "R204-FONDO" || id === "FONDO-T207" || id === "FONDO-T209" || id === "FONDO-S206" || id === "FONDO-P207") {
      fluido = fluidoFondo(s, "R-204");
    } else if (id === "S206-FONDO" || id === "S206-T207" || id === "S206-R204") {
      fluido = fluidoFondo(s, "S-206");
    }
    const activo = Math.abs(q) > 0.01;
    let texto = activo ? textoCaudal(q, def.unidad) : "";
    if (activo && id === "R204-VENT" && s.r.nCO2 > 0 && s.registros.co2Total > 0) texto = `${texto} con CO₂`;
    if (activo && id === "R204-E204") texto = `vapor ${texto}`;
    out[id] = { activo, texto, fluido };
  }
  return out;
}

/* ───────────────────────────── Pausas, avisos, alarmas ───────────────────────────── */

/** Eventos que piden pausa automática ocurridos después de `desde` (s). */
export function eventosPausa(s: State, desde: number): EventoPausa[] {
  return s.pausas.filter((p) => p.t > desde);
}

/** Aviso al jefe de turno y a mantenimiento. Mantenimiento resuelve en 20 min las averías que se pueden reparar. */
export function avisar(s: State, texto: string) {
  evento(s, "Aviso: " + texto);
  for (const f of s.faults) {
    if (f.estado !== "activa" || f.aviso !== null) continue;
    f.aviso = s.t;
    if (!SIN_REPARACION.includes(f.id)) f.reparacion = s.t + 20 * 60;
  }
}

export function proximaReparacion(s: State): number | null {
  const r = s.faults.filter((f) => f.estado === "activa" && f.reparacion !== null).map((f) => f.reparacion as number);
  return r.length ? Math.min(...r) : null;
}

/** Pista para la avería activa que aún no tiene respuesta. Devuelve el id y el número de pista (0 o 1). */
export function pedirPista(s: State): { id: Fault; n: number } | null {
  const f = s.faults.find((x) => x.estado !== "pendiente" && x.respuesta === null);
  if (!f) return null;
  const n = Math.min(f.pistas, 1);
  f.pistas += 1;
  return { id: f.id, n };
}

export function ackAlarm(s: State, id?: string) {
  for (const a of s.alarms) if (!id || a.id === id) a.acked = true;
  s.alarms = s.alarms.filter((a) => a.active || !a.acked);
}

/** Valor de un lazo para los faceplates (consigna efectiva de la camisa en CAS). */
export function spEfectiva(s: State, id: LazoId) {
  return id === "TIC-204J" && s.inputs.lazos["TIC-204J"].modo === "CAS" ? s.r.tcu.jSpCalc : s.inputs.lazos[id].sp;
}

/** Instrumentos que no tienen lectura (para la prueba 17 de check:sim). */
export const instrumentosSinLectura = (s: State) =>
  Object.keys(INSTRUMENTOS).filter((t) => {
    const v = valor(s, t);
    return typeof v === "number" && Number.isNaN(v);
  });
