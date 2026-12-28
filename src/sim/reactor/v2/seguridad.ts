// Reactor R-204 v2: enclavamientos (interlocks), permisivos y alarmas (docs/plan/reactor-v2.md, 3.12 y 3.13).
// Los textos de cada interlock y permisivo están en planta.ts; aquí, la lógica.
//
// Regla de los interlocks (como en v1 y en un DCS): actúan solos mientras dura la causa y no dejan reabrir lo que
// cierran; al desaparecer la causa se rearman solos (salvo I-10, que rearma el operador), pero NADA se vuelve a abrir
// ni a arrancar solo: el operador tiene que volver a mandarlo.

import { DESTINOS, INTERLOCKS, PERMISIVOS } from "./planta";
import { intensidadM210, pesoBascula, solidoDe, tiFN } from "./aislamiento";
import {
  P2, abiertaOPedida, activa, contar, evento, faseInferior, kgTotal, litros, nivelPct, o2, pGauge, pausar, setAlarm,
  tmControl, tmReal, tmSondaA, volumen,
} from "./nucleo";
import type { AlarmId, DestinoDescarga, InterlockId, MotorId, State, ValvulaId, XvId } from "./tipos";

/* ───────────────────────────── Qué cierra cada interlock ───────────────────────────── */

const ENTRADAS_HT: XvId[] = ["XV-211", "XV-212", "XV-213", "XV-214"];
const ENTRADAS_LIQUIDO: XvId[] = [...ENTRADAS_HT, "XV-205", "XV-210A", "XV-206R"];

/** Válvulas que fuerza cerradas cada interlock (3.12). */
const CIERRA: Partial<Record<InterlockId, XvId[]>> = {
  "I-01": ["XV-205"],
  "I-02": ["XV-205"],
  "I-03": [...ENTRADAS_HT, "XV-205"],
  "I-04": ENTRADAS_LIQUIDO,
  "I-07": ["XV-204D"],
  "I-09": ["XV-212A"],
  "I-10": ENTRADAS_LIQUIDO,
  "I-13": ["XV-210N", "XV-210F"],
};

/** Motores que para cada interlock. */
const PARA: Partial<Record<InterlockId, MotorId[]>> = {
  "I-01": ["P-205"],
  "I-02": ["P-205"],
  "I-03": ["P-205"],
  "I-04": ["P-205", "P-208"],
  "I-10": ["P-205", "P-208"],
  "I-14": ["M-210"],
};

/** I-08: el tanque que se llena y lo que lo llena. */
const I08: { id: "T-207" | "T-208" | "T-209" | "S-206"; xv: XvId[]; motores: MotorId[] }[] = [
  { id: "T-207", xv: ["XV-207", "XV-204S", "XV-206W"], motores: [] },
  { id: "T-208", xv: ["XV-210S"], motores: ["P-207"] },
  { id: "T-209", xv: ["XV-209"], motores: ["P-209"] },
  { id: "S-206", xv: ["XV-206"], motores: [] },
];

export const enAdicion = (s: State) => s.registros.inicioAdicion !== null && s.registros.finAdicion === null;

function trip(s: State, id: InterlockId, on: boolean) {
  const ya = s.trips.includes(id);
  if (on && !ya) {
    s.trips.push(id);
    s.registros.disparos.push({ t: s.t, id });
    evento(s, `Interlock ${id}: ${INTERLOCKS[id].accion}`);
    pausar(s, "interlock", `${id}: ${INTERLOCKS[id].causa}. ${INTERLOCKS[id].accion}`);
  } else if (!on && ya && id !== "I-10") {
    s.trips = s.trips.filter((x) => x !== id);
    evento(s, `Interlock ${id} rearmado: ya no está la causa`);
  }
}

/** Calcula qué interlocks están disparados y aplica sus acciones sobre lo que pide el operador. */
export function interlocks(s: State) {
  const i = s.inputs;
  const pg = pGauge(s);
  const nivel = nivelPct(s, "R-204");
  const dosificando = i.motores["P-205"] || s.motores["P-205"].funciona;
  trip(s, "I-01", dosificando && (s.r.rpm < 45 || !s.motores["M-204"].funciona));
  trip(s, "I-02", (enAdicion(s) || dosificando) && tmReal(s) >= 80);
  trip(s, "I-03", pg >= 1.5);
  trip(s, "I-04", nivel >= 90);
  // I-06: volumen mínimo con el agitador en marcha durante 30 s
  const bajoMin = s.motores["M-204"].funciona && volumen(s, "R-204") < P2.volMin;
  const t06 = contar(s, "I-06", bajoMin);
  if (bajoMin) s.registros.agitBajoMinimo += 1;
  trip(s, "I-06", t06 >= 30); // se rearma solo al segundo siguiente: el agitador ya está parado
  if (s.trips.includes("I-06")) i.motores["M-204"] = false;
  trip(s, "I-07", nivelPct(s, "D-204") >= 95);
  if (s.trips.includes("I-07")) i.valvulas["XV-204RF"] = 100;
  let i08 = false;
  for (const x of I08) {
    if (nivelPct(s, x.id) >= 95) {
      i08 = true;
      for (const v of x.xv) i.valvulas[v] = 0;
      for (const m of x.motores) i.motores[m] = false;
    }
  }
  trip(s, "I-08", i08);
  trip(s, "I-09", nivelPct(s, "HT-212") >= 95);
  // I-11: bombas sin líquido en el origen durante 10 s
  const origen: [MotorId, "S-206" | "D-204" | "T-210" | "R-204"][] = [["P-207", "R-204"], ["P-208", "S-206"], ["P-209", "D-204"], ["P-210", "T-210"]];
  let i11 = false;
  for (const [m, de] of origen) {
    const seco = s.motores[m].funciona && volumen(s, de) < 1;
    if (contar(s, `I-11-${m}`, seco) >= 10) {
      i11 = true;
      i.motores[m] = false;
      evento(s, `I-11 para ${m}: sin líquido en ${de}`);
    }
  }
  trip(s, "I-11", i11);
  // I-12: sin circulación en la camisa durante 10 s
  trip(s, "I-12", contar(s, "I-12", s.r.circ < P2.circMin) >= 10);
  // I-13: sobrepresión del FN-210 (antes de la PSV-210 a 2,0 bar g)
  trip(s, "I-13", s.fn.p - P2.pAtm >= 1.5);
  // I-14: sobreintensidad de M-210 durante 3 s: dispara el térmico (rearme manual del motor)
  const sobre = contar(s, "I-14", intensidadM210(s) >= 130) >= 3;
  if (sobre && !s.motores["M-210"].disparado) {
    s.motores["M-210"].disparado = true;
    evento(s, "M-210 disparado por sobreintensidad");
  }
  trip(s, "I-14", sobre || (s.trips.includes("I-14") && s.motores["M-210"].disparado));
  // Acciones
  for (const id of s.trips) {
    for (const v of CIERRA[id] ?? []) i.valvulas[v] = 0;
    for (const m of PARA[id] ?? []) i.motores[m] = false;
  }
}

/** Interlock activo que fuerza cerrada una XV ahora (texto para `bloqueo`), o null. */
export function forzadaCerrada(s: State, id: XvId): string | null {
  for (const t of s.trips) {
    if (CIERRA[t]?.includes(id)) return `${t}: ${INTERLOCKS[t].causa}`;
  }
  for (const x of I08) if (x.xv.includes(id) && nivelPct(s, x.id) >= 95) return `I-08: ${x.id} al 95 %`;
  return null;
}

/* ───────────────────────────── Permisivos ───────────────────────────── */

/** Permisivos e interlocks que impiden abrir una válvula (3.12). null si se puede. */
export function bloqueoValvula(s: State, id: ValvulaId, valor: number): string | null {
  if (valor < 50) return null;
  if (id.startsWith("XV-")) {
    const f = forzadaCerrada(s, id as XvId);
    if (f) return `${id} no abre: interlock ${f}`;
  }
  const otras = (ids: ValvulaId[], p: "P-2" | "P-6" | "P-7") => {
    const o = ids.find((x) => x !== id && abiertaOPedida(s, x));
    return o ? `${id} no abre: ${o} está abierta (permisivo ${p}: ${PERMISIVOS[p]})` : null;
  };
  switch (id) {
    case "XV-211":
    case "XV-214":
      if (o2(s) > 2) return `${id} no abre: oxígeno en el reactor por encima del 2 % (interlock I-05)`;
      return null;
    case "XV-207":
      if (abiertaOPedida(s, "XV-204F") && s.r.rpm > 0) return "XV-207 no abre: agitador en marcha con la válvula de fondo abierta (permisivo P-1)";
      return otras(["XV-207", "XV-210", "XV-209", "XV-206"], "P-2");
    case "XV-210":
      if (abiertaOPedida(s, "XV-204F") && s.r.rpm < 5 && volumen(s, "R-204") > P2.volMin) return "XV-210 no abre: agitador parado con la válvula de fondo abierta y el nivel por encima del mínimo (permisivo P-1)";
      return otras(["XV-207", "XV-210", "XV-209", "XV-206"], "P-2");
    case "XV-209":
    case "XV-206":
      return otras(["XV-207", "XV-210", "XV-209", "XV-206"], "P-2");
    case "XV-204F":
      if (abiertaOPedida(s, "XV-207") && s.r.rpm > 0) return "XV-204F a T-207 no abre: agitador en marcha (permisivo P-1)";
      if (abiertaOPedida(s, "XV-210") && s.r.rpm < 5 && volumen(s, "R-204") > P2.volMin) return "XV-204F hacia P-207 no abre: agitador parado con el nivel por encima del mínimo (permisivo P-1)";
      return null;
    case "XV-204D":
      if (nivelPct(s, "D-204") >= 85) return "XV-204D no abre: D-204 por encima del 85 % (permisivo P-4)";
      return null;
    case "XV-214F":
      if (s.fn.o2 > 2) return "XV-214F no abre: oxígeno en el FN-210 por encima del 2 % (interlock I-05)";
      return null;
    case "XV-210N":
    case "XV-210V":
      if (abiertaOPedida(s, "XV-210P")) return `${id} no abre: XV-210P (vacío) está abierta (permisivo P-8: ${PERMISIVOS["P-8"]})`;
      if (id === "XV-210N" && abiertaOPedida(s, "XV-210V")) return "XV-210N no abre: XV-210V (venteo) está abierta; el nitrógeno se iría al lavador";
      if (id === "XV-210V" && abiertaOPedida(s, "XV-210N")) return "XV-210V no abre: XV-210N (nitrógeno) está abierta; el nitrógeno se iría al lavador";
      return null;
    case "XV-210P":
      if (abiertaOPedida(s, "XV-210N") || abiertaOPedida(s, "XV-210V")) return `XV-210P no abre: XV-210N o XV-210V están abiertas (permisivo P-8: ${PERMISIVOS["P-8"]})`;
      return null;
    case "XV-210D":
      if (Math.abs(s.fn.p - P2.pAtm) > 0.05) return `XV-210D no abre: el FN-210 no está a presión atmosférica (permisivo P-9: ${PERMISIVOS["P-9"]})`;
      if (!s.motores["M-210"].funciona) return "XV-210D no abre: M-210 parado (permisivo P-9)";
      if (!s.envasado.enBascula) return "XV-210D no abre: no hay envase en la báscula (permisivo P-9)";
      return null;
    case "XV-215D":
      if (!s.receptores["FN-210"].listo) return `XV-215D no abre: el FN-210 no está listo para recibir (permisivo P-10: ${PERMISIVOS["P-10"]})`;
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

/** Permisivos e interlocks que impiden arrancar un motor. */
export function bloqueoMotor(s: State, id: MotorId): string | null {
  if (s.r.sinCorriente) return `${id} no arranca: no hay corriente`;
  if (s.motores[id].disparado) return `${id} está disparado: rearma antes de arrancar`;
  for (const t of s.trips) if (PARA[t]?.includes(id)) return `${id} no arranca: interlock ${t} (${INTERLOCKS[t].causa})`;
  if (id === "P-206" && (abiertaOPedida(s, "XV-204N") || s.valvulasLazo["PV-204N"] > 5)) {
    return "P-206 no arranca: entra nitrógeno por XV-204N o PV-204N (permisivo P-3)";
  }
  if (id === "P-208" && !abiertaOPedida(s, "XV-206R")) return "P-208 no arranca: XV-206R cerrada (permisivo P-7)";
  if (id === "P-211" && abiertaOPedida(s, "XV-210N")) return "P-211 no arranca: entra nitrógeno al FN-210 por XV-210N (permisivo P-8)";
  if (id === "M-204" && volumen(s, "R-204") < P2.volMin) return "M-204 no arranca: menos de 500 L en el reactor (volumen mínimo)";
  if (id === "P-205" && s.r.rpm < 45) return "P-205 no arranca: agitador parado o por debajo de 45 rpm (interlock I-01)";
  return null;
}

/* ───────────────────────────── Alarmas (3.13 y las 25 de v1) ───────────────────────────── */

const HT_NUM = ["211", "212", "213", "214"] as const;

/** Enciende y apaga todas las alarmas según el estado del segundo. */
export function alarmas(s: State, feedIndicado: number) {
  const R = s.recipientes["R-204"];
  const vR = litros(R.m);
  const hayLiquido = kgTotal(R.m) > 5;
  const tm = tmReal(s);
  const tmMed = tmControl(s);
  const pg = pGauge(s);
  const nivel = (vR / 6000) * 100;
  const dT = Math.abs(s.r.tj - tm);
  const lim = s.inputs.lazos["TIC-204"].limiteDT ?? 50;
  const dosif = s.motores["P-205"].funciona;
  const adic = enAdicion(s) || (dosif && feedIndicado > 0);
  const vacio = s.motores["P-206"].funciona || (s.inputs.lazos["PIC-204"].on && s.inputs.lazos["PIC-204"].pModo === "vacio");
  const on = (id: AlarmId, c: boolean) => setAlarm(s, id, c);
  on("TAHH", (enAdicion(s) || dosif) && tm >= 80);
  on("TAH", adic && tmMed > 75 && tm < 80);
  on("TAL", adic && tmMed < 68);
  on("TDA", Math.abs(tmSondaA(s) - tm) > 3);
  on("DTH", hayLiquido && dT > 50.5);
  on("DTC", hayLiquido && lim < 50 && dT > lim + 0.5);
  on("PAH", pg > 0.5 && pg < 1.5);
  on("PAHH", pg >= 1.5);
  on("PAL", hayLiquido && pg < -0.05 && !vacio);
  on("PDH", s.r.pDisco > 0.02 && !s.r.discoRoto);
  on("PSV", s.r.discoRoto);
  on("LAH", nivel > 85 && nivel < 90);
  on("LAHH", nivel >= 90);
  on("OAH", hayLiquido && o2(s) > 2);
  on("SAL", dosif && s.r.rpm < 45);
  on("AGT", s.motores["M-204"].disparado);
  on("FAH", feedIndicado > 720);
  on("CWL", activa(s, "agua") && s.r.tcu.medio === "agua");
  on("CCL", (activa(s, "condensador") || s.valvulas["XV-CC"].pos < 5) && tm > 80);
  on("N2L", activa(s, "nitrogeno"));
  on("BAL", s.r.barrera < 30);
  on("EMI", s.registros.vaporVenteo > 1);
  on("ENE", s.r.sinCorriente);
  on("FPS", feedIndicado > 5 && !dosif);
  const ticj = s.inputs.lazos["TIC-204J"];
  on("JDV", ticj.modo !== "MAN" && hayLiquido && Math.abs(s.r.tj - s.r.tcu.jSpCalc) > 35 && Math.abs(s.r.tcu.u) < 99);
  on("SAM", s.r.rpm > 1 && hayLiquido && vR < P2.volMin);
  // Tanques de cabeza
  for (const n of HT_NUM) {
    const ht = `HT-${n}` as const;
    on(`PAL-${n}`, s.recipientes[ht].pGas - P2.pAtm < -0.05);
    const abiertas = s.valvulas[`XV-${n}` as XvId].pos > 5 && s.valvulas[`HV-${n}` as ValvulaId].pos > 5;
    on(`FAL-${n}`, contar(s, `FAL-${n}`, abiertas && s.caudales[`HT${n}-R204` as "HT211-R204"] < 0.1) >= 10);
  }
  // Cabeza, receptores y tanques
  on("LAH-204I", s.recipientes["S-204"].m.agua >= 40);
  const nD = nivelPct(s, "D-204");
  on("LAH-204R", nD >= 85 && nD < 95);
  on("LAHH-204R", nD >= 95);
  on("LAH-207", nivelPct(s, "T-207") >= 85);
  on("LAH-208", nivelPct(s, "T-208") >= 85);
  on("LAH-209", nivelPct(s, "T-209") >= 85);
  const nS = nivelPct(s, "S-206");
  on("LAH-206", nS >= 85 && nS < 95);
  on("LAHH-206", nS >= 95);
  on("LAH-215", s.receptores["C-215"].liquido > 300);
  on("CSS", s.r.hirviendo && !["XV-204RF", "XV-204SP", "XV-204D"].some((v) => s.valvulas[v as XvId].pos > 5));
  // Cambio de fase en la línea de fondo y en la salida de la bola
  aal(s, "R-204", "AAL-204C", s.caudales["R204-FONDO"] > 0.01, "XV-204F");
  aal(s, "S-206", "AAL-206C", s.caudales["S206-FONDO"] > 0.01, "XV-206F");
  on("FAL-204J", s.r.circ < P2.circMin);
  on("LAL-204J", s.r.tcu.expansion < 20);
  on("CHG", s.r.tcu.cambiandoHasta !== null);
  on("ESP", s.r.espuma);
  on("AIR", s.r.sinAire);
  // FN-210, C-215 y envasado (apartado 14)
  const F = s.fn;
  const conDisolvente = s.recipientes["FN-210"].m.tol > 1;
  const pfn = F.p - P2.pAtm;
  on("PAH-210", pfn > 1.3);
  on("PVH-210", contar(s, "PVH-210", s.motores["P-211"].funciona && s.valvulas["XV-210P"].pos > 50 && F.p * 1000 > 100) >= 900);
  const tA = s.recipientes["FN-210"].T;
  const hayTorta = solidoDe(s.recipientes["FN-210"].m) > 10;
  on("TAH-210", hayTorta && tA > 55);
  on("TDA-210", hayTorta && Math.abs(tiFN(s) - tA) > 3);
  on("OAH-210", conDisolvente && F.o2 > 2);
  on("IAH-210", intensidadM210(s) > 110 || s.motores["M-210"].disparado);
  on("WAH-210E", s.envasado.enBascula !== null && s.envasado.enBascula.envase === "bidon" && pesoBascula(s) >= P2.bidonKg);
  on("SAH-215", (s.interno.cont.finosHasta ?? 0) >= s.t);
  on("PVH", contar(s, "PVH", s.inputs.lazos["PIC-204"].on && s.inputs.lazos["PIC-204"].pModo === "vacio" && R.pGas * 1000 > s.inputs.lazos["PIC-204"].sp + 20) >= 900);
}

/** AAL-204C / AAL-206C: la conductividad cae por debajo del 20 % de la de partida (VE). Con «corte automático», cierra. */
function aal(s: State, id: "R-204" | "S-206", alarma: "AAL-204C" | "AAL-206C", corre: boolean, xv: XvId) {
  const fa = s.fases[id];
  if (!corre) {
    fa.condInicial = null;
    setAlarm(s, alarma, false);
    return;
  }
  const c = activa(s, "conductimetro") && id === "R-204" ? Math.max(25, fa.condInicial ?? 30) : faseInferior(s, id).cond;
  if (fa.condInicial === null) fa.condInicial = c;
  const cae = fa.condInicial > 1 && c < P2.aalFraccion * fa.condInicial;
  setAlarm(s, alarma, cae);
  if (cae && s.inputs.corteAuto && s.inputs.valvulas[xv] >= 50) {
    s.inputs.valvulas[xv] = 0;
    evento(s, `Corte automático por conductividad: cierra ${xv}`);
  }
}
