// Reactor R-204 v2: motor del simulador (docs/plan/reactor-v2.md).
//
// FASE 0: firmas definitivas de la interfaz (apartado 10.2) y un `step` que de momento SOLO mueve las válvulas con su
// carrera, sus finales de carrera, la discrepancia y la posición de fallo sin aire, más la cola de acciones de campo,
// los cambios de turno y el historial. La física (trasvases, gases, camisa, fases, destilación, cristalización…) llega
// en las fases 1 a 4; hasta entonces `caudales` y el inventario solo cambian con los mandos o con los estados de
// ejemplo de `fixtures.ts`. `lecturas` y `flujos` ya leen el estado completo, para que la pantalla trabaje con datos.
//
// Proceso, producto y equipos son ficticios. Las cifras con «VE» son valores de ejemplo (ver el documento).

import {
  ALARMAS, DESTINOS, INSTRUMENTOS, INSTRUMENTOS_LISTA, LAZOS, LINEAS, PERMISIVOS, RECIPIENTES, TOTALIZADORES, VALVULAS,
} from "./planta";
import {
  COMPONENTES,
  type AlarmId, type Comando, type Componente, type Cronometro, type DestinoDescarga, type EventoPausa, type Fases,
  type Fault, type FaultState, type Flujo, type Fluido, type Inputs, type LazoId, type Lectura, type LineaId, type Masa,
  type Mirilla, type MotorId, type NuevoLote, type RecipienteId, type Registros, type State, type TotalizadorId,
  type ValvulaId, type ValvulaLazoId, type XvId,
} from "./tipos";

/* ───────────────────────────── Parámetros de la fase 0 ───────────────────────────── */

export const P2 = {
  pAtm: 1.01325, // bar a
  R: 8.314,
  carrera: 25, // %/s: carrera de 4 s de las XV (VE)
  discrepancia: 10, // s sin llegar al final de carrera esperado (VE)
  campo: 60, // s de planta por acción de campo en modo realista (VE)
  volTotalR: 6.5, // m³ de gas + líquido del R-204
  volFondoR: 0.47, // m³ del fondo abombado
  areaFondoR: 2.8, // m² de camisa en el fondo
  alturaCamisa: 1.6, // m
  U0: 300, // W/(m²·K) a 90 rpm
  rpmRef: 90,
  circNominal: 8, // kg/s de la TCU
  solubAguaTol: 0.0005, // fracción en masa de agua que se disuelve en el tolueno (VE)
  kReparto: 0.05, // reparto del HX acuosa/orgánica (VE, 3.3)
  turnos: [8 * 3600, 16 * 3600], // 14:00 y 22:00
} as const;

/** Densidad de cada componente, kg/L (VE salvo el tolueno, `densidad-a-fondo`). Volumen = Σ m/ρ. */
export const RHO: Record<Componente, number> = {
  tol: 0.87, ax21: 1.1, b: 1.1, ax22: 1.1, ax22s: 1.3, imp: 1.1, hx: 1.1, ha: 1.05, agua: 1.0, bic: 2.2, sal: 2.0,
  semilla: 1.3,
};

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
];

/** Las averías que no arregla mantenimiento durante el lote (apartado 7). */
const SIN_REPARACION: Fault[] = ["camisaSucia", "corte", "receptor", "emulsion", "aire"];

/* ───────────────────────────── Masa y volumen ───────────────────────────── */

export function masaVacia(): Masa {
  return Object.fromEntries(COMPONENTES.map((c) => [c, 0])) as Masa;
}

export function masa(parcial: Partial<Masa>): Masa {
  return { ...masaVacia(), ...parcial };
}

export const kgTotal = (m: Masa) => COMPONENTES.reduce((a, c) => a + m[c], 0);

/** Volumen de líquido (y sólido) en litros. */
export const litros = (m: Masa) => COMPONENTES.reduce((a, c) => a + m[c] / RHO[c], 0);

export const volumen = (s: State, id: RecipienteId) => litros(s.recipientes[id].m);

export const nivelPct = (s: State, id: RecipienteId) => (volumen(s, id) / RECIPIENTES[id].capacidadL) * 100;

/**
 * Reparto en dos fases (3.3): el agua por encima de su solubilidad en el tolueno, las sales y el bicarbonato van a la
 * acuosa; el HX se reparte con K = 0,05; lo demás, a la orgánica.
 */
export function reparto(m: Masa) {
  const aguaDisuelta = Math.min(m.agua, m.tol * P2.solubAguaTol);
  const aguaLibre = m.agua - aguaDisuelta;
  const orgSinHx = m.tol + m.ax21 + m.b + m.ax22 + m.imp + m.ha + aguaDisuelta;
  const vOrg = orgSinHx / 0.87;
  const vAq0 = aguaLibre + m.bic / RHO.bic + m.sal / RHO.sal;
  const fracOrgHx = vAq0 > 0.5 ? 1 / (1 + vAq0 / (P2.kReparto * Math.max(vOrg, 1))) : 1;
  const hxOrg = m.hx * fracOrgHx;
  const hxAq = m.hx - hxOrg;
  const acuosaKg = aguaLibre > 0.5 ? aguaLibre + m.bic + m.sal + hxAq : 0;
  const acuosaL = aguaLibre > 0.5 ? vAq0 + hxAq / RHO.hx : 0;
  const organicaKg = orgSinHx + hxOrg + (acuosaKg === 0 ? aguaLibre + m.bic + m.sal + hxAq : 0);
  const organicaL = litros(m) - acuosaL - (m.ax22s + m.semilla) / RHO.ax22s;
  return { aguaLibre, acuosaKg, acuosaL, organicaKg, organicaL: Math.max(0, organicaL), hxAq, hxOrg };
}

/** Conductividad de una fase acuosa, mS/cm (VE: lavado 1 unos 30, lavado 2 unos 3; `extraccion-a-fondo`). */
export function conductividad(m: Masa) {
  const r = reparto(m);
  if (r.aguaLibre <= 0.5) return 0.02;
  return (500 * (m.sal + m.bic)) / r.aguaLibre + (30 * r.hxAq) / r.aguaLibre;
}

/** Qué hay en el fondo de un recipiente con fases (lo que sale primero por la válvula de fondo, 3.8). */
export function faseInferior(s: State, id: "R-204" | "S-206"): {
  tipo: "vacio" | "acuosa" | "intermedia" | "banda" | "organica" | "suspension"; cond: number;
} {
  const m = s.recipientes[id].m;
  if (litros(m) < 1) return { tipo: "vacio", cond: 0 };
  if (m.ax22s + m.semilla > 5 && reparto(m).acuosaL < 1) return { tipo: "suspension", cond: 0.05 };
  const r = reparto(m);
  const fa = s.fases[id];
  if (r.acuosaL < 1) return { tipo: "organica", cond: 0.02 };
  const c = conductividad(m);
  if (fa.reposoDesde === null && fa.f < 0.05) return { tipo: "banda", cond: c * 0.5 };
  const clara = r.acuosaL * fa.f;
  if (clara > 5) return { tipo: "acuosa", cond: c };
  if (fa.capaIntermedia > 1) return { tipo: "intermedia", cond: c * 0.6 };
  return { tipo: "banda", cond: c * 0.4 };
}

/** Altura de líquido en el R-204 (m), con su fondo abombado. */
export function alturaReactor(s: State) {
  const v = volumen(s, "R-204") / 1000;
  const aSec = (Math.PI * 1.8 * 1.8) / 4;
  if (v <= P2.volFondoR) return 0.35 * (v / P2.volFondoR);
  return 0.35 + (v - P2.volFondoR) / aSec;
}

/** Superficie de camisa mojada (m²), con la fórmula de hoy. */
export function areaMojada(s: State) {
  const v = volumen(s, "R-204") / 1000;
  if (v <= 0) return 0;
  if (v <= P2.volFondoR) return P2.areaFondoR * (v / P2.volFondoR);
  const h = (v - P2.volFondoR) / ((Math.PI * 1.8 * 1.8) / 4);
  return P2.areaFondoR + Math.PI * 1.8 * Math.min(h, P2.alturaCamisa);
}

/** Coeficiente global de la camisa, W/(m²·K) (3.4: × 0,2 sin agitar, × 0,6 sucia, × 0,1 sin circulación). */
export function coefU(s: State) {
  const fAg = s.r.rpm > 1 ? Math.min(1.2, Math.max(0.3, Math.pow(s.r.rpm / P2.rpmRef, 0.6))) : 0.2;
  const fCirc = s.r.circ < 2 ? 0.1 : 1;
  return P2.U0 * fAg * fCirc * (activa(s, "camisaSucia") ? 0.6 : 1);
}

/** Potencia de la camisa a la masa, W (negativa si enfría). */
export const qCamisa = (s: State) => coefU(s) * areaMojada(s) * (s.r.tj - s.recipientes["R-204"].T);

export const pGauge = (s: State) => s.recipientes["R-204"].pGas - P2.pAtm;

export function o2(s: State) {
  const n = s.r.nN2 + s.r.nO2 + s.r.nCO2;
  return n > 0 ? (s.r.nO2 / n) * 100 : 0;
}

export const tmReal = (s: State) => s.recipientes["R-204"].T;

/** Lectura de TI-204A (puede quedarse congelada con la avería «sensor»). */
export const tmSondaA = (s: State) => s.r.tmSensorCongelado ?? tmReal(s);

/** La temperatura que usa el control (sonda elegida en TIC-204). */
export const tmControl = (s: State) => (s.inputs.sondaControl === "B" ? tmReal(s) : tmSondaA(s));

/* ───────────────────────────── Averías ───────────────────────────── */

export const activa = (s: State, id: Fault) => s.faults.some((f) => f.id === id && f.estado === "activa");
export const averia = (s: State, id: Fault) => s.faults.find((f) => f.id === id);
export const hayAveriaActiva = (s: State) => s.faults.some((f) => f.estado === "activa");

/* ───────────────────────────── Estado inicial ───────────────────────────── */

const XVS = (Object.keys(VALVULAS) as ValvulaId[]).filter((v): v is XvId => VALVULAS[v].tipo === "XV");
const TODAS_VALVULAS = Object.keys(VALVULAS) as ValvulaId[];
const MOTORES_IDS: MotorId[] = ["M-204", "P-205", "P-206", "P-207", "P-208", "P-209", "P-210", "P-204J", "P-204JB"];
const LINEAS_IDS = Object.keys(LINEAS) as LineaId[];
const TOTALES_IDS = Object.keys(TOTALIZADORES) as TotalizadorId[];

/** Composición de la solución de AX-21 (1.1): por kilo, 288/2610 de AX-21, 10,4/2610 de HA y el resto tolueno. */
export function solucionAX21(kg: number): Masa {
  return masa({ ax21: (kg * 288) / 2610, ha: (kg * 10.4) / 2610, tol: (kg * 2311.6) / 2610 });
}

/** Solución de bicarbonato sódico al 5 % (1.1). */
export const bicarbonato = (kg: number) => masa({ bic: kg * 0.05, agua: kg * 0.95 });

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
    tAclarado: null, relevos: [],
  };
}

function inputsIniciales(): Inputs {
  const valvulas = Object.fromEntries(TODAS_VALVULAS.map((v) => [v, 0])) as Record<ValvulaId, number>;
  valvulas["XV-CC"] = 100; // el agua del condensador queda abierta del lote anterior (se comprueba en previas)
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
 * aprobados; HT-212 vacío; receptores vacíos; P-204J en marcha; XV-CC abierta. Los tramos B–E saldrán de `tramos.ts`
 * (fase 5).
 */
export function newState(o: NuevoLote = {}): State {
  const aire = (P2.pAtm * 1e5 * P2.volTotalR) / (P2.R * 293.15); // mol de aire en el R-204 vacío
  const rec = (m: Masa, T = 20, pGas = P2.pAtm + 0.03) => ({ m, T, pGas });
  const recipientes: State["recipientes"] = {
    "HT-211": rec(solucionAX21(2650)),
    "HT-212": rec(masaVacia()),
    "HT-213": rec(bicarbonato(800)),
    "HT-214": rec(masa({ tol: 300 }), 6),
    "HT-205": rec(masa({ b: 650 })),
    "R-204": rec(masaVacia(), 20, P2.pAtm),
    "S-204": rec(masaVacia(), 20, P2.pAtm),
    "S-206": rec(masaVacia(), 20, P2.pAtm),
    "D-204": rec(masaVacia(), 20, P2.pAtm),
    "T-207": rec(masaVacia(), 20, P2.pAtm),
    "T-208": rec(masaVacia(), 20, P2.pAtm),
    "T-209": rec(masaVacia(), 20, P2.pAtm),
    "T-210": rec(masa({ tol: 8700 }), 20, P2.pAtm),
    "C-215": rec(masaVacia(), 20, P2.pAtm),
    "FN-210": rec(masaVacia(), 20, P2.pAtm),
  };
  const valvulas = Object.fromEntries(
    TODAS_VALVULAS.map((v) => {
      const abierta = v === "XV-CC";
      return [v, { cmd: abierta ? 100 : 0, pos: abierta ? 100 : 0, estado: abierta ? "abierta" : "cerrada", tCmd: 0, bloqueo: null }];
    }),
  ) as State["valvulas"];
  const motores = Object.fromEntries(
    MOTORES_IDS.map((m) => [m, { marcha: m === "P-204J", funciona: m === "P-204J", disparado: false }]),
  ) as State["motores"];
  const faults: FaultState[] = (o.averias ?? []).map((id) => ({
    id, estado: "pendiente", desde: null, fin: null, aviso: null, reparacion: null, respuesta: null, pistas: 0, dato: 0,
  }));
  return {
    version: 2,
    t: 0,
    tramo: o.tramo ?? "A",
    modo: o.modo ?? "realista",
    destinoHoja: o.destinoHoja ?? "C-215",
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
      "FN-210": { listo: false, mTorta: 0, liquido: 0 },
    },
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
  };
}

/* ───────────────────────────── Alarmas, eventos, pausas ───────────────────────────── */

export function setAlarm(s: State, id: AlarmId, on: boolean) {
  const a = s.alarms.find((x) => x.id === id);
  if (on) {
    if (!a) {
      const def = ALARMAS.find((x) => x.id === id);
      if (def) {
        s.alarms.unshift({ ...def, since: s.t, acked: false, active: true });
        if (def.prio !== "baja" || id.startsWith("WAP-")) pausar(s, id.startsWith("WA") ? "preseleccion" : "alarma", `${def.tag}: ${def.text}`);
      }
    } else if (!a.active) {
      a.active = true;
      a.acked = false;
      a.since = s.t;
      if (a.prio !== "baja" || id.startsWith("WAP-")) pausar(s, id.startsWith("WA") ? "preseleccion" : "alarma", `${a.tag}: ${a.text}`);
    }
  } else if (a && a.active) {
    a.active = false;
    if (a.acked) s.alarms = s.alarms.filter((x) => x !== a);
  }
}

export function pausar(s: State, tipo: EventoPausa["tipo"], texto: string) {
  s.pausas.push({ t: s.t, tipo, texto });
  if (s.pausas.length > 200) s.pausas.splice(0, s.pausas.length - 200);
}

/** Registra una acción o un aviso para la revisión. */
export function evento(s: State, texto: string) {
  s.eventos.push({ t: s.t, texto });
}

function auditar(s: State, quien: "operador" | "DCS", que: string, antes: string, despues: string) {
  s.auditoria.push({ t: s.t, quien, que, antes, despues });
}

/* ───────────────────────────── Paso de tiempo ───────────────────────────── */

const posFallo = (id: XvId) => (VALVULAS[id].fallo === "FO" ? 100 : 0);

function textoEstado(cmd: number, pos: number, discrepancia: boolean) {
  if (discrepancia) return "discrepancia" as const;
  if (cmd >= 50) return pos >= 95 ? ("abierta" as const) : ("abriendo" as const);
  return pos <= 5 ? ("cerrada" as const) : ("cerrando" as const);
}

function moverValvulas(s: State) {
  for (const id of XVS) {
    const v = s.valvulas[id];
    const pedido = s.r.sinAire ? posFallo(id) : s.inputs.valvulas[id] >= 50 ? 100 : 0;
    if (pedido !== v.cmd) {
      v.cmd = pedido;
      v.tCmd = s.t;
    }
    // Avería htValvula: XV-211 se queda al 20 % al mandarla cerrar (sigue pasando un 20 % del caudal)
    const destino = id === "XV-211" && activa(s, "htValvula") && v.cmd === 0 && v.pos > 20 ? 20 : v.cmd;
    const d = destino - v.pos;
    v.pos += Math.sign(d) * Math.min(Math.abs(d), P2.carrera);
    const llega = v.cmd >= 50 ? v.pos >= 95 : v.pos <= 5;
    const disc = !llega && s.t - v.tCmd > P2.discrepancia;
    v.estado = textoEstado(v.cmd, v.pos, disc);
    setAlarm(s, `ZA-${id}`, disc);
  }
  for (const id of TODAS_VALVULAS) {
    if (VALVULAS[id].tipo !== "HV") continue;
    const v = s.valvulas[id];
    v.pos = v.cmd;
    v.estado = v.pos <= 5 ? "cerrada" : "abierta"; // una HV reguladora al 50 % está «abierta» (al 50 %)
  }
}

/** Posición de las reguladoras de los lazos a partir de sus salidas (rango partido de la TCU y PIC-204). */
function moverValvulasLazo(s: State) {
  const u = s.r.tcu.u;
  const vl = s.valvulasLazo;
  vl["TV-204H"] = Math.max(0, u);
  vl["TV-204W"] = s.r.tcu.medio === "agua" ? Math.max(0, -u) : 0;
  vl["TV-204G"] = s.r.tcu.medio === "glicol" ? Math.max(0, -u) : 0;
  const pic = s.inputs.lazos["PIC-204"];
  const out = pic.on ? pic.out : 0;
  vl["PV-204N"] = Math.max(0, out);
  vl["PV-204V"] = pic.on && pic.pModo === "presion" ? Math.max(0, -out) : 0;
  vl["PV-204P"] = pic.on && pic.pModo === "vacio" ? Math.max(0, -out) : 0;
  if (s.r.sinAire) {
    vl["TV-204H"] = 0;
    vl["TV-204W"] = 100;
    vl["TV-204G"] = 0;
    vl["PV-204N"] = 0;
    vl["PV-204V"] = 100;
    vl["PV-204P"] = 0;
  }
}

function moverMotores(s: State) {
  for (const id of MOTORES_IDS) {
    const m = s.motores[id];
    m.marcha = s.inputs.motores[id] && !m.disparado;
    m.funciona = m.marcha && !s.r.sinCorriente;
  }
  // Fase 0: el agitador va a su consigna en cuanto funciona (la física del variador llega en la fase 1).
  s.r.rpm = s.motores["M-204"].funciona ? s.inputs.agitSp : 0;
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
  const lr = volumen(s, "D-204");
  s.hist.push({
    t: s.t, tm: tmControl(s), tj: s.r.tj, tjIn: s.r.tjIn, tjOut: s.r.tjOut, sp: s.inputs.lazos["TIC-204"].sp,
    p: pGauge(s), pAbs: s.recipientes["R-204"].pGas * 1000, feed: s.caudales["HT205-R204"], nivel: volumen(s, "R-204"),
    rpm: s.r.rpm, tv: s.r.tv, lr, cond: faseInferior(s, "R-204").cond,
  });
  // Muestra cada 10 s en las últimas 2 h y cada 60 s del resto (9.1)
  const corte = s.t - 2 * 3600;
  if (s.hist.length > 800 && s.hist[0].t < corte) {
    s.hist = s.hist.filter((h) => h.t >= corte || h.t % 60 === 0);
  }
}

/**
 * Avanza el tiempo `dt` segundos (en pasos de 1 s). FASE 0: mueve válvulas, motores y reguladoras, procesa las
 * acciones de campo, avisa de los cambios de turno y guarda el historial. Aún no hay física de procesos.
 */
export function step(s: State, dt = 1) {
  const n = Math.max(1, Math.round(dt));
  for (let i = 0; i < n; i++) {
    s.t += 1;
    procesarCampo(s);
    moverMotores(s);
    moverValvulas(s);
    moverValvulasLazo(s);
    if ((P2.turnos as readonly number[]).includes(s.t)) {
      pausar(s, "turno", `Cambio de turno a las ${fmtHora(s.t)}: anota el parte de relevo en la hoja`);
    }
    registrarHist(s);
  }
}

/* ───────────────────────────── Mandos ───────────────────────────── */

const abierta = (s: State, id: ValvulaId) => s.valvulas[id].pos > 5 || s.inputs.valvulas[id] >= 50;

/** Permisivos e interlocks que impiden abrir una válvula (3.12). null si se puede. */
export function bloqueoValvula(s: State, id: ValvulaId, valor: number): string | null {
  if (valor < 50) return null;
  const otras = (ids: ValvulaId[], p: string) => {
    const o = ids.find((x) => x !== id && abierta(s, x));
    return o ? `${id} no abre: ${o} está abierta (permisivo ${p}: ${PERMISIVOS[p as "P-2"]})` : null;
  };
  switch (id) {
    case "XV-211":
    case "XV-214":
      if (o2(s) > 2) return `${id} no abre: oxígeno en el reactor por encima del 2 % (interlock I-05)`;
      return null;
    case "XV-207":
      if (abierta(s, "XV-204F") && s.r.rpm > 0) return "XV-207 no abre: agitador en marcha con la válvula de fondo abierta (permisivo P-1)";
      return otras(["XV-207", "XV-210", "XV-209", "XV-206"], "P-2");
    case "XV-210":
    case "XV-209":
    case "XV-206":
      return otras(["XV-207", "XV-210", "XV-209", "XV-206"], "P-2");
    case "XV-204F":
      if (abierta(s, "XV-207") && s.r.rpm > 0) return "XV-204F a T-207 no abre: agitador en marcha (permisivo P-1)";
      return null;
    case "XV-204D":
      if (nivelPct(s, "D-204") >= 85) return "XV-204D no abre: D-204 por encima del 85 % (permisivo P-4)";
      return null;
    case "XV-210C":
    case "XV-210F": {
      const destino: DestinoDescarga = id === "XV-210C" ? "C-215" : "FN-210";
      if (!s.receptores[destino].listo) return `${id} no abre: ${DESTINOS[destino].nombre} no está ${DESTINOS[destino].listo} (permisivo P-6)`;
      return otras(["XV-210C", "XV-210F"], "P-6");
    }
    case "XV-206W":
    case "XV-206R":
      return otras(["XV-206W", "XV-206R"], "P-7");
    default:
      return null;
  }
}

/** Permisivos que impiden arrancar un motor. */
export function bloqueoMotor(s: State, id: MotorId): string | null {
  if (s.r.sinCorriente) return `${id} no arranca: no hay corriente`;
  if (s.motores[id].disparado) return `${id} está disparado: rearma antes de arrancar`;
  if (id === "P-206" && (abierta(s, "XV-204N") || s.valvulasLazo["PV-204N"] > 5)) {
    return "P-206 no arranca: entra nitrógeno por XV-204N o PV-204N (permisivo P-3)";
  }
  if (id === "P-208" && !abierta(s, "XV-206R")) return "P-208 no arranca: XV-206R cerrada (permisivo P-7)";
  if (id === "M-204" && volumen(s, "R-204") < 500) return "M-204 no arranca: menos de 500 L en el reactor (volumen mínimo)";
  return null;
}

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
    return `En campo: mirando ${MIRILLA_TEXTO[c.que]}`;
  }
  return "En campo";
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
      const imp = R.ax22 + R.imp > 0 ? (R.imp / (R.ax22 + R.ax22s + R.imp)) * 100 : 0;
      s.samples.push({ que: "ipc", t: s.t, ready: s.t + 30 * 60, bResidual: redondea(bRes, 2), impureza: redondea(imp, 2), conversion: redondea(100 - bRes, 2) });
    } else if (c.que === "ph") {
      s.samples.push({ que: "ph", t: s.t, ready: s.t + 2 * 60, ph: R.bic > 0.5 ? 8.2 : 4.5 });
    } else {
      const r = reparto(R);
      const agua = r.organicaKg > 0 ? ((R.agua - r.aguaLibre) / r.organicaKg) * 100 : 0;
      s.samples.push({ que: "kf", t: s.t, ready: s.t + 30 * 60, agua: redondea(agua, 3) });
    }
    evento(s, `Muestra ${c.que.toUpperCase()} tomada`);
  } else if (c.accion === "rellenarBarrera") {
    s.r.barrera = 65;
    evento(s, "Líquido de barrera rellenado");
  } else {
    evento(s, `Lectura de ${MIRILLA_TEXTO[c.que]}`);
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
      const b = bloqueoValvula(s, c.id, c.valor);
      if (b) return rechazo(b);
      if (s.r.sinAire) return rechazo(`${c.id} no se mueve: no hay aire de instrumentos`);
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
      if (ch.rampa && (ch.rampa.porHora <= 0 || !Number.isFinite(ch.rampa.destino))) return rechazo(`${c.id}: rampa no válida`);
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
        if (s.samples.some((x) => x.ready > s.t && x.que === c.que)) return rechazo("Ya hay una muestra de ese tipo pendiente; espera el resultado");
      }
      aCampo(s, c);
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
      if (!s.trips.includes("I-10")) s.trips.push("I-10");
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

const redondea = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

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
      const agua = abierta(s, "XV-CC") && !activa(s, "condensador") ? 20 : 0;
      return agua > 0 ? 15 + kw / ((agua * 1000 * 4.18) / 3600) : 15;
    }
    case "FI-CC": return abierta(s, "XV-CC") && !activa(s, "condensador") ? 20 * (s.valvulas["XV-CC"].pos / 100) : 0;
    case "FI-V": return s.registros.vaporVenteo;
    case "LI-204I": return reparto(s.recipientes["S-204"].m).aguaLibre;
    case "SG-204S": {
      const r = reparto(s.recipientes["S-204"].m);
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
    case "FI-205": return s.caudales["HT205-R204"] * (activa(s, "caudalimetro") ? 0.85 : 1);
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
    case "SI-215": return s.receptores["C-215"].listo ? 600 : 0;
    case "LI-215": return s.receptores["C-215"].liquido;
    case "WI-215": return s.receptores["C-215"].mTorta;
    case "XI-210": return s.receptores["FN-210"].listo ? DESTINOS["FN-210"].listo : DESTINOS["FN-210"].noListo;
    case "LI-210F": return s.receptores["FN-210"].liquido;
    case "WI-210F": return s.receptores["FN-210"].mTorta;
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

/* ───────────────────────────── Formato ───────────────────────────── */

export const fmtHora = (t: number) => {
  // El lote empieza a las 06:00 del turno de mañana
  const tot = Math.floor(t / 60) + 6 * 60;
  const h = Math.floor(tot / 60) % 24;
  const m = tot % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

export const fmt = (n: number, d = 1) => n.toFixed(d).replace(".", ",");
