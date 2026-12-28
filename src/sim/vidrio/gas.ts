// Planta de vidrio (simulador v3): gases de cabeza (moles de N₂ y O₂ más el vapor del equilibrio con el líquido),
// nitrógeno, venteos, colector de vacío con P-531, boca de carga, esferas de vidrio y filtro-secador.
// Método de v2 (`src/sim/reactor/v2/fisica.ts`): P = (n_N₂ + n_O₂)·R·T/V_gas + p_vapor(Raoult).

import { fraccionAceticoVapor, hVap, capCalor, solidos } from "./materia";
import { P, pSatAcetico } from "./parametros";
import {
  activa, alarma, ap, nuevoEvento, o2R, pEsfera, pFN, pIncondR, pR, pVaporR, sinCorriente, volGasEsfera,
  volGasFN, volGasR,
} from "./nucleo";
import type { Gas, State, ValvulaId } from "./tipos";

const RT = (T: number) => P.R * (T + 273.15);

/** Presión absoluta del N₂ de red (bar a). */
export const pN2 = (s: State) => (activa(s, "fugaN2") ? P.pN2Averia : P.pN2Red) + P.pAtm;

/** Último vacío de P-531 (bar a). */
export const pUltimoBomba = (s: State) => (activa(s, "vacioBomba") ? P.pUltimoAveria : P.pUltimo);

/** Temperatura del agua de salida del condensador (°C), del último paso. */
export const tAguaCondSalida = (s: State) => s.interno.tCondSal ?? P.tAguaTorre;

/** Mete n moles de gas con fracción de O₂ y en un gas. */
function meter(g: Gas, n: number, yO2: number) {
  g.nO2 += n * yO2;
  g.nN2 += n * (1 - yO2);
}

/** Saca n moles de incondensables con la composición del gas. */
function sacar(g: Gas, n: number) {
  const tot = g.nN2 + g.nO2;
  if (tot <= 1e-12 || n <= 0) return;
  const f = Math.min(1, n / tot);
  g.nN2 *= 1 - f;
  g.nO2 *= 1 - f;
}

/** Moles para igualar una diferencia de presión dp (bar) en un volumen V (m³). */
const molesPara = (dp: number, V: number, T: number) => (Math.abs(dp) * V * 1e5) / RT(T);

/** Vapor que se llevan los gases que salen de la cabeza: pasa antes por el condensador. Devuelve kg evaporados. */
function arrastreVapor(s: State, nSale: number, dt: number) {
  const r = s.rec["R-501"];
  const pT = pR(s);
  const pv = pVaporR(s);
  if (nSale <= 0 || pv <= 0 || pT <= 0) return 0;
  const conAgua = ap(s, "HV-521") > 0.05 && (s.interno.aguaCond ?? 0) > 0.1;
  const pvSale = conAgua ? Math.min(pv, pSatAcetico(tAguaCondSalida(s) + 5)) : pv;
  const fAc = fraccionAceticoVapor(r.m, r.T);
  const mm = fAc * P.mmAcetico + (1 - fAc) * P.mmAgua;
  // Sin agua en el condensador sale el gas de la cabeza tal cual; con agua, el vapor se condensa y solo sale el que
  // acompaña a los incondensables a la presión de saturación de la salida del condensador
  const nInc = nSale * Math.max(0, pT - pv) / pT;
  const nVap = conAgua ? (nInc * pvSale) / Math.max(pT - pvSale, 0.01 * pT) : nSale * (pv / pT);
  const kgV = Math.min(r.m.acetico + r.m.agua, nVap * mm * dt);
  if (kgV <= 0) return 0;
  const antes = r.m.acetico + r.m.agua;
  const fi = antes > 0 ? r.m.acetico / antes : 1;
  const qi = Math.min(r.m.acetico, kgV * Math.max(fAc, fi * 0.5));
  r.m.acetico -= qi;
  r.m.agua = Math.max(0, r.m.agua - (kgV - qi));
  // El calor latente sale del líquido (evaporación en el vacío)
  const C = capCalor(r.m) + P.cParedR;
  if (C > 0) r.T -= (kgV * hVap(fAc)) / C;
  s.registros.salidaVenteo += kgV;
  return kgV;
}

/** Calcula la presión del colector de vacío con lo que está conectado. */
function colector(s: State) {
  const T = 25;
  const kp = s.bombaVacio && !sinCorriente(s) ? (P.bombaVacio * 1e5) / RT(T) : 0;
  const pUlt = pUltimoBomba(s);
  const conex: [ValvulaId, number][] = [
    ["HV-531", pR(s)], ["HV-511P", pEsfera(s, "HV-511")], ["HV-512P", pEsfera(s, "HV-512")], ["HV-551P", pFN(s)],
  ];
  let sc = 0;
  let scp = 0;
  for (const [v, p] of conex) {
    const c = P.kVacio * ap(s, v);
    sc += c;
    scp += c * p;
  }
  if (sc + kp <= 0) return;
  s.pColector = (scp + kp * pUlt) / (sc + kp);
}

/** Un paso de los gases. */
export function gases(s: State, dt: number) {
  const cau = s.caudales;
  const r = s.rec["R-501"];
  const T = r.T;
  colector(s);
  const pCol = s.pColector;

  /* ── Cabeza del reactor ── */
  const Vg = volGasR(s);
  // N₂ a la cabeza y barrido de la boca
  const aN2 = ap(s, "HV-501N") + 0.5 * ap(s, "HV-501B");
  if (aN2 > 0) {
    const dp = pN2(s) - pR(s);
    if (dp > 0) {
      const n = Math.min(P.kN2R * aN2 * Math.sqrt(dp) * dt, molesPara(dp, Vg, T) * 0.5);
      meter(s.gasR, n, 0);
      cau["N2-R501"] = (n / dt) * 0.0224 * 3600; // Nm³/h
    }
  }
  // Boca de carga abierta: la cabeza queda a presión atmosférica y el aire entra si no hay barrido
  if (s.boca) {
    const pnc = Math.max(0.01, P.pAtm - pVaporR(s));
    const nObj = (pnc * 1e5 * Vg) / RT(T);
    const y = s.gasR.nO2 / Math.max(1e-9, s.gasR.nN2 + s.gasR.nO2);
    const yObj = ap(s, "HV-501B") > 0.05 ? P.o2BocaBarrido : P.o2Aire;
    const yN = y + ((yObj - y) * dt) / P.tauBoca;
    s.gasR.nO2 = nObj * yN;
    s.gasR.nN2 = nObj * (1 - yN);
    if (ap(s, "HV-501B") <= 0.05) s.registros.bocaSinBarrido += dt;
  } else {
    // Venteo al lavador
    const aV = ap(s, "HV-532");
    if (aV > 0) {
      const p = pR(s);
      if (p > P.pAtm) {
        const n = Math.min(P.kVenteo * aV * (p - P.pAtm), molesPara(p - P.pAtm, Vg, T) * 0.5 / dt);
        const fNc = pIncondR(s) / p;
        sacar(s.gasR, n * fNc * dt);
        arrastreVapor(s, n, dt);
        cau["R501-VENTEO"] = n * 0.0224 * 3600; // Nm³/h (n en mol/s)
      } else if (p < P.pAtm - 0.001) {
        const n = Math.min(P.kVenteo * aV * (P.pAtm - p), molesPara(P.pAtm - p, Vg, T) * 0.5 / dt);
        meter(s.gasR, n * dt, P.o2Aire);
        if (n * dt > 0.5 && r.m.acetico > 50) {
          if (!s.interno.aireEntrando) {
            s.registros.aireConDisolvente++;
            nuevoEvento(s, "Entra aire por el venteo en un reactor con disolvente.", "aviso");
          }
          s.interno.aireEntrando = 1;
        }
      }
    }
    if (!(aV > 0 && pR(s) < P.pAtm - 0.01)) s.interno.aireEntrando = 0;
    // Vacío por el colector
    const aP = ap(s, "HV-531");
    if (aP > 0) {
      const p = pR(s);
      if (p > pCol) {
        const n = Math.min(P.kVacio * aP * (p - pCol), molesPara(p - pCol, Vg, T) * 0.5 / dt);
        const fNc = pIncondR(s) / p;
        sacar(s.gasR, n * fNc * dt);
        arrastreVapor(s, n, dt);
        cau["R501-VACIO"] = n * 0.0224 * 3600;
      }
    }
  }

  /* ── Esferas de vidrio ── */
  for (const id of ["HV-511", "HV-512"] as const) {
    const g = s.gasEsfera[id];
    const V = volGasEsfera(s, id);
    const Te = s.rec[id].T;
    const vN = id === "HV-511" ? "HV-511N" : "HV-512N";
    const vV = id === "HV-511" ? "HV-511V" : "HV-512V";
    const vP = id === "HV-511" ? "HV-511P" : "HV-512P";
    const aN = ap(s, vN);
    if (aN > 0) {
      const dp = pN2(s) - pEsfera(s, id);
      if (dp > 0) {
        const n = Math.min(P.kN2Esfera * aN * Math.sqrt(dp) * dt, molesPara(dp, V, Te) * 0.5);
        meter(g, n, 0);
        cau[id === "HV-511" ? "N2-HV511" : "N2-HV512"] = (n / dt) * 0.0224 * 3600;
      }
    }
    // Venteo a la cabeza del reactor (iguala presiones)
    const aV = ap(s, vV);
    if (aV > 0) {
      const dp = pEsfera(s, id) - pR(s);
      const n = Math.min(P.kVenteoEsfera * aV * Math.abs(dp) * dt, molesPara(dp, V, Te) * 0.5);
      if (dp > 0) {
        const y = g.nO2 / Math.max(1e-9, g.nN2 + g.nO2);
        sacar(g, n);
        meter(s.gasR, n, y);
      } else if (dp < 0) {
        const y = s.gasR.nO2 / Math.max(1e-9, s.gasR.nN2 + s.gasR.nO2);
        sacar(s.gasR, n);
        meter(g, n, y);
      }
    }
    const aP = ap(s, vP);
    if (aP > 0) {
      const p = pEsfera(s, id);
      if (p > pCol) {
        const n = Math.min(P.kVacio * aP * (p - pCol) * dt, molesPara(p - pCol, V, Te) * 0.5);
        sacar(g, n);
        cau[id === "HV-511" ? "HV511-VACIO" : "HV512-VACIO"] = (n / dt) * 0.0224 * 3600;
      }
    }
    // Válvula de seguridad de la esfera (límite de la SOP ficticia, VE)
    const pg = pEsfera(s, id) - P.pAtm;
    const psv = id === "HV-511" ? "PSV-511" : "PSV-512";
    if (pg > P.psvEsfera) {
      const n = molesPara(pg - (P.psvEsfera - 0.05), V, Te);
      sacar(g, n);
      if (!s.alarmas[psv].activa) {
        s.registros.psvEsfera.push({ t: s.t, id, p: pg });
        nuevoEvento(s, `La válvula de seguridad de ${id} se abre a ${pg.toFixed(2).replace(".", ",")} bar g.`, "alarma");
      }
      alarma(s, psv, true);
      s.interno[`psv${id}`] = s.t;
    } else if (s.t - (s.interno[`psv${id}`] ?? -1e9) > 30) alarma(s, psv, false);
    alarma(s, id === "HV-511" ? "PAH-511" : "PAH-512", pg > P.pahEsfera);
  }

  /* ── Filtro-secador ── */
  const gf = s.gasFN;
  const Vf = volGasFN(s);
  const Tf = s.rec["FN-551"].T;
  const aNf = ap(s, "HV-551N");
  if (aNf > 0) {
    const dp = pN2(s) - pFN(s);
    if (dp > 0) {
      const n = Math.min(P.kN2FN * aNf * Math.sqrt(dp) * dt, molesPara(dp, Vf, Tf) * 0.5);
      meter(gf, n, 0);
      cau["N2-FN551"] = (n / dt) * 0.0224 * 3600;
    }
  }
  const aVf = ap(s, "HV-551V");
  if (aVf > 0) {
    const p = pFN(s);
    const dp = p - P.pAtm;
    const n = Math.min(P.kVenteoEsfera * 2 * aVf * Math.abs(dp) * dt, molesPara(dp, Vf, Tf) * 0.5);
    if (dp > 0) sacar(gf, n);
    else meter(gf, n, P.o2Aire);
  }
  const aPf = ap(s, "HV-551P");
  if (aPf > 0) {
    const p = pFN(s);
    if (p > pCol) {
      const n = Math.min(P.kVacio * aPf * (p - pCol) * dt, molesPara(p - pCol, Vf, Tf) * 0.5);
      sacar(gf, n);
      cau["FN551-VACIO"] = (n / dt) * 0.0224 * 3600;
    }
  }
  // Entrada de aire en el FN-551 (avería): por la junta de la tapa, con el equipo a vacío
  if (activa(s, "vacioFN")) {
    const dp = P.pAtm - pFN(s);
    if (dp > 0) meter(gf, Math.min(P.kFugaFN * dp * dt, molesPara(dp, Vf, Tf) * 0.5), P.o2Aire);
  }
  // Soplado: con la torta sin líquido encima y el filtrado abierto, el N₂ atraviesa la torta
  if (ap(s, "HV-551F") > 0.05 && (s.interno.fnLibre ?? 0) < 1 && solidos(s.rec["FN-551"].m) > 1) {
    const dp = pFN(s) - P.pAtm;
    if (dp > 0) sacar(gf, Math.min(2 * dp * dt, molesPara(dp, Vf, Tf) * 0.5));
  }
  s.fn.p = pFN(s);

  // Alarmas de gases
  const pg = pR(s) - P.pAtm;
  s.registros.pMaxR = Math.max(s.registros.pMaxR, pg);
  alarma(s, "PAH-501", pg > P.pahR);
  alarma(s, "PAHH-501", pg > P.pahhR);
  const o2 = o2R(s);
  alarma(s, "OAH-501", r.m.acetico > 50 && (s.boca ? o2 > P.o2MaxBoca : o2 > P.o2Max + 1));
  alarma(s, "PAL-N2", pN2(s) - P.pAtm < 1.5);
  const bombeando = s.bombaVacio && (ap(s, "HV-531") > 0.05 || ap(s, "HV-551P") > 0.05);
  s.interno.bombeo = bombeando ? (s.interno.bombeo ?? 0) + dt : 0;
  alarma(s, "PAL-531", bombeando && s.interno.bombeo > 900 && pCol > 0.2);
}
