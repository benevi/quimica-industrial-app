// Reactor R-204 v2: física de cada segundo (docs/plan/reactor-v2.md, apartado 3).
// Trasvases por gravedad y con bomba (3.2), salida de fondo capa a capa y bola S-206 (3.8, 3.8 bis), reposo de las
// fases (3.3), neutralización con CO₂ (3.3), reacción con acumulación (v1), camisa monofluido con TCU (3.4), masa con
// ebullición y condensado (v1 y 3.7) y gas de cabeza con N₂, venteo, vacío y fugas (v1 y 3.5).
// Todo ocurre solo: el operador solo abre válvulas, arranca motores y pone consignas.

import { RECIPIENTES } from "./planta";
import {
  P2, activa, alturaCilindro, alturaReactor, anadir, aguaLibre, ap, areaMojada, averia, capCalor, coefU, contar, evento,
  extraerFondo, kgTotal, litros, masaVacia, nivelPct, o2, pAbsR, pSatTol, pVaporMasa, pausar, quitarFraccion, tEbullicion,
  trasvasar, volGasR, volumen,
} from "./nucleo";
import type { HtId, HvId, LineaId, Masa, State, TotalizadorId, XvId } from "./tipos";

const K = (c: number) => c + 273.15;

/* ───────────────────────────── Trasvases desde los HT por gravedad (3.2) ───────────────────────────── */

const HT_LINEA: Record<HtId, { xv: XvId; hv: HvId; linea: LineaId; wq: TotalizadorId; n2: LineaId }> = {
  "HT-211": { xv: "XV-211", hv: "HV-211", linea: "HT211-R204", wq: "WQ-211", n2: "N2-HT211" },
  "HT-212": { xv: "XV-212", hv: "HV-212", linea: "HT212-R204", wq: "WQ-212", n2: "N2-HT212" },
  "HT-213": { xv: "XV-213", hv: "HV-213", linea: "HT213-R204", wq: "WQ-213", n2: "N2-HT213" },
  "HT-214": { xv: "XV-214", hv: "HV-214", linea: "HT214-R204", wq: "WQ-214", n2: "N2-HT214" },
};

/**
 * Caudal por gravedad desde un HT, L/s: Q = Cv × a_HV × a_XV × √Δh, con Δh = z + h_HT + (P_HT − P_R) / (ρ g).
 * El tubo buzo descarga cerca del fondo del reactor y su columna no se resta (simplificación del documento).
 */
export function caudalGravedadHT(s: State, ht: HtId): number {
  const l = HT_LINEA[ht];
  const a = ap(s, l.xv) * ap(s, l.hv);
  if (a <= 0) return 0;
  const rec = s.recipientes[ht];
  const vL = litros(rec.m);
  if (vL < 0.05) return 0;
  const def = RECIPIENTES[ht];
  const rho = (kgTotal(rec.m) / vL) * 1000;
  const dh = (def.alturaSalida ?? 4) + alturaCilindro(s, ht) + ((rec.pGas - s.recipientes["R-204"].pGas) * 1e5) / (rho * P2.g);
  if (dh <= 0) return 0;
  return Math.min(vL, (def.cv ?? 1) * a * Math.sqrt(dh));
}

/** Gas de cabeza del HT: el regulador PCV mantiene la manta; con la avería htN2, HT-211 se expande sin N₂ (Boyle). */
function presionHT(s: State, ht: HtId) {
  const rec = s.recipientes[ht];
  const vGas = Math.max(1, RECIPIENTES[ht].capacidadL - litros(rec.m));
  const f = ht === "HT-211" ? averia(s, "htN2") : undefined;
  if (f && f.estado === "activa") rec.pGas = f.dato / vGas;
  else rec.pGas = P2.pAtm + (RECIPIENTES[ht].mantaN2 ?? 0.03);
}

function registrarCarga(s: State, wq: TotalizadorId, Ls: number) {
  const r = s.registros.cargas;
  const c = r[wq];
  if (Ls > 0) {
    const lmin = Ls * 60;
    if (!c) r[wq] = { ini: s.t, fin: null, kg: s.totales[wq], caudalMaxIni: volumen(s, "R-204") < 300 ? lmin : 0 };
    else {
      c.fin = null;
      c.kg = s.totales[wq];
      if (volumen(s, "R-204") < 300) c.caudalMaxIni = Math.max(c.caudalMaxIni, lmin);
    }
  } else if (c && c.fin === null) {
    c.fin = s.t;
    c.kg = s.totales[wq];
  }
}

/** Cargas desde HT-211…214 al R-204, llenado de HT-212 desde la red y relleno de HT-211 desde T-210. */
export function trasvasesHT(s: State) {
  for (const ht of ["HT-211", "HT-212", "HT-213", "HT-214"] as HtId[]) {
    presionHT(s, ht);
    const l = HT_LINEA[ht];
    const q = caudalGravedadHT(s, ht);
    if (q > 0) {
      const m = trasvasar(s, ht, "R-204", q);
      const kg = kgTotal(m);
      s.totales[l.wq] += kg;
      s.caudales[l.linea] = q * 60;
      // El regulador repone en volumen lo que sale (solo informativo)
      if (s.recipientes[ht].pGas >= P2.pAtm) s.caudales[l.n2] = ((q / 1000) * s.recipientes[ht].pGas * 1e5) / (P2.R * K(20));
      if (ht === "HT-211" || ht === "HT-214") s.registros.o2AlCargar = Math.max(s.registros.o2AlCargar ?? 0, o2(s));
    }
    registrarCarga(s, l.wq, q);
  }
  // HT-214 tiene camisa de glicol: el tolueno se mantiene frío (VE)
  // Red de agua purificada a HT-212 (80 L/min con XV-212A abierta)
  const qAP = P2.qAP * ap(s, "XV-212A");
  if (qAP > 0) {
    const vLibre = RECIPIENTES["HT-212"].capacidadL - volumen(s, "HT-212");
    const L = Math.min(qAP, Math.max(0, vLibre));
    const m = masaVacia();
    m.agua = L;
    anadir(s, "HT-212", m, 20);
    s.totales["WQ-212A"] += L;
    s.caudales["AP-HT212"] = L * 60;
  }
  registrarCarga(s, "WQ-212A", qAP);
  // T-210 a HT-211 con P-210 (limpieza): WQ-211 cuenta también lo que entra
  if (s.motores["P-210"].funciona && ap(s, "HV-210") > 0.05 && ap(s, "XV-210A") > 0.05) {
    const L = Math.min(P2.qP210, volumen(s, "T-210"));
    const m = trasvasar(s, "T-210", "HT-211", L);
    s.totales["WQ-211"] += kgTotal(m);
    s.caudales["T210-HT211"] = L * 60;
  }
}

/* ───────────────────────────── Dosificación de B con P-205 ───────────────────────────── */

/** Caudal real de B, kg/h (v1: con el caudalímetro descalibrado la bomba mete un 25 % más; la XV que pasa, 40 kg/h). */
export function feedReal(s: State) {
  const hay = s.recipientes["HT-205"].m.b > 0.01 && ap(s, "HV-205") > 0.05;
  if (!hay) return 0;
  if (s.motores["P-205"].funciona) {
    const fic = s.inputs.lazos["FIC-205"];
    const sp = fic.modo === "MAN" ? (fic.out / 100) * P2.feedMax : fic.sp;
    const q = Math.min(Math.max(sp, 0), P2.feedMax) * (activa(s, "caudalimetro") ? 1.25 : 1);
    return q * Math.min(1, ap(s, "XV-205") * 1.0);
  }
  return activa(s, "valvulaB") && ap(s, "XV-205") > 0.05 ? 40 : 0;
}

/** Lo que marca el caudalímetro FT-205 (v1: un 20 % de menos con la avería). */
export const feedIndicado = (s: State) => (activa(s, "caudalimetro") ? feedReal(s) * 0.8 : feedReal(s));

export function dosificarB(s: State) {
  const q = feedReal(s); // kg/h
  s.inputs.lazos["FIC-205"].on = s.motores["P-205"].funciona;
  if (q <= 0) return;
  const kg = Math.min(q / 3600, s.recipientes["HT-205"].m.b);
  s.recipientes["HT-205"].m.b -= kg;
  const m = masaVacia();
  m.b = kg;
  anadir(s, "R-204", m, s.recipientes["HT-205"].T);
  s.bAlimentado += kg;
  s.bIndicado += feedIndicado(s) / 3600;
  s.totales["FQ-205"] = s.bIndicado;
  s.caudales["HT205-R204"] = q;
  const r = s.registros;
  if (r.inicioAdicion === null) r.inicioAdicion = s.t;
}

/* ───────────────────────────── Fondo del reactor y bola S-206 (3.8, 3.8 bis) ───────────────────────────── */

type Decant = State["registros"]["decantaciones"][number];

function anotarDecantacion(s: State, desde: "R-204" | "S-206", m: Masa | null) {
  const lista = s.registros.decantaciones;
  let d: Decant | undefined;
  for (let k = lista.length - 1; k >= 0; k--) if (lista[k].desde === desde) { d = lista[k]; break; }
  if (m) {
    if (!d || (d.fin !== null && s.t - d.fin > 600)) {
      const rd = s.fases[desde].reposoDesde;
      d = { desde, ini: s.t, fin: null, kgAcuosa: 0, kgAx22: 0, reposo: rd === null ? 0 : s.t - rd };
      lista.push(d);
    }
    d.fin = null;
    d.kgAcuosa += kgTotal(m);
    d.kgAx22 += m.ax22 + m.ax22s;
  } else if (d && d.fin === null) d.fin = s.t;
}

/** Salida por la válvula de fondo del R-204 a T-207, S-206 o T-209 por gravedad, y de la bola S-206 a T-207 o con P-208. */
export function fondo(s: State) {
  const aF = ap(s, "XV-204F") * ap(s, "HV-204F");
  const hR = alturaReactor(s);
  const vR = volumen(s, "R-204");
  s.interno.entraBola = false;
  let aT207 = 0;
  if (aF > 0 && vR > 0.01) {
    const q207 = P2.cvFondo * aF * ap(s, "XV-207") * Math.sqrt(P2.zT207 + hR);
    const q209 = P2.cvFondo * aF * ap(s, "XV-209") * Math.sqrt(P2.zT207 + hR);
    const qS = nivelPct(s, "S-206") < 100 ? P2.cvFondo * aF * ap(s, "XV-206") * Math.sqrt(P2.zS206 + hR) : 0;
    const qTot = Math.min(q207 + q209 + qS, vR);
    if (qTot > 0) {
      const sale = extraerFondo(s, "R-204", qTot);
      const T = s.recipientes["R-204"].T;
      const parte = (q: number) => {
        const m = { ...sale.m };
        for (const c of Object.keys(m) as (keyof Masa)[]) m[c] *= q / (q207 + q209 + qS);
        return m;
      };
      if (q207 > 0) {
        const m = parte(q207);
        anadir(s, "T-207", m, T);
        anotarDecantacion(s, "R-204", m);
        aT207 = q207;
      }
      if (q209 > 0) anadir(s, "T-209", parte(q209), T);
      if (qS > 0) {
        anadir(s, "S-206", parte(qS), T);
        s.fases["S-206"].capaIntermedia += sale.capa * (qS / (q207 + q209 + qS));
        s.interno.entraBola = true;
        s.interno.bolaUsada = true;
        s.caudales["FONDO-S206"] = qS * 60;
        s.caudales["S206-GAS"] = ((qS / 1000) * s.recipientes["R-204"].pGas * 1e5) / (P2.R * K(T));
      }
      s.caudales["R204-FONDO"] = qTot * 60;
      s.caudales["FONDO-T207"] = q207 * 60;
      s.caudales["FONDO-T209"] = q209 * 60;
    }
  }
  if (aT207 <= 0) anotarDecantacion(s, "R-204", null);

  // Bola S-206: fase inferior a T-207 por gravedad, o todo de vuelta al R-204 con P-208
  const vS = volumen(s, "S-206");
  const aS = ap(s, "XV-206F") * ap(s, "HV-206F");
  let bolaAT207 = false;
  if (aS > 0 && vS > 0.01) {
    const qW = Math.min(vS, P2.cvBola * aS * ap(s, "XV-206W") * Math.sqrt(P2.zBola + alturaCilindro(s, "S-206")));
    const qR = s.motores["P-208"].funciona && ap(s, "XV-206R") > 0.5 ? Math.min(vS - qW, P2.qP208) : 0;
    if (qW > 0) {
      const sale = extraerFondo(s, "S-206", qW);
      anadir(s, "T-207", sale.m, s.recipientes["S-206"].T);
      anotarDecantacion(s, "S-206", sale.m);
      bolaAT207 = true;
      s.caudales["S206-T207"] = qW * 60;
    }
    if (qR > 0) {
      const sale = extraerFondo(s, "S-206", qR);
      anadir(s, "R-204", sale.m, s.recipientes["S-206"].T);
      s.caudales["S206-R204"] = qR * 60;
    }
    s.caudales["S206-FONDO"] = (qW + qR) * 60;
  }
  if (!bolaAT207) anotarDecantacion(s, "S-206", null);
  s.recipientes["S-206"].pGas = s.recipientes["R-204"].pGas; // respira por la cabeza del reactor
}

/** Bombas de trasvase sencillas: P-209 (D-204 a T-209). P-207 y la descarga a C-215 o FN-210 llegan en la fase 4. */
export function bombas(s: State) {
  if (s.motores["P-209"].funciona && ap(s, "XV-204R") > 0.5) {
    const L = Math.min(P2.qP209, volumen(s, "D-204"));
    if (L > 0) {
      trasvasar(s, "D-204", "T-209", L);
      s.caudales["D204-T209"] = L * 60;
    }
  }
}

/* ───────────────────────────── Fases: reposo (3.3) ───────────────────────────── */

/**
 * Reposo de las fases: con el agitador en marcha (o entrando líquido en la bola) todo está disperso (f = 0); al parar,
 * la acuosa decanta con f(t) = 1 − e^(−t/τ). Al empezar cada reposo del reactor se forma la capa intermedia.
 */
export function reposo(s: State) {
  for (const id of ["R-204", "S-206"] as const) {
    const fa = s.fases[id];
    const m = s.recipientes[id].m;
    if (aguaLibre(m) <= 0.5) {
      fa.f = 0;
      fa.reposoDesde = null;
      fa.capaIntermedia = 0;
      s.interno.mezclado[id] = false;
      continue;
    }
    const mezcla = id === "R-204" ? s.r.rpm > 5 : s.interno.entraBola;
    if (mezcla) {
      if (fa.reposoDesde !== null || fa.f > 0) {
        fa.f = 0;
        fa.reposoDesde = null;
      }
      s.interno.mezclado[id] = true;
      continue;
    }
    const emulsion = id === "R-204" && activa(s, "emulsion");
    if (fa.reposoDesde === null) {
      fa.reposoDesde = s.t;
      if (id === "R-204" && s.interno.mezclado[id]) fa.capaIntermedia = emulsion ? P2.capaEmulsion : P2.capa;
    }
    s.interno.mezclado[id] = false;
    const tau = id === "R-204" ? (emulsion ? P2.tauREmulsion : P2.tauR) : P2.tauS;
    fa.f = 1 - (1 - fa.f) * Math.exp(-1 / tau);
  }
}

/* ───────────────────────────── Neutralización del HA con bicarbonato (3.3) ───────────────────────────── */

/** Grado de mezcla para la reacción (v1). */
export function mezcla(s: State) {
  if (volumen(s, "R-204") < P2.volMin) return s.r.rpm > 1 ? 0.5 : 0.05;
  return s.r.rpm >= 40 ? 1 : s.r.rpm > 1 ? s.r.rpm / 40 : 0.05;
}

/**
 * HA + NaHCO₃ → NaA + CO₂ + H₂O (3.3). Con agitación, cada mol de bicarbonato que entra neutraliza al momento un mol
 * de HA (y lo que estuviera acumulado). Sin agitación va al 5 % de esa velocidad (VE) y el HA se acumula con el
 * bicarbonato debajo: al arrancar el agitador sale todo el CO₂ de golpe.
 */
export function neutralizar(s: State) {
  const m = s.recipientes["R-204"].m;
  s.interno.co2Ahora = 0;
  if (m.ha <= 1e-6 || m.bic <= 1e-6 || m.agua <= 0.01) return; // el bicarbonato llega ya disuelto en su agua
  const nMax = Math.min(m.ha / P2.mmHA, m.bic / P2.mmBic);
  let n = nMax;
  if (mezcla(s) < 1) {
    const ht = s.recipientes["HT-213"].m;
    const molPorL = litros(ht) > 0.01 ? ht.bic / P2.mmBic / litros(ht) : 0;
    const entra = (s.caudales["HT213-R204"] / 60) * molPorL; // mol/s de bicarbonato que entran ahora
    n = Math.min(nMax, P2.sinAgitarNeut * entra);
  }
  m.ha = Math.max(0, m.ha - n * P2.mmHA);
  m.bic = Math.max(0, m.bic - n * P2.mmBic);
  m.sal += n * P2.mmSal;
  m.agua += n * P2.mmAgua;
  s.r.nCO2 += n;
  s.registros.co2Total += n;
  s.registros.co2Max = Math.max(s.registros.co2Max, n);
  s.interno.co2Ahora = n;
}

/* ───────────────────────────── Reacción (v1) ───────────────────────────── */

function kReaccion(t: number) {
  return P2.kRef * Math.exp((-P2.ea / P2.R) * (1 / K(t) - 1 / K(P2.tRef)));
}

/** AX-21 + B → AX-22 + HX, seudoprimer orden en B. Devuelve el calor desprendido, W. */
export function reaccion(s: State): number {
  const m = s.recipientes["R-204"].m;
  if (m.b <= 0) return 0;
  const T = s.recipientes["R-204"].T;
  let r = Math.min(m.b, kReaccion(T) * m.b * mezcla(s));
  r = Math.min(r, m.ax21 / P2.ax21PorB); // sin AX-21 no hay reacción
  if (r <= 0) return 0;
  const sel = Math.min(0.5, P2.selImp * Math.exp((T - P2.tRef) / P2.selImpEscala));
  const util = r * (1 - sel);
  m.b -= r;
  m.imp += r * sel;
  m.ax22 += util;
  m.ax21 = Math.max(0, m.ax21 - util * P2.ax21PorB);
  m.hx += util * P2.ax21PorB;
  return r * P2.dHr;
}

/* ───────────────────────────── Camisa monofluido con TCU (3.4) ───────────────────────────── */

/** Calor que da la TCU al fluido de la camisa, W, según las reguladoras del rango partido. */
function qTcu(s: State) {
  const vl = s.valvulasLazo;
  if (s.r.circ < P2.circMin || s.r.sinCorriente) return 0;
  const f = s.r.tcu.cambiandoHasta !== null ? P2.frioCambiando : 1;
  const tj = s.r.tj;
  const calor = s.r.tj < P2.tJacketMax ? (vl["TV-204H"] / 100) * P2.qCalorMax : 0;
  const agua = activa(s, "agua") ? 0 : (vl["TV-204W"] / 100) * P2.UAagua * Math.max(0, tj - P2.tAguaTorre) * f;
  const glicol = (vl["TV-204G"] / 100) * P2.UAglicol * Math.max(0, tj - P2.tGlicol) * f;
  return calor - agua - glicol;
}

/** Balance de la camisa y temperaturas de entrada y salida. Devuelve el calor a la masa, W. */
export function camisa(s: State): number {
  const hay = kgTotal(s.recipientes["R-204"].m) > 5;
  const qj = hay ? coefU(s) * areaMojada(s) * (s.r.tj - s.recipientes["R-204"].T) : 0;
  const q = qTcu(s);
  s.r.tj += (q - qj - P2.UAperdidas * (s.r.tj - P2.tAmb)) / P2.cJacket;
  if (s.r.circ >= P2.circMin) {
    const d = qj / (2 * P2.mcpCirc);
    s.r.tjIn = s.r.tj + d;
    s.r.tjOut = s.r.tj - d;
    s.caudales["TCU-CAMISA"] = s.r.circ;
    s.caudales["CAMISA-TCU"] = s.r.circ;
  } else {
    // Sin circulación: la entrada se enfría en la tubería y la salida se acerca a la masa (VE)
    s.r.tjIn += (P2.tAmb - s.r.tjIn) / 900;
    s.r.tjOut += (s.recipientes["R-204"].T - s.r.tjOut) / 300;
  }
  const vl = s.valvulasLazo;
  if (vl["TV-204H"] > 0 && q > 0) s.caudales["VAPOR-E204H"] = ((vl["TV-204H"] / 100) * P2.qCalorMax * 3.6) / 2086; // kg/h, h_fg ≈ 2086 kJ/kg a 6 bar g (VE)
  s.caudales["CW-E204W"] = (vl["TV-204W"] / 100) * 25;
  s.caudales["GL-E204G"] = (vl["TV-204G"] / 100) * 20;
  return qj;
}

/* ───────────────────────────── Masa: energía, ebullición y condensado (v1 y 3.7) ───────────────────────────── */

/** Camino de los gases del reactor y presión a la que hierve (v1). */
function salidaGases(s: State) {
  const pic = s.inputs.lazos["PIC-204"];
  const ventAbierto = s.valvulas["XV-204V"].pos > 5 || s.r.psvAbierta;
  const vacioActivo = pic.on && pic.pModo === "vacio" && s.motores["P-206"].funciona;
  const camino = ventAbierto || pic.on;
  const pHold = ventAbierto ? P2.pAtm : !pic.on ? Infinity : pic.pModo === "vacio" ? pic.sp / 1000 : P2.pAtm + pic.sp;
  return { ventAbierto, vacioActivo, camino, pHold, pic };
}

export function masaYEbullicion(s: State, qj: number, qr: number) {
  const R = s.recipientes["R-204"];
  const m = R.m;
  const mTot = kgTotal(m);
  s.registros.vaporVenteo = 0;
  const hirviendoAntes = s.r.hirviendo;
  s.r.hirviendo = false;
  if (mTot <= 5) {
    R.T += (s.r.tj - R.T) / 3000;
    finEbullicion(s, hirviendoAntes);
    return;
  }
  const C = capCalor(m);
  const V = litros(m) / 1000;
  const qAgit = (s.r.rpm / P2.rpmRef) ** 3 * 2500 * (V / 3);
  let qNet = qj + qr + qAgit - P2.UAperdidas * (R.T - P2.tAmb);
  const g = salidaGases(s);
  const hierve = g.camino && m.tol > 1 && pVaporMasa(s) >= g.pHold - 0.002 && qNet > 0;
  if (hierve) {
    s.r.hirviendo = true;
    if (!g.vacioActivo) {
      // El vapor empuja los inertes fuera por el venteo (v1)
      s.r.nN2 *= 0.99;
      s.r.nO2 *= 0.99;
      s.r.nCO2 *= 0.99;
    }
    const pa = R.pGas;
    const tb = tEbullicion(pa);
    let mv = Math.min(qNet / P2.hVap, m.tol); // kg/s de tolueno que se evapora
    // Condensador E-204: agua de torre por XV-CC; sin salida para el condensado se inunda (3.7)
    const rutas = (["XV-204RF", "XV-204SP", "XV-204D"] as XvId[]).filter((v) => s.valvulas[v].pos > 50);
    const inundado = contar(s, "condInundado", rutas.length === 0) >= P2.inundaCond;
    const agua = s.valvulas["XV-CC"].pos > 5 && !activa(s, "condensador") && !s.r.sinCorriente;
    let qcMax = agua ? P2.UAcond * (s.valvulas["XV-CC"].pos / 100) * Math.max(0, tb - P2.tAguaCond) : 2000;
    if (inundado) qcMax *= 0.2;
    const mc = Math.min(mv, qcMax / P2.hVap);
    let mu = mv - mc;
    s.caudales["R204-E204"] = mv * 3600;
    // Destino del condensado: a partes iguales entre las rutas abiertas (VE)
    const parte = rutas.length ? mc / rutas.length : 0;
    for (const v of rutas) {
      if (v === "XV-204RF") s.caudales["E204-R204"] = parte * 3600;
      else if (v === "XV-204D") {
        const d = masaVacia();
        d.tol = parte;
        m.tol -= parte;
        anadir(s, "D-204", d, 30);
        s.caudales["E204-D204"] = parte * 3600;
      } else {
        // Bola de cabeza S-204: el tolueno rebosa y vuelve al reactor (el agua llega en la fase 3)
        const d = masaVacia();
        d.tol = parte;
        m.tol -= parte;
        anadir(s, "S-204", d, 30);
        s.caudales["E204-S204"] = parte * 3600;
        const exceso = volumen(s, "S-204") - 150;
        if (exceso > 0) {
          const vuelta = quitarFraccion(s.recipientes["S-204"].m, exceso / volumen(s, "S-204"));
          anadir(s, "R-204", vuelta, s.recipientes["S-204"].T);
          s.caudales["S204-R204"] = kgTotal(vuelta) * 3600;
        }
      }
    }
    // Reflujo: cronómetro y registros (desde que hierve con XV-204RF tras la adición)
    if (s.valvulas["XV-204RF"].pos > 50 && s.registros.finAdicion !== null) {
      if (s.registros.inicioReflujo === null) s.registros.inicioReflujo = s.t;
      s.registros.tiempoReflujo += 1;
    }
    // Lo que no condensa sale por el venteo o la bomba de vacío; si no puede salir, se queda como calor
    const pg = pa - P2.pAtm;
    const sale = g.ventAbierto || (g.pic.on && g.pic.pModo === "presion" && pg > g.pic.sp + 0.02) || g.vacioActivo;
    const ventKg = sale ? P2.ventMax * P2.mmTol : 0;
    const fuera = Math.min(mu, ventKg);
    m.tol = Math.max(0, m.tol - fuera);
    s.registros.emisionVapor += fuera;
    s.registros.vaporVenteo = fuera * 3600;
    if (fuera > 0) s.caudales["E204-E204V"] = fuera / P2.mmTol;
    mu -= fuera;
    mv = mu;
    qNet = mv * P2.hVap;
  }
  R.T += qNet / C;
  finEbullicion(s, hirviendoAntes);
}

function finEbullicion(s: State, antes: boolean) {
  if (s.r.hirviendo !== antes) {
    pausar(s, "ebullicion", s.r.hirviendo ? "La masa empieza a hervir" : "La masa deja de hervir");
    evento(s, s.r.hirviendo ? "La masa empieza a hervir" : "La masa deja de hervir");
  }
  // TI-204V: con ebullición, la temperatura del vapor de tolueno a la presión de cabeza; sin ella, el cuello se queda
  // más frío que la masa (VE)
  const T = s.recipientes["R-204"].T;
  const obj = s.r.hirviendo ? tEbullicion(s.recipientes["R-204"].pGas) : P2.tAmb + 0.3 * (T - P2.tAmb);
  s.r.tv += (obj - s.r.tv) / (s.r.hirviendo ? 20 : 300);
}

/* ───────────────────────────── Gas de cabeza (v1 y 3.5) ───────────────────────────── */

/** N₂, venteo, vacío, fugas, rompevacío, CO₂ y disco de ruptura. Actualiza la presión del R-204. */
export function gas(s: State) {
  const R = s.recipientes["R-204"];
  const T = K(R.T);
  const vg = volGasR(s);
  const pa = pAbsR(s);
  const pg = pa - P2.pAtm;
  const i = s.inputs;
  const pic = i.lazos["PIC-204"];
  const hayLiquido = kgTotal(R.m) > 5;
  const n2Red = !activa(s, "nitrogeno") && !s.trips.includes("I-03");
  // Nitrógeno: manual (XV-204N) y del PIC-204 (PV-204N)
  let n2 = 0;
  if (n2Red && pg < P2.pN2Red - 0.5) n2 += P2.flujoN2 * ap(s, "XV-204N");
  const pv = s.valvulasLazo;
  if (n2Red && pv["PV-204N"] > 0) n2 += (pic.pModo === "vacio" ? P2.sangradoN2 : P2.flujoN2Pic) * (pv["PV-204N"] / 100);
  s.r.nN2 += n2;
  if (n2 > 0) s.caudales["N2-R204"] = n2;
  // Venteo: manual (XV-204V), PIC-204 (PV-204V) o válvula de seguridad
  const nInertes = s.r.nN2 + s.r.nO2 + s.r.nCO2;
  let vent = 0;
  if (s.valvulas["XV-204V"].pos > 5 || s.r.psvAbierta) vent = P2.ventMax * Math.max(ap(s, "XV-204V"), s.r.psvAbierta ? 1 : 0);
  if (pv["PV-204V"] > 0) vent = Math.max(vent, Math.min(P2.ventMax, Math.max(0, pg - pic.sp) * 20) * (pv["PV-204V"] > 0 ? 1 : 0));
  if (vent > 0 && pg > 0) {
    const nGas = (pa * 1e5 * vg) / (P2.R * T);
    const frac = Math.min(0.5, vent / Math.max(nGas, 1));
    const fuera = nInertes * frac;
    s.r.nN2 *= 1 - frac;
    s.r.nO2 *= 1 - frac;
    s.r.nCO2 *= 1 - frac;
    // El venteo sale por el condensador: con agua, el vapor que acompaña a los inertes es el de unos 25 °C (VE)
    const condOk = s.valvulas["XV-CC"].pos > 5 && !activa(s, "condensador") && !s.r.sinCorriente;
    const pv = condOk ? Math.min(pVaporMasa(s), pSatTol(25)) : pVaporMasa(s);
    const nVap = (pv * 1e5 * vg) / (P2.R * T);
    const kgVap = nVap * frac * P2.mmTol;
    if (hayLiquido && kgVap > 0) {
      R.m.tol = Math.max(0, R.m.tol - kgVap);
      s.registros.emisionVapor += kgVap;
    }
    s.caudales["R204-VENT"] = fuera + nVap * frac;
  }
  // Vacío: P-206 con PV-204P (PIC-204 en modo vacío)
  if (s.motores["P-206"].funciona && pv["PV-204P"] > 0 && pa > 0.02) {
    const pUlt = activa(s, "vacio") ? 0.45 : activa(s, "vacioBomba") ? 0.6 : P2.pUltimoVacio;
    const efic = Math.max(0, (pa - pUlt) / pa);
    const frac = Math.min(0.5, (P2.bombaVacio * (pv["PV-204P"] / 100) * efic) / vg);
    const fracInertes = ((nInertes * P2.R * T) / vg / 1e5) / pa;
    s.r.nN2 *= 1 - frac;
    s.r.nO2 *= 1 - frac;
    s.r.nCO2 *= 1 - frac;
    if (hayLiquido) {
      const kgVap = frac * (1 - fracInertes) * ((pa * 1e5 * vg) / (P2.R * T)) * P2.mmTol;
      R.m.tol = Math.max(0, R.m.tol - kgVap);
      s.registros.emisionVapor += kgVap;
    }
    s.caudales["E204V-VACIO"] = P2.bombaVacio * 3600 * (pv["PV-204P"] / 100);
  }
  // Fuga de aire con vacío (avería vacio) y rompevacío sin N₂
  const pa2 = pAbsR(s);
  if (activa(s, "vacio") && pa2 < P2.pAtm) {
    const aire = P2.fugaAire * ((P2.pAtm - pa2) / P2.pAtm);
    s.r.nN2 += aire * 0.79;
    s.r.nO2 += aire * 0.21;
  }
  const vacioActivo = s.motores["P-206"].funciona && pv["PV-204P"] > 0;
  if (hayLiquido && pa2 < P2.pAtm - 0.05 && !vacioActivo && n2 <= 0) {
    s.r.nN2 += 0.79;
    s.r.nO2 += 0.21;
    if (R.T > 60) s.registros.aireConMasaCaliente = true;
  }
  // Disco de ruptura y válvula de seguridad (v1)
  R.pGas = pAbsR(s);
  const pg3 = R.pGas - P2.pAtm;
  if (activa(s, "disco")) s.r.pDisco = Math.min(pg3, s.r.pDisco + 0.2 / 3600 + Math.max(0, pg3 - s.r.pDisco) * 0.0005);
  if (!s.r.discoRoto && pg3 >= P2.discoRotura) s.r.discoRoto = true;
  if (s.r.discoRoto) s.r.pDisco = pg3;
  s.r.psvAbierta = s.r.discoRoto && pg3 >= P2.psvTarado * 0.95;
  // Espuma por el CO₂ (3.3)
  s.r.espuma = s.interno.co2Ahora > P2.espumaCO2;
}
