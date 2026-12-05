// Reactor R-204 v2: lo que hace solo el sistema de control (docs/plan/reactor-v2.md, 3.4, 3.5, 3.2 y 5).
// Cascada TIC-204 → TIC-204J con rampa y límite camisa-masa, rango partido de la TCU y cambio de medio de frío, PIC-204
// en modo presión o vacío, avisos de carga de los HT (WAP y WAH, que NO cierran nada: decisión 12.3), preselección de
// FQ-205 (que sí para la dosificadora), cronómetros de la hoja, registros para la revisión y ciclos de inertización.

import { TOTALIZADORES } from "./planta";
import {
  P2, aguaLibre, contar, evento, fmt, fmtHora, kgTotal, pGauge, pausar, setAlarm, tmControl, tmReal, volumen,
} from "./nucleo";
import { enAdicion } from "./seguridad";
import type { Cronometro, LazoId, State, TotalizadorId } from "./tipos";

/* ───────────────────────────── Temperatura: cascada y rango partido (3.4) ───────────────────────────── */

/** Rampa de consigna: el DCS mueve `sp` hasta `destino` a `porHora` unidades por hora. */
function rampa(s: State, id: LazoId) {
  const lz = s.inputs.lazos[id];
  if (!lz.rampa) return;
  const paso = Math.abs(lz.rampa.porHora) / 3600;
  const d = lz.rampa.destino - lz.sp;
  if (Math.abs(d) <= paso) {
    lz.sp = lz.rampa.destino;
    lz.rampa = null;
    evento(s, `${id}: la rampa llega a ${fmt(lz.sp, 1)}`);
  } else lz.sp += Math.sign(d) * paso;
}

/** Medio de frío: cambiar de agua de torre a glicol (o al revés) tarda 3 min con el frío al 30 % (VE). */
function medioFrio(s: State) {
  const tcu = s.r.tcu;
  if (s.inputs.frio === tcu.medio) {
    if (tcu.cambiandoHasta !== null) tcu.cambiandoHasta = null;
    return;
  }
  if (tcu.cambiandoHasta === null) {
    tcu.cambiandoHasta = s.t + P2.cambioMedio;
    evento(s, `TCU: cambiando a ${s.inputs.frio === "glicol" ? "glicol" : "agua de torre"} (3 min)`);
  } else if (s.t >= tcu.cambiandoHasta) {
    tcu.medio = s.inputs.frio;
    tcu.cambiandoHasta = null;
    evento(s, `TCU: frío con ${tcu.medio === "glicol" ? "glicol" : "agua de torre"}`);
  }
}

/** Cascada TIC-204 (masa) → TIC-204J (camisa) con antisaturación y la consigna de camisa a ± límite de la masa (v1). */
export function controlTemperatura(s: State) {
  medioFrio(s);
  rampa(s, "TIC-204");
  const tic = s.inputs.lazos["TIC-204"];
  const ticj = s.inputs.lazos["TIC-204J"];
  const tcu = s.r.tcu;
  const tm = tmControl(s);
  const lim = tic.limiteDT ?? 50;
  const frioMax = s.trips.includes("I-02") || s.trips.includes("I-10");
  let jSp = ticj.sp;
  if (ticj.modo === "CAS" && tic.on) {
    if (tic.modo === "AUTO") {
      const e = tic.sp - tm;
      const lo = tm - lim;
      const hi = tm + lim;
      const sinI = tic.sp + 3 * e;
      if ((sinI + tcu.iMasa < hi || e < 0) && (sinI + tcu.iMasa > lo || e > 0)) tcu.iMasa = Math.max(-30, Math.min(30, tcu.iMasa + e / 600));
      jSp = Math.min(hi, Math.max(lo, sinI + tcu.iMasa));
      tic.out = Math.max(-100, Math.min(100, ((jSp - tm) / lim) * 100));
    } else {
      jSp = tm + (tic.out / 100) * lim;
    }
  } else if (ticj.modo === "CAS") {
    jSp = tcu.jSpCalc; // sin maestro, la camisa se queda donde estaba
  }
  if (frioMax) jSp = -20;
  jSp = Math.min(P2.tJacketMax, jSp);
  tcu.jSpCalc = jSp;
  let u = ticj.out;
  if (ticj.modo !== "MAN" || frioMax) {
    const e = jSp - s.r.tj;
    const sinI = 8 * e;
    if ((sinI + tcu.iJacket < 100 || e < 0) && (sinI + tcu.iJacket > -100 || e > 0)) tcu.iJacket = Math.max(-100, Math.min(100, tcu.iJacket + e / 30));
    u = Math.max(-100, Math.min(100, sinI + tcu.iJacket));
  }
  if (frioMax) u = -100;
  // Protección del vitrificado: con la camisa ya en el límite de diferencia, la TCU no da más calor ni más frío
  else if (ticj.modo === "CAS" && tic.on) {
    const hay = s.recipientes["R-204"].m.tol + s.recipientes["R-204"].m.agua > 5;
    if (hay && u > 0 && s.r.tj - tm >= lim) u = 0;
    if (hay && u < 0 && tm - s.r.tj >= lim) u = 0;
  }
  // Sin calor con presión muy alta (I-03), sin circulación (I-12, P-5) o con el paro de emergencia (I-10)
  if (u > 0 && (s.trips.includes("I-03") || s.trips.includes("I-12") || s.trips.includes("I-10") || s.r.circ < P2.circMin)) u = 0;
  tcu.u = u;
  if (ticj.modo !== "MAN" || frioMax) ticj.out = u;
}

/** Posición de las reguladoras de los lazos (rango partido de la TCU y PIC-204). */
export function valvulasLazo(s: State) {
  const tcu = s.r.tcu;
  let u = tcu.u;
  const at = s.faults.find((f) => f.id === "tcuAtascada" && f.estado === "activa");
  if (at) u = at.dato; // la válvula se queda donde estaba
  if (s.r.sinCorriente) u = 0;
  const vl = s.valvulasLazo;
  vl["TV-204H"] = Math.max(0, u);
  vl["TV-204W"] = tcu.medio === "agua" ? Math.max(0, -u) : 0;
  vl["TV-204G"] = tcu.medio === "glicol" ? Math.max(0, -u) : 0;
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

/* ───────────────────────────── Presión: PIC-204 (3.5) ───────────────────────────── */

/**
 * PIC-204. Modo presión: N₂ por PV-204N por debajo de la consigna (bar g) y venteo por PV-204V por encima (v1).
 * Modo vacío: PV-204P abierta mientras la presión esté por encima de la consigna (mbar abs) y sangrado de N₂ por PV-204N
 * si baja 10 mbar de ella (VE). En MAN, la salida la pone el operador.
 */
export function controlPresion(s: State) {
  const pic = s.inputs.lazos["PIC-204"];
  if (!pic.on || pic.modo === "MAN") return;
  if (pic.pModo === "vacio") {
    const p = s.recipientes["R-204"].pGas * 1000;
    pic.out = p > pic.sp ? -100 : p < pic.sp - 10 ? 100 : 0;
  } else {
    const pg = pGauge(s);
    if (pg < pic.sp - 0.02) pic.out = 100;
    else if (pg > pic.sp + 0.02) pic.out = -Math.min(100, ((pg - pic.sp) * 20 * 100) / P2.ventMax);
    else pic.out = 0;
  }
}

/* ───────────────────────────── Avisos de carga y preselección (3.2, decisión 12.3) ───────────────────────────── */

const AVISOS: TotalizadorId[] = ["WQ-211", "WQ-212A", "WQ-212", "WQ-213", "WQ-214"];

/** WAP (faltan N kg) y WAH (alcanzado): solo avisan mientras la válvula de la carga está abierta. */
export function avisosCarga(s: State) {
  for (const id of AVISOS) {
    const def = TOTALIZADORES[id];
    const p = s.inputs.presel[id];
    const abierta = s.valvulas[def.valvula].pos > 5;
    const tot = s.totales[id];
    const n = def.aviso!;
    const conObjetivo = p.kg > 0 && abierta;
    setAlarm(s, `WAP-${n}`, conObjetivo && tot >= p.kg - p.preaviso && tot < p.kg);
    setAlarm(s, `WAH-${n}`, conObjetivo && tot >= p.kg);
  }
  // FQ-205: la dosificadora con totalizador sí para sola al llegar a la preselección menos el anticipo
  const p = s.inputs.presel["FQ-205"];
  if (p.kg > 0 && s.inputs.motores["P-205"] && s.bIndicado >= p.kg - p.anticipo) {
    s.inputs.motores["P-205"] = false;
    s.inputs.valvulas["XV-205"] = 0;
    evento(s, `FQ-205 llega a ${fmt(p.kg, 0)} kg: el DCS para P-205 y cierra XV-205`);
    pausar(s, "preseleccion", `FQ-205: ${fmt(s.bIndicado, 1)} kg de B; P-205 parada y XV-205 cerrada`);
  }
}

/* ───────────────────────────── Cronómetros de la hoja (5) ───────────────────────────── */

function cron(s: State, id: Cronometro["id"], activo: boolean, reinicio: string | null) {
  const c = s.cronometros.find((x) => x.id === id);
  if (!c) return;
  if (reinicio && c.acumulado > 0) {
    c.reinicios.push({ t: s.t, motivo: reinicio });
    evento(s, `${c.texto}: reiniciado (${reinicio}) a las ${fmtHora(s.t)}`);
    c.acumulado = 0;
    c.desde = null;
    c.cumplido = null;
    c.activo = false;
  }
  if (activo) {
    if (!c.activo) {
      c.activo = true;
      c.desde = s.t;
    }
    c.acumulado += 1;
    if (c.cumplido === null && c.acumulado >= c.cumpleEn) {
      c.cumplido = s.t;
      pausar(s, "cronometro", `${c.texto}: cumplido (${Math.round(c.cumpleEn / 60)} min)`);
      evento(s, `${c.texto}: cumplido`);
    }
  } else c.activo = false;
}

export function cronometros(s: State) {
  const r = s.registros;
  const rpm = s.r.rpm;
  const R = s.recipientes["R-204"].m;
  const dosFases = aguaLibre(R) > 0.5;
  const cumplido = (id: Cronometro["id"]) => s.cronometros.find((c) => c.id === id)?.cumplido !== null;
  // Reflujo: hierve con XV-204RF tras la adición (se acumula, como el tiempo de reflujo de v1)
  cron(s, "reflujo", s.r.hirviendo && s.valvulas["XV-204RF"].pos > 50 && r.finAdicion !== null, null);
  // Lavado 1: agitación tras cerrar XV-213 y reposo antes de abrir el fondo
  const decant1 = r.decantaciones.some((d) => d.desde === "R-204");
  const lav1 = s.totales["WQ-213"] > 100 && !decant1;
  const agit1 = lav1 && s.valvulas["XV-213"].pos <= 5 && rpm >= 60;
  cron(s, "agitLavado1", agit1, lav1 && !cumplido("agitLavado1") && rpm < 60 ? "agitador parado antes de tiempo" : null);
  cron(s, "reposo1", lav1 && dosFases && rpm <= 5, lav1 && rpm > 5 ? "agitador en marcha" : null);
  // Lavado 2: agitación, reposo en el reactor antes de pasar a la bola y reposo en la bola
  const lav2 = s.totales["WQ-212"] > 100 && !s.interno.bolaUsada;
  cron(s, "agitLavado2", lav2 && s.valvulas["XV-212"].pos <= 5 && rpm >= 60, lav2 && !cumplido("agitLavado2") && rpm < 60 ? "agitador parado antes de tiempo" : null);
  cron(s, "reposoR2", lav2 && dosFases && rpm <= 5, lav2 && rpm > 5 ? "agitador en marcha" : null);
  const S = s.recipientes["S-206"].m;
  const bolaSinVaciar = s.interno.bolaUsada && !r.decantaciones.some((d) => d.desde === "S-206");
  const enBola = bolaSinVaciar && aguaLibre(S) > 0.5;
  cron(s, "reposoBola", enBola && !s.interno.entraBola, enBola && s.interno.entraBola ? "entra líquido en la bola" : null);
  // Cristalización: maduración desde la siembra (hasta empezar la rampa), mantenimiento a 0–5 °C; limpieza a 55–65 °C
  const T = tmReal(s);
  const hayCristal = R.ax22s > 1 && r.iniDescarga === null;
  cron(s, "maduracion", r.siembra !== null && hayCristal && r.iniRampa === null, null);
  cron(s, "mantenimiento", hayCristal && T >= 0 && T <= 5, hayCristal && T > 5.5 && r.mantenimientoDesde !== null ? "la masa sale de 0–5 °C" : null);
  // Soplado de la torta del FN-210 con N₂ (después de los lavados)
  cron(s, "soplado", s.interno.cont.soplando === 1 && r.lavadosTorta.length > 0, null);
  cron(s, "limpieza", r.finDescarga !== null && T >= 55 && T <= 65 && volumen(s, "R-204") > 100, null);
}

/** Registros de la cristalización (3.10): rampa, ΔT camisa-masa, costra en la pared y mantenimiento. */
export function registrosCristal(s: State) {
  const r = s.registros;
  const R = s.recipientes["R-204"];
  const c = s.r.cristal;
  const tic = s.inputs.lazos["TIC-204"];
  const enCrist = R.m.ax22s > 1 && r.iniDescarga === null && (r.siembra !== null || c.nucleacion !== "no");
  if (!enCrist) {
    s.interno.ventana = null;
    return;
  }
  if (tic.rampa && r.iniRampa === null) r.iniRampa = s.t;
  if (r.iniRampa !== null && r.finRampa === null && !tic.rampa) r.finRampa = s.t;
  // Velocidad de enfriamiento: la programada en la rampa y la de la masa en ventanas de 10 min
  let v = tic.rampa && tic.rampa.destino < tic.sp ? Math.abs(tic.rampa.porHora) : 0;
  const w = s.interno.ventana;
  if (!w) s.interno.ventana = { t: s.t, T: R.T };
  else if (s.t - w.t >= 600) {
    v = Math.max(v, ((w.T - R.T) / (s.t - w.t)) * 3600);
    s.interno.ventana = { t: s.t, T: R.T };
  }
  r.maxRampa = Math.max(r.maxRampa, v);
  if (v > 30) c.finos = Math.max(c.finos, Math.min(1, (v - 30) / 30)); // «enfriar deprisa da finos»
  const dT = Math.abs(s.r.tj - R.T);
  r.maxDTcrist = Math.max(r.maxDTcrist, dT);
  if (contar(s, "costra", dT > P2.costraDT) >= 600 && c.costra < P2.costraKg) {
    c.costra = P2.costraKg;
    evento(s, "Costra de producto en la pared: la camisa ha ido más de 15 °C por debajo de la masa durante 10 min");
  }
  if (R.T <= 5 && R.T >= 0 && r.mantenimientoDesde === null) r.mantenimientoDesde = s.t;
}

/* ───────────────────────────── Registros, ciclos y pausas ───────────────────────────── */

/** Registros de proceso para la hoja y la revisión (v1 ampliado). */
export function registros(s: State) {
  const r = s.registros;
  const tm = tmReal(s);
  const hay = kgTotal(s.recipientes["R-204"].m) > 5;
  r.maxTm = Math.max(r.maxTm, tm);
  r.maxP = Math.max(r.maxP, pGauge(s));
  const dT = Math.abs(s.r.tj - tm);
  if (hay) {
    r.maxDT = Math.max(r.maxDT, dT);
    // Límite del vitrificado (50 °C, como v1); el de 15 °C de la cristalización tiene su propio hallazgo (costra)
    if (dT > 50.5) r.tiempoDTexcedido += 1;
  }
  if (enAdicion(s)) {
    r.minTmAdicion = r.minTmAdicion === null ? tm : Math.min(r.minTmAdicion, tm);
    r.maxTmAdicion = r.maxTmAdicion === null ? tm : Math.max(r.maxTmAdicion, tm);
  }
  // La adición acaba cuando FQ-205 llega a la preselección menos el anticipo (599,5 kg): unos 59,9 min a 600 kg/h
  if (r.inicioAdicion !== null && r.finAdicion === null && s.bAlimentado >= 599) r.finAdicion = s.t;
  // Presión máxima mientras entra el bicarbonato o sale CO₂ (lavado 1)
  if (s.caudales["HT213-R204"] > 0 || s.interno.co2Ahora > 0.001) r.pmaxBic = Math.max(r.pmaxBic ?? 0, pGauge(s));
  // Paros del agitador (para la hoja: hora de paro antes de cada decantación)
  const agit = s.motores["M-204"].funciona;
  if (s.interno.agitAntes && !agit) {
    const paso = r.co2Total <= 0 ? "agitacion" : !r.decantaciones.some((d) => d.desde === "R-204") ? "decantacion1" : "decantacion2";
    r.paroAgitador.push({ t: s.t, paso });
  }
  s.interno.agitAntes = agit;
}

/**
 * Ciclos de inertización (v1): un ciclo es bajar con vacío y volver a subir con N₂ por encima de 900 mbar abs con la
 * XV-204N ya cerrada. Solo con el reactor vacío.
 */
export function ciclos(s: State) {
  if (volumen(s, "R-204") > 5) return;
  const r = s.registros;
  const p = s.recipientes["R-204"].pGas * 1000;
  const vacio = s.motores["P-206"].funciona && s.valvulasLazo["PV-204P"] > 0;
  const n2 = s.valvulas["XV-204N"].pos > 5 || s.valvulasLazo["PV-204N"] > 0;
  if (vacio) {
    if (r.enCiclo && r.enCiclo.fase === "n2" && r.enCiclo.pMax >= 900) r.ciclos.push({ pMin: Math.round(r.enCiclo.pMin), pMax: Math.round(r.enCiclo.pMax) });
    if (!r.enCiclo || r.enCiclo.fase === "n2") r.enCiclo = { pMin: p, pMax: 0, fase: "vacio" };
    r.enCiclo.pMin = Math.min(r.enCiclo.pMin, p);
  } else if (r.enCiclo && r.enCiclo.fase === "vacio" && n2) {
    r.enCiclo.fase = "n2";
  }
  if (r.enCiclo && r.enCiclo.fase === "n2") {
    r.enCiclo.pMax = Math.max(r.enCiclo.pMax, p);
    if (p >= 900 && s.valvulas["XV-204N"].pos <= 5) {
      r.ciclos.push({ pMin: Math.round(r.enCiclo.pMin), pMax: Math.round(r.enCiclo.pMax) });
      r.enCiclo = null;
      evento(s, `Ciclo de inertización ${r.ciclos.length} completo`);
    }
  }
}

/** Pausas de laboratorio y de consigna alcanzada (4.3). */
export function pausasProceso(s: State) {
  for (const m of s.samples) {
    if (m.ready === s.t) {
      const txt = m.que === "ipc" ? `IPC: B ${fmt(m.bResidual, 2)} %, impureza ${fmt(m.impureza, 2)} %`
        : m.que === "ph" ? `pH de la acuosa: ${fmt(m.ph, 1)}` : `Karl Fischer: ${fmt(m.agua, 3)} % de agua`;
      pausar(s, "laboratorio", `Resultado: ${txt}`);
      evento(s, `Resultado del laboratorio: ${txt}`);
    }
  }
  const tic = s.inputs.lazos["TIC-204"];
  if (!tic.on || tic.rampa) return;
  if (tic.sp !== s.interno.spAnterior) {
    s.interno.spAnterior = tic.sp;
    s.interno.enConsigna = false;
  }
  const d = Math.abs(tmControl(s) - tic.sp);
  if (!s.interno.enConsigna && d <= 1) {
    s.interno.enConsigna = true;
    pausar(s, "consigna", `TI-204 llega a la consigna de ${fmt(tic.sp, 1)} °C`);
  }
}
