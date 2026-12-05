// Reactor R-204 v2: aislamiento y secado (docs/plan/reactor-v2.md, apartado 14; decisión 13).
// Filtro-secador agitado FN-210 (filtrar con N₂, lavar la torta, soplar, secar a vacío con la camisa y las palas,
// enfriar y descargar por la válvula lateral), centrífuga C-215 por cargas (cargar, escurrir, lavar, rasquetear: la
// torta húmeda cae al FN-210) y envasado con báscula. Todo ocurre solo cada segundo: el operador solo abre válvulas,
// arranca motores y pone consignas. Proceso, producto y equipos son ficticios; las cifras «VE» están en nucleo.ts (P2).
//
// Modelo de la torta (VE, `filtros-a-fondo` y `secado-a-fondo`):
// - El contenido de cada equipo está en `recipientes[id].m`. El cristal (ax22s + semilla) es la torta; el líquido se
//   reparte entre el retenido en los poros (`fn.retenido`, `cf.retenido`) y el libre (sobre la torta o en la cesta).
// - Filtración: Darcy simplificada de 3.9 con la diferencia de presión: Q = Q₀ · ΔP / (1 + m_torta / m½).
// - Lavado: cada kg de filtrado que sale con lavado encima desplaza `lavadoEf` kg del líquido retenido (modelo de
//   mezcla; con grietas, `lavadoEfGrietas`).
// - Soplado: con la torta descubierta y N₂ empujando, el retenido baja hacia `retSoplado` kg/kg.
// - Secado: calor de la camisa Q = U·A·(Tj − T). Si el producto está a la temperatura de ebullición del tolueno a la
//   presión del equipo, ese calor evapora (periodo de velocidad constante); por debajo de la humedad crítica la
//   velocidad cae en proporción a la humedad y el resto del calor sube la temperatura del producto (periodo
//   decreciente), hasta acercarse a la de la camisa.

import {
  P2, activa, anadir, ap, capCalor, contar, evento, kgTotal, litros, masaVacia, pausar, quitarFraccion, sumar,
  tEbullicion, fmt, volumen,
} from "./nucleo";
import { RECIPIENTES } from "./planta";
import { COMPONENTES, type Masa, type State } from "./tipos";

/* ───────────────────────────── Ayudas de masa ───────────────────────────── */

const VOLATILES = ["tol", "agua"] as const;

export const solidoDe = (m: Masa) => m.ax22s + m.semilla;

/** Líquido de una mezcla (todo menos el cristal). */
export function liquidoDe(m: Masa): Masa {
  const l = { ...m };
  l.ax22s = 0;
  l.semilla = 0;
  return l;
}

/** Líquido libre = líquido total − retenido (por componente, sin negativos). */
export function libreDe(m: Masa, ret: Masa): Masa {
  const l = masaVacia();
  for (const c of COMPONENTES) if (c !== "ax22s" && c !== "semilla") l[c] = Math.max(0, m[c] - ret[c]);
  return l;
}

const volatilKg = (m: Masa) => m.tol + m.agua;

/** Quita `kg` de una mezcla con su composición y lo devuelve. */
function sacarKg(m: Masa, kg: number): Masa {
  const tot = kgTotal(m);
  if (tot <= 1e-9 || kg <= 0) return masaVacia();
  return quitarFraccion(m, kg / tot);
}

/** Resta `b` de `a` (por componente, sin negativos). */
function restar(a: Masa, b: Masa) {
  for (const c of COMPONENTES) a[c] = Math.max(0, a[c] - b[c]);
}

/**
 * Llena los poros de la torta con líquido libre hasta saturarla y sale `kgOut` de filtrado: si hay líquido libre,
 * sale del libre desplazando `ef` kg de retenido por kg (el retenido se repone del libre); si no, sale del retenido
 * (escurrido). Devuelve la masa que sale. `m` es el contenido total del equipo y `ret` su retenido.
 */
function filtrar(m: Masa, ret: Masa, kgOut: number, ef: number): Masa {
  const out = masaVacia();
  if (kgOut <= 0) return out;
  const libre = libreDe(m, ret);
  const kLibre = kgTotal(libre);
  if (kLibre > 1e-6) {
    const k = Math.min(kgOut, kLibre);
    const desplazado = Math.min(kgTotal(ret), k * ef);
    // El filtrado lleva `desplazado` kg con la composición del retenido y el resto con la del libre
    const deRet = sacarKg({ ...ret }, desplazado);
    const deLibre = sacarKg({ ...libre }, k - desplazado);
    sumar(out, deRet);
    sumar(out, deLibre);
    // El retenido pierde lo desplazado y gana lo mismo del libre
    restar(ret, deRet);
    sumar(ret, sacarKg({ ...libre }, desplazado));
  } else {
    sumar(out, sacarKg(ret, Math.min(kgOut, kgTotal(ret))));
  }
  restar(m, out);
  return out;
}

/** Satura los poros con líquido libre hasta `cap` kg (la torta bajo el líquido está siempre llena). */
function saturar(m: Masa, ret: Masa, cap: number) {
  const falta = cap - kgTotal(ret);
  if (falta <= 0) {
    // Si la torta ha menguado (rasqueteo, descarga), el retenido sobrante pasa a libre
    if (falta < -1e-6) restar(ret, sacarKg({ ...ret }, -falta));
    return;
  }
  const libre = libreDe(m, ret);
  const k = Math.min(falta, kgTotal(libre));
  if (k > 1e-9) sumar(ret, sacarKg(libre, k));
}

/** Pérdida por secado (LOD, % en base húmeda) de la torta: volátiles retenidos / (cristal + retenido). */
export function lodTorta(m: Masa, ret: Masa) {
  const tot = solidoDe(m) + kgTotal(ret);
  return tot > 0.01 ? (volatilKg(ret) / tot) * 100 : 0;
}

export const lodFN = (s: State) => lodTorta(s.recipientes["FN-210"].m, s.fn.retenido);

/** L de líquido libre en el FN-210 (sobre la torta). */
export const libreFN = (s: State) => litros(libreDe(s.recipientes["FN-210"].m, s.fn.retenido));

/** Temperatura de ebullición del tolueno a la presión del FN-210 (°C). */
export const tEbFN = (s: State) => tEbullicion(s.fn.p);

/** Lectura de TI-210 (sonda A): con la avería sondaTorta queda al aire y marca casi la camisa (VE). */
export function tiFN(s: State) {
  const T = s.recipientes["FN-210"].T;
  return activa(s, "sondaTorta") ? s.fn.tj + 0.25 * (T - s.fn.tj) : T;
}

/** Intensidad de M-210 en % de la nominal. */
export function intensidadM210(s: State) {
  if (!s.motores["M-210"].funciona) return 0;
  // Palas atascadas en la torta (avería agitadorSecador): el motor tira hasta que salta el térmico (I-14)
  if (activa(s, "agitadorSecador") && s.fn.altura < 60) return 150;
  const m = s.recipientes["FN-210"].m;
  const dentro = s.fn.altura < 50 && solidoDe(m) > 20;
  return dentro ? 55 + Math.min(40, lodFN(s) * 2) : 35;
}

/** Peso que marca la báscula de envasado (neto). Con la avería «bascula», un 4 % de menos (VE). */
export function pesoBascula(s: State) {
  const e = s.envasado.enBascula;
  if (!e) return 0;
  return e.kg * (activa(s, "bascula") ? 1 - P2.errorBascula : 1);
}

/* ───────────────────────────── Lavado desde HT-214 por gravedad ───────────────────────────── */

const Z_HT214 = 7; // m de la salida de HT-214 sobre la bola del FN-210 y el tubo de la cesta (VE)

function caudalHT214(s: State, xv: "XV-214F" | "XV-214C", pDestino: number) {
  const a = ap(s, xv) * ap(s, "HV-214");
  if (a <= 0) return 0;
  const rec = s.recipientes["HT-214"];
  const vL = litros(rec.m);
  if (vL < 0.05) return 0;
  const rho = (kgTotal(rec.m) / vL) * 1000;
  const dh = Z_HT214 + ((rec.pGas - pDestino) * 1e5) / (rho * P2.g);
  if (dh <= 0) return 0;
  return Math.min(vL, (RECIPIENTES["HT-214"].cv ?? 0.8) * a * Math.sqrt(dh));
}

function registrarLavado(s: State, equipo: "FN-210" | "C-215", kg: number) {
  const r = s.registros;
  const ult = r.lavadosTorta[r.lavadosTorta.length - 1];
  const sigue = contar(s, `lavado-${equipo}`, kg > 0) > 1 && ult && ult.equipo === equipo;
  if (kg <= 0) return;
  if (sigue) ult.kg += kg;
  else r.lavadosTorta.push({ t: s.t, kg, T: s.recipientes["HT-214"].T, equipo, grietas: equipo === "FN-210" && s.fn.grietas });
}

function lavadoDesdeHT214(s: State) {
  for (const [xv, destino, linea] of [["XV-214F", "FN-210", "HT214-FN210"], ["XV-214C", "C-215", "HT214-C215"]] as const) {
    const pDest = destino === "FN-210" ? s.fn.p : P2.pAtm;
    const q = caudalHT214(s, xv, pDest);
    let kg = 0;
    if (q > 0) {
      const v = volumen(s, "HT-214");
      const m = quitarFraccion(s.recipientes["HT-214"].m, q / v);
      kg = kgTotal(m);
      anadir(s, destino, m, s.recipientes["HT-214"].T);
      s.totales["WQ-214"] += kg;
      s.caudales[linea] = q * 60;
      s.caudales["N2-HT214"] = ((q / 1000) * s.recipientes["HT-214"].pGas * 1e5) / (P2.R * 293);
    }
    registrarLavado(s, destino, kg);
  }
  // Relleno de HT-214 desde T-210 con P-210 (XV-210B); la camisa de glicol lo vuelve a enfriar a 6 °C (VE: 20 min)
  if (s.motores["P-210"].funciona && ap(s, "HV-210") > 0.05 && ap(s, "XV-210B") > 0.05 && ap(s, "XV-210A") <= 0.05) {
    const libre = RECIPIENTES["HT-214"].capacidadL - volumen(s, "HT-214");
    const L = Math.max(0, Math.min(P2.qP210, volumen(s, "T-210"), libre));
    if (L > 0) {
      const m = quitarFraccion(s.recipientes["T-210"].m, L / volumen(s, "T-210"));
      anadir(s, "HT-214", m, s.recipientes["T-210"].T);
      s.caudales["T210-HT214"] = L * 60;
    }
  }
  const ht = s.recipientes["HT-214"];
  ht.T += (6 - ht.T) / 1200;
}

/* ───────────────────────────── Filtro-secador FN-210 ───────────────────────────── */

function gasFN(s: State) {
  const F = s.fn;
  const p0 = F.p;
  const sinN2 = activa(s, "nitrogeno");
  const n2 = ap(s, "XV-210N");
  const vent = ap(s, "XV-210V");
  const vac = s.motores["P-211"].funciona ? ap(s, "XV-210P") : 0;
  const pN2 = P2.pAtm + (sinN2 ? 0.1 : P2.fnPN2);
  const pVac = activa(s, "vacioSecado") ? P2.fnPVacioFuga : P2.fnPVacio;
  let dp = 0;
  if (n2 > 0 && F.p < pN2) dp += (n2 * (pN2 - F.p)) / P2.fnTauGas;
  if (vent > 0) dp += (vent * (P2.pAtm - F.p)) / P2.fnTauGas;
  if (vac > 0) dp += (vac * (pVac - F.p)) / P2.fnTauVacio;
  F.p = Math.max(0.005, F.p + dp);
  // El N₂ que entra diluye el oxígeno (la presión sube con gas sin O₂); vaciar y ventear no cambian la fracción
  if (n2 > 0 && F.p > p0) {
    F.o2 = (F.o2 * p0) / F.p;
    s.caudales["N2-FN210"] = ((F.p - p0) * 1e5 * 2.5) / (P2.R * 293); // mol/s con 2,5 m³ de cabeza (VE)
  }
  if (vent > 0 && F.p < p0) s.caudales["FN210-VENT"] = ((p0 - F.p) * 1e5 * 2.5) / (P2.R * 293);
  // Con la junta de la tapa fugando y el equipo a vacío entra aire (VE)
  if (activa(s, "vacioSecado") && F.p < P2.pAtm - 0.05) F.o2 = Math.min(21, F.o2 + P2.fnFugaO2);
  // Ciclos de inertización: bajar de 200 mbar abs y volver a ≥ 950 mbar con N₂
  const c = s.interno.cont;
  const pm = F.p * 1000;
  if (pm <= 200) c.fnPmin = Math.min(c.fnPmin ?? 9999, pm);
  if ((c.fnPmin ?? 9999) <= 200 && pm >= 950 && n2 > 0) {
    s.registros.ciclosFN.push({ pMin: Math.round(c.fnPmin), pMax: Math.round(pm) });
    c.fnPmin = 9999;
  }
}

/** Filtración, lavado y soplado en el FN-210. */
function filtracionFN(s: State) {
  const F = s.fn;
  const R = s.recipientes["FN-210"];
  const m = R.m;
  const r = s.registros;
  const solido = solidoDe(m);
  saturar(m, F.retenido, P2.retSat * solido);
  const libreL = libreFN(s);
  const sale = ap(s, "XV-210S");
  const dP = Math.max(0, F.p - P2.pAtm + (libreL > 1 ? P2.fnHidro : 0));
  let soplando = false;
  if (sale > 0 && dP > 0.005 && kgTotal(m) > solido + 0.01) {
    const mT = solido * (1 + s.r.cristal.finos);
    let out = masaVacia();
    if (libreL > 0.01) {
      const qL = Math.min(libreL, (P2.qFN210 * dP * sale) / (1 + mT / P2.mFN210));
      const libre = libreDe(m, F.retenido);
      const kg = qL * (kgTotal(libre) / Math.max(1e-9, litros(libre)));
      const ef = F.grietas ? P2.lavadoEfGrietas : P2.lavadoEf;
      out = filtrar(m, F.retenido, kg, ef);
      if (r.iniFiltracion === null && solido > 5) r.iniFiltracion = s.t;
    } else {
      // Torta descubierta: el N₂ empuja el líquido de los poros (escurrido y soplado)
      const obj = P2.retSoplado * solido;
      const k = Math.max(0, (kgTotal(F.retenido) - obj) * Math.min(1, (dP * sale) / P2.tauSoplado));
      out = filtrar(m, F.retenido, k, 0);
      soplando = dP >= 0.3 && solido > 5;
      // Soplar la torta descubierta antes de terminar los lavados la agrieta (`filtros-a-fondo`)
      const lavFN = r.lavadosTorta.filter((l) => l.equipo === "FN-210").length;
      if (contar(s, "fnDescubierta", soplando && r.destinoUsado === "FN-210" && lavFN < 2) >= P2.grietasSeg && !F.grietas) {
        F.grietas = true;
        evento(s, "La torta del FN-210 se ha agrietado: se sopló descubierta antes de terminar los lavados");
      }
    }
    const kgOut = kgTotal(out);
    if (kgOut > 0) {
      anadir(s, "T-208", out, R.T);
      s.caudales["FN210-T208"] = litros(out) * 60;
    }
  } else contar(s, "fnDescubierta", false);
  s.interno.cont.soplando = soplando ? 1 : 0;
  if (soplando && r.lavadosTorta.length > 0) {
    if (r.iniSoplado === null) r.iniSoplado = s.t;
    r.finSoplado = s.t;
  }
  // Fin de la filtración: el líquido llega a la torta (≤ 10 L encima) por primera vez
  if (r.iniFiltracion !== null && r.finFiltracion === null && libreFN(s) <= 10) r.finFiltracion = s.t;
}

/** Camisa, calor, evaporación y temperatura del producto en el FN-210. */
function secadoFN(s: State) {
  const F = s.fn;
  const R = s.recipientes["FN-210"];
  const m = R.m;
  F.tj += (F.spCamisa - F.tj) / P2.fnTauCamisa;
  const tot = kgTotal(m);
  if (tot < 0.5) {
    R.T += (F.tj - R.T) / 600;
    F.T = R.T;
    return;
  }
  const solido = solidoDe(m);
  const agitando = s.motores["M-210"].funciona && F.altura < 50 && solido > 20;
  const U = agitando ? P2.fnUAgitada : P2.fnUQuieta;
  const A = P2.fnAreaCamisa * Math.min(1, tot / 500);
  const Q = U * A * (F.tj - R.T); // W
  const C = capCalor(m) + P2.fnCAcero;
  const Tb = tEbFN(s);
  const libre = libreDe(m, F.retenido);
  const vol = volatilKg(F.retenido) + volatilKg(libre);
  let evap = 0;
  let Qresto = Q;
  if (vol > 1e-6 && R.T >= Tb - 0.01) {
    // Humedad en base seca de la torta; el líquido libre se evapora como superficie libre (f = 1)
    const seco = solido + kgTotal(F.retenido) - volatilKg(F.retenido);
    const X = seco > 0 ? volatilKg(F.retenido) / seco : 1;
    let f = volatilKg(libre) > 0.5 ? 1 : Math.max(0, Math.min(1, (X - P2.xEquilibrio) / (P2.xCritica - P2.xEquilibrio)));
    if (s.registros.agitoPastosa && f < 1) f *= P2.aglomeradosF;
    // Velocidad máxima (periodo constante): todo el calor a la temperatura de ebullición se va en evaporar. En el
    // periodo decreciente solo evapora la fracción f y el producto se calienta hacia Tj − f·(Tj − Tb).
    const maxEvap = Math.max(0, U * A * (F.tj - Tb)) / P2.hVap;
    // Con líquido libre y el producto por encima de su ebullición (al hacer vacío de golpe) hierve en unos 30 s
    const flash = f >= 1 ? Math.max(0, ((R.T - Tb) * C) / P2.hVap / 30) : 0;
    evap = Math.min(vol, f * maxEvap + flash);
    Qresto = Q - evap * P2.hVap;
  }
  R.T += Qresto / C;
  if (evap > 0) {
    // Sale primero del líquido libre y después de los poros, tolueno y agua en su proporción
    const out = masaVacia();
    const deLibre = Math.min(evap, volatilKg(libre));
    for (const [pool, k] of [[libre, deLibre], [F.retenido, evap - deLibre]] as const) {
      const v = volatilKg(pool);
      if (v <= 0 || k <= 0) continue;
      for (const c of VOLATILES) out[c] += (pool[c] / v) * k;
    }
    for (const c of VOLATILES) {
      const deRet = Math.min(F.retenido[c], Math.max(0, out[c] - libre[c]));
      F.retenido[c] -= deRet;
      m[c] = Math.max(0, m[c] - out[c]);
    }
    // Con vacío va al condensador E-210 y a D-210; sin vacío (secar a presión) sale por el venteo (sin condensar)
    if (s.motores["P-211"].funciona && ap(s, "XV-210P") > 0.05) {
      anadir(s, "D-210", out, -5);
      s.caudales["FN210-E210"] = evap * 3600;
      s.caudales["E210-D210"] = evap * 3600;
    } else {
      s.registros.emisionVapor += kgTotal(out);
    }
  }
  F.T = R.T;
}

/** Palas, agitación y descarga lateral del producto seco al envase. */
function palasYDescarga(s: State) {
  const F = s.fn;
  const R = s.recipientes["FN-210"];
  const m = R.m;
  const r = s.registros;
  const d = F.alturaSp - F.altura;
  F.altura += Math.sign(d) * Math.min(Math.abs(d), P2.palasVel);
  const solido = solidoDe(m);
  const agitando = s.motores["M-210"].funciona && F.altura < 50 && solido > 20;
  if (agitando && libreFN(s) < 5 && lodFN(s) > P2.pastosa && r.iniSecadoFN !== null && !r.agitoPastosa) {
    r.agitoPastosa = true;
    evento(s, `Se agitó la torta pastosa (LOD ${fmt(lodFN(s), 1)} %): se forman bolas que secan mal por dentro`);
  }
  const a = ap(s, "XV-210D");
  if (a > 0.05 && r.tDescargaFN === null) {
    r.tDescargaFN = R.T;
    r.pDescargaFN = F.p - P2.pAtm;
    evento(s, `XV-210D abierta con el producto a ${fmt(R.T, 1)} °C`);
  }
  const disponible = solido - F.talon;
  if (a > 0.05 && s.motores["M-210"].funciona && F.altura <= 50 && disponible > 0.01) {
    // Las palas bajando empujan el producto hacia la boca; cuanto más abajo, más sale (VE)
    const kg = Math.min(disponible + kgTotal(F.retenido) * (disponible / Math.max(solido, 1e-9)), P2.descargaFN * a * (1 - F.altura / 100));
    const pool = { ...m };
    restar(pool, libreDe(m, F.retenido)); // solo la torta (cristal y retenido); el líquido libre no sale por aquí
    const frac = kg / Math.max(1e-9, kgTotal(pool));
    const sale = masaVacia();
    for (const c of COMPONENTES) sale[c] = pool[c] * frac;
    restar(m, sale);
    for (const c of COMPONENTES) F.retenido[c] = Math.max(0, F.retenido[c] - F.retenido[c] * frac);
    const k = kgTotal(sale);
    F.vaciadoKg += k;
    sumar(s.envasado.m, sale);
    const e = s.envasado.enBascula;
    if (e) {
      const max = e.envase === "bidon" ? P2.bidonMax : P2.bigbagMax;
      const cabe = Math.max(0, max - e.kg);
      e.kg += Math.min(k, cabe);
      r.derramado += Math.max(0, k - cabe);
    } else r.derramado += k;
    s.caudales["FN210-ENV"] = k * 3600;
    if (r.iniEnvasado === null) r.iniEnvasado = s.t;
  }
}

function registrosFN(s: State) {
  const F = s.fn;
  const R = s.recipientes["FN-210"];
  const r = s.registros;
  const hayDisolvente = volatilKg(R.m) > 1;
  if (hayDisolvente && r.o2FN === null) r.o2FN = F.o2;
  r.pmaxFN = Math.max(r.pmaxFN, F.p - P2.pAtm);
  // Aire con disolvente: oxígeno por encima del 2 % con el equipo ya a presión atmosférica (romper con aire). Mientras
  // se rompe el vacío con N₂ la fracción de O₂ va bajando; se mira al llegar a 0,95 bar a.
  if (hayDisolvente && F.o2 > 2 && F.p > 0.95 && !r.aireEnFN) {
    r.aireEnFN = true;
    evento(s, `Oxígeno del ${fmt(F.o2, 1)} % en el FN-210 con disolvente dentro`);
  }
  const caliente = F.tj > 40 || F.spCamisa > 40;
  if (r.iniSecadoFN === null && F.p <= 0.1 && caliente && solidoDe(R.m) > 50) r.iniSecadoFN = s.t;
  if (r.iniSecadoFN !== null && r.iniEnfriado === null) {
    r.pminSecado = Math.min(r.pminSecado ?? 9999, F.p * 1000);
  }
  if (solidoDe(R.m) > 10) r.tmaxProducto = Math.max(r.tmaxProducto, R.T);
  const lod = s.muestrasSecado.some((x) => x.que === "lod");
  if (r.iniEnfriado === null && lod && F.spCamisa <= 30) r.iniEnfriado = s.t;
  // Resultados del laboratorio
  for (const x of s.muestrasSecado) {
    if (x.que === "lod" && x.ready === s.t) {
      pausar(s, "laboratorio", `Resultado: pérdida por secado (LOD) ${fmt(x.lod, 2)} %`);
      evento(s, `Resultado del laboratorio: LOD ${fmt(x.lod, 2)} %`);
    }
  }
  // Permisivo P-6 del FN-210: palas arriba, descarga y vacío cerrados, inerte y sin presión
  const rc = s.receptores["FN-210"];
  rc.listo = F.altura >= 90 && s.valvulas["XV-210D"].pos <= 5 && s.valvulas["XV-210P"].pos <= 5 && F.o2 < 2 && F.p <= P2.pAtm + 0.2;
  rc.mTorta = solidoDe(R.m);
  rc.liquido = libreFN(s);
}

/* ───────────────────────────── Centrífuga C-215 ───────────────────────────── */

function centrifuga(s: State) {
  const C = s.cf;
  const R = s.recipientes["C-215"];
  const m = R.m;
  const r = s.registros;
  const obj = s.motores["M-215"].funciona ? C.sp : 0;
  const d = obj - C.rpm;
  C.rpm += Math.sign(d) * Math.min(Math.abs(d), P2.aceleraC215);
  const solido = solidoDe(m);
  saturar(m, C.retenido, P2.retSat * solido);
  const libre = libreDe(m, C.retenido);
  const libreL = litros(libre);
  const g = Math.min(1, (C.rpm / 1000) ** 2);
  // Tela rota: parte del cristal que entra pasa con el filtrado (VE)
  if (activa(s, "telaRota") && s.caudales["P207-C215"] > 0 && solido > 0.1) {
    const k = Math.min(m.ax22s, P2.finosTela * (s.caudales["P207-C215"] / 60) * (s.recipientes["R-204"].m.ax22s / Math.max(1, volumen(s, "R-204"))));
    if (k > 0) {
      m.ax22s -= k;
      const x = masaVacia();
      x.ax22s = k;
      anadir(s, "T-208", x, R.T);
      r.finosT208 += k;
      s.interno.cont.finosHasta = s.t + 10;
    }
  }
  let out = masaVacia();
  if (C.rpm > 100 && libreL > 0.01) {
    const q = Math.min(libreL, (P2.qC215Max * g) / (1 + (solido * (1 + s.r.cristal.finos)) / P2.mC215Mitad));
    const kg = q * (kgTotal(libre) / Math.max(1e-9, libreL));
    out = filtrar(m, C.retenido, kg, P2.lavadoEf);
  } else if (C.rpm > 300 && solido > 1) {
    const eq = (P2.retC215 + (P2.retSat - P2.retC215) * (1 - g)) * solido;
    const k = Math.max(0, (kgTotal(C.retenido) - eq) * (g / P2.tauC215));
    out = filtrar(m, C.retenido, k, 0);
  }
  if (kgTotal(out) > 0) {
    anadir(s, "T-208", out, R.T);
    s.caudales["C215-T208"] = litros(out) * 60;
  }
  // Rasqueta: corta la torta en 2 min y la deja caer por la tolva (XV-215D) al FN-210; queda el talón
  if (C.rasqueteoHasta !== null) {
    const quedan = C.rasqueteoHasta - s.t + 1;
    const solidoAhora = solidoDe(m);
    if (ap(s, "XV-215D") > 0.5 && quedan > 0 && solidoAhora > P2.talonC215) {
      const fr = Math.min(1, (solidoAhora - P2.talonC215) / solidoAhora / quedan);
      const pool = { ...m };
      const sale = quitarFraccion(pool, fr); // cristal, retenido y lo poco libre que quede, en proporción
      restar(m, sale);
      sacarKg(C.retenido, kgTotal(C.retenido) * fr); // el líquido de los poros sale con la torta
      anadir(s, "FN-210", sale, R.T);
      sumar(s.fn.retenido, liquidoDe(sale));
      C.rasqueteoKg += kgTotal(sale);
      s.caudales["C215-FN210"] = kgTotal(sale) * 3600;
    }
    if (s.t >= C.rasqueteoHasta) {
      r.cargasC215.push({ t: s.t, kg: C.rasqueteoKg, maxLiquido: C.cargaMaxLiquido });
      evento(s, `C-215: carga ${r.cargasC215.length} rasqueteada al FN-210 (${fmt(C.rasqueteoKg, 0)} kg de torta húmeda)`);
      C.rasqueteoHasta = null;
      C.rasqueteoKg = 0;
      C.cargaMaxLiquido = 0;
    }
  }
  const liq = litros(libreDe(m, C.retenido));
  C.cargaMaxLiquido = Math.max(C.cargaMaxLiquido, liq);
  r.maxLiquidoCesta = Math.max(r.maxLiquidoCesta, liq);
  const rc = s.receptores["C-215"];
  rc.listo = s.motores["M-215"].funciona && C.rpm >= 700 && C.rasqueteoHasta === null;
  rc.mTorta = solidoDe(m);
  rc.liquido = liq;
}

/* ───────────────────────────── Paso de cada segundo ───────────────────────────── */

/** Todo lo de aislamiento, secado y envasado en un segundo (se llama después de la descarga del R-204). */
export function aislamiento(s: State) {
  lavadoDesdeHT214(s);
  centrifuga(s);
  gasFN(s);
  filtracionFN(s);
  secadoFN(s);
  palasYDescarga(s);
  registrosFN(s);
}

/** El ciclo de la rasqueta (comando `rasquetear`). Devuelve el motivo si no se puede. */
export function empezarRasqueteo(s: State): string | null {
  const C = s.cf;
  if (C.rasqueteoHasta !== null) return "La rasqueta ya está en marcha";
  if (C.rpm > 100) return "La rasqueta no baja: la cesta gira a más de 100 rpm (permisivo P-10)";
  if (s.valvulas["XV-215D"].pos < 95) return "La rasqueta no baja: XV-215D cerrada, la torta no tendría salida (permisivo P-10)";
  if (solidoDe(s.recipientes["C-215"].m) <= P2.talonC215 + 0.5) return "No hay torta en la cesta que rasquetear";
  C.rasqueteoHasta = s.t + P2.rasqueteoSeg;
  C.rasqueteoKg = 0;
  evento(s, "C-215: ciclo de rasqueta (2 min)");
  return null;
}
