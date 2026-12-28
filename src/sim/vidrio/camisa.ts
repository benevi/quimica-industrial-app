// Planta de vidrio (simulador v3): camisa con servicios directos (vapor, agua de torre, N₂), reguladoras, choque
// térmico del vidrio y golpe de ariete (docs/plan/reactor-vidrio.md, apartado 3).
//
// La camisa guarda el agua o el condensado que tiene dentro (L), qué ocupa el resto (vapor, aire o N₂), su presión y
// la temperatura de su acero. Con vapor, la temperatura es la de saturación a la presión que deja la reductora PCV-501
// (tabla de NIST) y Q = U·A_mojada·(T_sat − T_masa); el condensado sale por el purgador o se acumula y tapa superficie.
// Con agua, un nudo de agua bien mezclada: M·cp·dT/dt = F·cp·(T_torre − T) − Q. Cambiar de servicio exige cerrar,
// drenar y soplar: si entra agua con vapor o con el acero caliente, golpe de ariete.

import { CP } from "./materia";
import { P, rangoChoque, tSatVapor } from "./parametros";
import {
  activa, alarma, ap, areaMojada, fAgitacion, nuevoEvento, pausar, sinCorriente, tMasaSonda, vol,
} from "./nucleo";
import { producto } from "./productos";
import { permisoDosificar, permisoVapor } from "./seguridad";
import type { State } from "./tipos";

/** Presión del vapor de red (bar g). */
export const pVaporRed = (s: State) => (activa(s, "faltaVapor") ? 0.3 : P.pVaporRed);

/** Temperatura del agua de torre (°C). */
export const tAguaTorre = (s: State) => (activa(s, "aguaCaliente") ? P.tAguaTorreAveria : P.tAguaTorre);

/** Presión que llega a la camisa por la reductora y por el bypass (bar g; 0 si no llega vapor). */
export function pVaporEntrada(s: State) {
  const red = pVaporRed(s);
  const pcv = s.reguladoras["PCV-501"];
  let p = 0;
  if (ap(s, "HV-505S") > 0.05 && pcv.pos > 0.5 && permisoVapor(s) && !s.disparo.reaccion) {
    const pSal = pcv.modo === "AUTO" && !s.disparo.choque ? pcv.consigna : (pcv.pos / 100) * P.pcvMax;
    p = Math.min(red, Math.max(0, pSal));
  }
  if (ap(s, "HV-505Y") > 0.05) p = Math.max(p, red * Math.min(1, ap(s, "HV-505Y") * 2));
  return p;
}

/** Temperatura del medio de la camisa (lo que marca TI-501J). */
export function tCamisa(s: State) {
  const c = s.camisa;
  if (c.gas === "vapor" && c.p > 0.02) return tSatVapor(c.p);
  if (c.agua > 100) return c.tAgua;
  return c.tMetal;
}

/* ───────────────────────────── Reguladoras ───────────────────────────── */

function mover(pos: number, obj: number, dt: number) {
  const v = P.carreraRegul * dt;
  return pos + Math.max(-v, Math.min(v, obj - pos));
}

/** Reguladoras PCV-501, TV-501 y FV-511 (FV-511 necesita el caudal medido, que da `proceso.ts`). */
export function reguladoras(s: State, dt: number, caudalFV: number) {
  const corte = sinCorriente(s);
  // PCV-501: en automático su posición sigue a la demanda de vapor (la presión la mantiene ella); falla cerrada
  const pcv = s.reguladoras["PCV-501"];
  let objPCV = pcv.modo === "MAN" ? pcv.salida : pcv.consigna > 0 ? Math.min(100, 5 + (s.camisa.vaporKgs / P.vaporMax) * 100) : 0;
  if (corte || s.disparo.choque) objPCV = 0;
  pcv.pos = mover(pcv.pos, objPCV, dt);
  // TV-501: regulador PI de la temperatura de la masa con rampa de consigna; falla abierta (exotérmica)
  const tv = s.reguladoras["TV-501"];
  if (tv.rampa > 0) {
    const paso = (tv.rampa / 3600) * dt;
    tv.consignaActiva += Math.max(-paso, Math.min(paso, tv.consigna - tv.consignaActiva));
  } else tv.consignaActiva = tv.consigna;
  let objTV = tv.salida;
  if (tv.modo === "AUTO") {
    const e = tMasaSonda(s) - tv.consignaActiva;
    // PI: Kp = 15 %/K y Ti = 1200 s (VE; la camisa de agua tiene mucha inercia)
    tv.integral = Math.max(-100, Math.min(100, tv.integral + (e * 15 * dt) / 1200));
    objTV = Math.max(0, Math.min(100, 15 * e + tv.integral));
    if ((objTV >= 100 && e > 0) || (objTV <= 0 && e < 0)) tv.integral -= (e * 15 * dt) / 1200; // antisaturación
  }
  if (corte) objTV = 100;
  if (s.disparo.choque) objTV = 0;
  tv.pos = mover(tv.pos, objTV, dt);
  // FV-511: regulador PI de caudal (L/h); falla cerrada; con la avería se queda pegada al 40 %
  const fv = s.reguladoras["FV-511"];
  let objFV = fv.salida;
  if (fv.modo === "AUTO") {
    const e = fv.consigna - caudalFV;
    fv.integral = Math.max(-100, Math.min(100, fv.integral + (e * 0.02 * dt) / 30));
    objFV = Math.max(0, Math.min(100, 0.02 * e + fv.integral));
    if ((objFV >= 100 && e > 0) || (objFV <= 0 && e < 0)) fv.integral -= (e * 0.02 * dt) / 30;
  }
  // Enclavamiento de la dosificación: sin agitación (detector de giro SI-501) FV-511 se cierra
  const sinAgitar = !permisoDosificar(s);
  if (sinAgitar) fv.integral = 0;
  if (corte || s.disparo.reaccion || sinAgitar) objFV = 0;
  if (activa(s, "fv511Pegada")) fv.pos = 40;
  else fv.pos = mover(fv.pos, objFV, dt);
}

/* ───────────────────────────── Camisa ───────────────────────────── */

/** Un paso de la camisa. Devuelve los W que pasan a la masa (positivo = calienta). */
export function camisa(s: State, dt: number): number {
  const c = s.camisa;
  const r = s.rec["R-501"];
  const V = vol(s, "R-501");
  const A = areaMojada(V);
  const f = fAgitacion(s);
  const Tm = r.T;
  const cau = s.caudales;
  c.vaporKgs = 0;
  c.aguaKgs = 0;
  c.condensadoKgs = 0;
  let q = 0;

  // Vapor que entra
  const pIn = pVaporEntrada(s);
  const entraVapor = pIn > 0.02 && !s.disparo.choque;
  if (entraVapor) {
    if (c.gas !== "vapor") nuevoEvento(s, "Entra vapor en la camisa");
    if (c.agua > 100 && c.tAgua < 90) golpe(s, "Entró vapor en una camisa con agua fría dentro.");
    c.gas = "vapor";
    const fuga = 1 - 0.8 * ap(s, "HV-505E") - 0.5 * ap(s, "HV-505D");
    const pObj = pIn * Math.max(0.1, fuga);
    c.p += ((pObj - c.p) * dt) / P.tauPresionCamisa;
  } else if (c.gas === "vapor") {
    // Sin vapor: lo que queda condensa (y ventea si está abierto el venteo)
    const tau = ap(s, "HV-505E") > 0.05 || ap(s, "HV-505D") > 0.05 ? 5 : 60;
    c.p -= (c.p * dt) / tau;
    if (c.p < 0.02 && (ap(s, "HV-505E") > 0.05 || ap(s, "HV-505N") > 0.05)) {
      c.gas = ap(s, "HV-505N") > 0.05 ? "n2" : "aire";
      c.p = 0;
    }
  }
  // N₂ de soplado: empuja el vapor y el agua por el drenaje
  if (ap(s, "HV-505N") > 0.05 && !entraVapor) {
    if (c.gas === "vapor" && c.p < 0.3) c.gas = "n2";
    if (c.gas !== "vapor") c.gas = "n2";
    const salida = ap(s, "HV-505D") > 0.05 || ap(s, "HV-505E") > 0.05;
    c.p = salida ? 0.1 : Math.min(P.pN2Red, c.p + 0.05 * dt);
    cau["N2-CAMISA"] = ap(s, "HV-505N") * 30; // Nm³/h (VE, solo para animar)
  }
  if (!entraVapor && c.gas !== "vapor" && ap(s, "HV-505N") <= 0.05 && ap(s, "HV-505E") > 0.05) c.p = 0;

  // Calor con vapor
  if (c.gas === "vapor" && c.p > 0.01) {
    const tSat = tSatVapor(c.p);
    const aEf = A * Math.max(0, 1 - (1.5 * c.agua) / P.volCamisa);
    q = Math.max(0, P.uVapor * f * aEf * (tSat - Tm));
    if (entraVapor) {
      const viaPCV = ap(s, "HV-505Y") > 0.05 ? 1 : Math.max(0.05, s.reguladoras["PCV-501"].pos / 100);
      q = Math.min(q, P.vaporMax * viaPCV * 2133e3);
      c.vaporKgs = q / 2133e3;
      cau[ap(s, "HV-505Y") > 0.05 ? "BYPASS-VAPOR" : "VAPOR-CAMISA"] = c.vaporKgs * 3600; // kg/h
    }
    // Condensado: al purgador, por su bypass o por el drenaje; si no sale, se acumula a T_sat
    const cond = q / 2133e3;
    let sale = 0;
    if (ap(s, "HV-505T") > 0.05 && !activa(s, "purgador")) sale += P.purgadorMax;
    sale += P.purgadorMax * ap(s, "HV-505C");
    sale += P.drenaje * ap(s, "HV-505D");
    const acumulado = c.agua + cond * dt;
    const fuera = Math.min(acumulado, sale * dt);
    c.condensadoKgs = fuera / dt;
    if (c.agua < acumulado - fuera) c.tAgua = tSat; // el condensado nuevo llega a la temperatura del vapor
    c.agua = Math.max(0, acumulado - fuera);
    if (c.condensadoKgs > 1e-4) cau.CONDENSADO = c.condensadoKgs * 3600;
  }

  // Agua de torre
  const tTorre = tAguaTorre(s);
  const tv = s.reguladoras["TV-501"].pos / 100;
  const ofrecida = P.aguaMax * tv * Math.min(ap(s, "HV-505W"), 1);
  if (ofrecida > 1e-4) {
    const caliente = (c.gas === "vapor" && c.p > 0.1) || c.tMetal > P.tGolpe;
    if (caliente) golpe(s, c.gas === "vapor" && c.p > 0.1 ? "Entró agua con vapor en la camisa: no se drenó ni se sopló." : `Entró agua con el acero de la camisa a ${Math.round(c.tMetal)} °C.`);
    if (c.gas === "vapor") {
      c.gas = "aire";
      c.p = 0;
    }
    const capMax = ap(s, "HV-505E") > 0.05 || c.agua >= P.volCamisa - 5 ? P.volCamisa : P.bolsaAire;
    const circula = ap(s, "HV-505R") > 0.05 && c.agua >= capMax - 1;
    const F = circula ? ofrecida * Math.min(1, ap(s, "HV-505R") * 2) : Math.min(ofrecida, Math.max(0, capMax - c.agua) / dt);
    if (F > 0) {
      const cAgua = Math.max(1, c.agua) * CP.agua;
      c.tAgua += (F * CP.agua * (tTorre - c.tAgua) * dt) / (cAgua + 0.3 * P.cMetalCamisa);
      if (!circula) c.agua = Math.min(capMax, c.agua + F * dt);
      c.aguaKgs = F;
      cau["AGUA-CAMISA"] = F * 3.6; // m³/h
      if (circula) cau["CAMISA-RETORNO"] = F * 3.6;
    }
  }
  // Drenaje y soplado
  if (ap(s, "HV-505D") > 0.05 && c.agua > 0 && !(c.gas === "vapor" && c.p > 0.02 && entraVapor)) {
    const nitro = ap(s, "HV-505N") > 0.05 || (c.gas === "vapor" && c.p > 0.2);
    const lim = nitro ? 0 : P.residuoCamisa;
    const antes = c.agua;
    if (c.agua > lim) c.agua = Math.max(lim, c.agua - (P.drenaje * ap(s, "HV-505D") + (nitro ? P.soplado : 0)) * dt);
    if (antes - c.agua > 0) cau["DRENAJE-CAMISA"] = ((antes - c.agua) / dt) * 3.6;
    if (c.gas !== "vapor" && ap(s, "HV-505N") <= 0.05) c.gas = "aire";
  }
  // Calor con agua (lo que haya de agua en contacto con la superficie mojada)
  if (c.agua > 50 && !(c.gas === "vapor" && c.p > 0.01)) {
    const cob = Math.min(1, c.agua / P.bolsaAire);
    const fBolsa = c.agua < P.volCamisa - 20 && c.agua >= P.bolsaAire - 1 ? 0.8 : 1;
    const qa = P.uAgua * f * A * cob * fBolsa * (c.tAgua - Tm);
    q += qa;
    c.tAgua -= (qa * dt) / (Math.max(1, c.agua) * CP.agua + 0.3 * P.cMetalCamisa);
  }
  // Acero de la camisa
  const tMedio = c.gas === "vapor" && c.p > 0.02 ? tSatVapor(c.p) : c.agua > 100 ? c.tAgua : Tm;
  const tau = c.gas === "n2" && ap(s, "HV-505N") > 0.05 ? 90 : P.tauMetal;
  c.tMetal += ((tMedio - c.tMetal) * dt) / tau;

  // Pared del reactor: con líquido sigue a la masa; vacío, al acero de la camisa
  const tObjPared = V > 50 ? Tm : c.tMetal;
  s.tPared += ((tObjPared - s.tPared) * dt) / (V > 50 ? 60 : P.tauPared);

  // Alarmas de presión de la camisa
  alarma(s, "PAH-501J", c.gas === "vapor" && c.p > P.pahCamisa);
  if (c.gas === "vapor" && c.p >= P.pPsvCamisa - 0.01) {
    c.p = P.pPsvCamisa - 0.05;
    alarma(s, "PSV-501J", true);
  } else alarma(s, "PSV-501J", false);
  alarma(s, "PAL-VAP", entraVapor && pVaporRed(s) < 1);

  c.q = q;
  return q;
}

function golpe(s: State, texto: string) {
  const ultimo = s.interno.golpeT ?? -1e9;
  if (s.t - ultimo > 120) {
    s.registros.golpes.push({ t: s.t, texto });
    nuevoEvento(s, `Golpe de ariete: ${texto}`, "alarma");
    pausar(s, "Golpe de ariete en la camisa");
  }
  s.interno.golpeT = s.t;
}

/* ───────────────────────────── Choque térmico ───────────────────────────── */

type Comprobacion = { lado: "A" | "B"; medio: number; pared: number; texto: string };

/** Lo que está entrando ahora en la camisa (lado A) o en el reactor por una boca de la tapa (lado B). */
function comprobaciones(s: State): Comprobacion[] {
  const out: Comprobacion[] = [];
  const c = s.camisa;
  // El vapor toca toda la pared de la camisa, aunque el reactor esté vacío y no condense nada.
  if (c.gas === "vapor" && c.p > 0.05) out.push({ lado: "A", medio: tSatVapor(c.p), pared: s.tPared, texto: "vapor en la camisa" });
  if (c.aguaKgs > 0) out.push({ lado: "A", medio: tAguaTorre(s), pared: s.tPared, texto: "agua de torre en la camisa" });
  const tj = tCamisa(s);
  if ((s.caudales["HV512-R501"] ?? 0) > 0) out.push({ lado: "B", medio: s.rec["HV-512"].T, pared: tj, texto: "agua de HV-512 al reactor" });
  if ((s.caudales["HV511-R501"] ?? 0) > 0) out.push({ lado: "B", medio: s.rec["HV-511"].T, pared: tj, texto: "anhídrido acético de HV-511 al reactor" });
  const liq = producto(s).liquido;
  if ((s.caudales["IBC-R501"] ?? 0) > 0 && vol(s, "R-501") < P.tuboBuzo) out.push({ lado: "B", medio: liq.T, pared: tj, texto: `${liq.nombre} con el tubo buzo sin cubrir` });
  return out;
}

/**
 * Compara cada cosa que entra con la gráfica 3009 de De Dietrich (lado A: medio de la camisa frente a la pared; lado B:
 * producto que se carga frente a la camisa). Fuera del margen de la SOP (30 K, VE): preaviso TSA-501. Fuera de la
 * gráfica: TSAHH-501, cierre de PCV-501 y TV-501 y vidrio pendiente de inspección.
 */
export function choqueTermico(s: State) {
  let sop = false;
  let fuera = false;
  for (const x of comprobaciones(s)) {
    const [mn, mx] = rangoChoque(x.lado, x.pared);
    const lado = x.lado === "A" ? "medio de la camisa" : "producto cargado";
    if (x.medio > mx || x.medio < mn) {
      fuera = true;
      if (!s.disparo.choque) {
        s.disparo.choque = true;
        s.vidrioPendiente = true;
        const texto = `${x.texto}: ${lado} a ${Math.round(x.medio)} °C con la ${x.lado === "A" ? "pared" : "camisa"} a ${Math.round(x.pared)} °C (admisible ${Math.round(mn)} a ${Math.round(mx)} °C).`;
        s.registros.choqueDisparo.push({ t: s.t, lado: x.lado, medio: x.medio, pared: x.pared, texto });
        s.registros.disparos.push({ t: s.t, id: "TSAHH-501", texto: "Choque térmico: se cierran PCV-501 y TV-501" });
        nuevoEvento(s, `Choque térmico: ${texto}`, "enclavamiento");
      }
    }
    if (x.medio > mx - P.margenSOP || x.medio < mn + P.margenSOP) {
      sop = true;
      if (!s.interno.choqueSOP) {
        const texto = `${x.texto}: ${lado} a ${Math.round(x.medio)} °C con la ${x.lado === "A" ? "pared" : "camisa"} a ${Math.round(x.pared)} °C (SOP: ${Math.round(mn + P.margenSOP)} a ${Math.round(mx - P.margenSOP)} °C).`;
        s.registros.choqueSOP.push({ t: s.t, lado: x.lado, medio: x.medio, pared: x.pared, texto });
        nuevoEvento(s, `Preaviso de choque térmico: ${texto}`, "aviso");
      }
    }
  }
  s.interno.choqueSOP = sop ? 1 : 0;
  alarma(s, "TSA-501", sop);
  alarma(s, "TSAHH-501", fuera || s.disparo.choque);
  alarma(s, "JHA-501", s.t - (s.interno.golpeT ?? -1e9) < 30);
}
