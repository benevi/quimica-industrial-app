// Planta de vidrio (simulador v3): trasvases (vacío, gravedad, presión de N₂), acetilación del ácido salicílico con
// acumulación, hidrólisis del anhídrido y del AAS con el agua, disolución del sólido, cristalización por antidisolvente
// y frío, balance de energía de la masa con ebullición (a presión atmosférica o a vacío), condensador E-521 y reparto
// del condensado (SG-522 al reactor, SG-523 al receptor).

import {
  CP, RHO, capCalor, disolvente, fraccionAceticoVapor, hVap, kg, litros, masa, mezclar, mpSoluble, productoSoluble,
  sacarKg, sacarLitros, sobresaturacion, tEbullicion,
} from "./materia";
import { P, kHidrolisisAAS, kHidrolisisAnh, kReaccion, kReaccionPcm } from "./parametros";
import { liquidoDisponible, producto } from "./productos";
import { pUltimoBomba } from "./gas";
import { tAguaTorre } from "./camisa";
import {
  activa, alarma, ap, contar, nuevoEvento, pEsfera, pFN, pR, sinCorriente, vol, volGasR,
} from "./nucleo";
import type { Masa, State } from "./tipos";

/* ───────────────────────────── Geometría ───────────────────────────── */

const R_ESFERA = Math.cbrt((3 * (P.capEsfera / 1000)) / (4 * Math.PI)); // m (esfera de 200 L: 0,363 m)

/** Altura del líquido en una esfera de 200 L (m) para V litros. */
export function alturaEsfera(V: number) {
  const v = Math.max(0, Math.min(P.capEsfera, V)) / 1000;
  let lo = 0;
  let hi = 2 * R_ESFERA;
  for (let i = 0; i < 24; i++) {
    const h = (lo + hi) / 2;
    if ((Math.PI * h * h * (3 * R_ESFERA - h)) / 3 > v) hi = h;
    else lo = h;
  }
  return (lo + hi) / 2;
}

/** Altura del líquido en el reactor (m) desde el fondo. */
export function alturaReactor(V: number) {
  const hf = 0.45; // m del fondo abombado (VE)
  if (V < P.volFondoR) return (hf * V) / P.volFondoR;
  return hf + (V - P.volFondoR) / 1000 / P.seccionR;
}

const densidad = (m: Masa) => {
  const L = litros(m);
  return L > 1e-6 ? kg(m) / L : 1;
};

/** Caudal por gravedad o por diferencia de presión, L/s: Q = Cv·a·√H, con H en m de columna. */
function caudal(cv: number, a: number, H: number) {
  return a > 0 && H > 0 ? cv * a * Math.sqrt(H) : 0;
}

const metros = (dpBar: number, rho: number) => (dpBar * 1e5) / (rho * 1000 * P.g);

/* ───────────────────────────── Trasvases ───────────────────────────── */

export function trasvases(s: State, dt: number) {
  const cau = s.caudales;
  const reg = s.registros;
  const R = s.rec["R-501"];
  const pRe = pR(s);
  const ocupado = (tipo: string) => s.tareas.some((x) => x.tipo === tipo);

  // 1. Líquido de la carga al reactor por vacío, con el contador FQ-503: ácido acético del PPV (el IBC de otras plantas),
  // con la lanza, o agua purificada de la red en el lote de paracetamol
  const pr = producto(s);
  const liq = pr.claves.liq;
  const aAc = ap(s, "HV-503");
  if (aAc > 0) {
    const H = metros(P.pAtm - pRe, RHO[liq]) - P.zAcetico;
    const Q = Math.min(caudal(P.cvAcetico, aAc, H), liquidoDisponible(s) / dt);
    if (Q > 0 && !ocupado("ibc")) {
      const L = Q * dt;
      if (pr.liquido.recipiente !== null) s.ibcLitros -= L;
      s.fq503 += L;
      const m = masa({ [liq]: L * RHO[liq] });
      reg.entradaAcetico += m[liq];
      const sinBuzo = vol(s, "R-501") < P.tuboBuzo;
      mezclar(R, m, pr.liquido.T, P.cParedR);
      cau["IBC-R501"] = Q * 60; // L/min
      if (reg.iniCargaAcetico === null) reg.iniCargaAcetico = s.t;
      if (sinBuzo) reg.caudalMaxSinBuzo = Math.max(reg.caudalMaxSinBuzo, Q * 60);
      // El agua no arde: la pinza de tierra y el tubo buzo solo cuentan con el ácido acético
      if (pr.liquido.inflamable && !s.pinzas.ibc) {
        reg.sinPinza += dt;
        estatica(s, "Carga de ácido acético sin la pinza de tierra del PPV conectada.");
      }
      if (pr.liquido.inflamable && sinBuzo && Q * 60 > 30) estatica(s, `Carga de ácido acético a ${Math.round(Q * 60)} L/min con el tubo buzo sin cubrir (máximo 30 de la SOP).`);
      s.interno.cargandoAcetico = 1;
    } else if (H > 0 && liquidoDisponible(s) <= 0.01 && !ocupado("ibc")) {
      // PPV vacío con la válvula abierta: el vacío aspira aire por la lanza
      const n = 2 * aAc * dt;
      s.gasR.nO2 += n * P.o2Aire;
      s.gasR.nN2 += n * (1 - P.o2Aire);
      if (!s.interno.aireIBC && R.m.acetico > 50 && pr.liquido.inflamable) {
        reg.aireConDisolvente++;
        nuevoEvento(s, "El PPV se ha vaciado con la válvula abierta: entra aire por la lanza.", "aviso");
      }
      s.interno.aireIBC = 1;
    }
  }
  if (!((cau["IBC-R501"] ?? 0) > 0)) {
    if (s.interno.cargandoAcetico) reg.finCargaAcetico = s.t;
    s.interno.cargandoAcetico = 0;
  }
  if (aAc <= 0 || liquidoDisponible(s) > 0.01) s.interno.aireIBC = 0;

  // 2. Llenado de las esferas por vacío
  const e511 = s.rec["HV-511"];
  const a511 = ap(s, "HV-511A");
  if (a511 > 0 && s.anhidridoContenedor > 0) {
    const rho = RHO.anhidrido;
    const H = metros(P.pAtm - pEsfera(s, "HV-511"), rho) - P.zAspEsfera;
    const libre = P.capEsfera - vol(s, "HV-511");
    const Q = Math.min(caudal(P.cvAspEsfera, a511, H), Math.max(0, libre) / dt, (s.anhidridoContenedor / rho) / dt);
    if (Q > 0) {
      const k = Q * dt * rho;
      s.anhidridoContenedor -= k;
      const m = masa({ anhidrido: k });
      reg.entradaAnhidrido += k;
      mezclar(e511, m, P.tAmb);
      cau["ANH-HV511"] = Q * 60;
      if (!s.pinzas.anhidrido) {
        reg.sinPinza += dt;
        estatica(s, "Aspiración de anhídrido acético sin la pinza de tierra del bidón.");
      }
    }
  }
  const e512 = s.rec["HV-512"];
  const a512 = ap(s, "HV-512A");
  if (a512 > 0) {
    const H = metros(P.pAtm - pEsfera(s, "HV-512"), 1) - P.zAspEsfera;
    const libre = P.capEsfera - vol(s, "HV-512");
    const Q = Math.min(caudal(P.cvAspEsfera, a512, H), Math.max(0, libre) / dt);
    if (Q > 0) {
      const m = masa({ agua: Q * dt });
      reg.entradaAgua += m.agua;
      mezclar(e512, m, P.tAguaPurificada);
      cau["AP-HV512"] = Q * 60;
    }
  }

  // 3. Descarga de las esferas por gravedad (y la ayuda del N₂)
  const v511 = vol(s, "HV-511");
  if (v511 > 0.01) {
    const rho = densidad(e511.m);
    const H = P.zEsfera + alturaEsfera(v511) + metros(pEsfera(s, "HV-511") - pRe, rho);
    const a = (s.reguladoras["FV-511"].pos / 100) * Math.min(1, ap(s, "HV-511F") * 2);
    const Q = Math.min(caudal(P.cvFV511, a, H), v511 / dt);
    s.interno.fi511 = Q * 3600;
    if (Q > 0) {
      const m = sacarLitros(e511.m, Q * dt);
      reg.anhidridoDosificado += kg(m);
      mezclar(R, m, e511.T, P.cParedR);
      cau["HV511-R501"] = Q * 3600; // L/h
      if (reg.iniAdicion === null) {
        reg.iniAdicion = s.t;
        nuevoEvento(s, "Empieza la adición de anhídrido acético.");
      }
    }
    if (reg.iniAdicion !== null && reg.finAdicion === null && vol(s, "HV-511") < 0.3 && reg.anhidridoDosificado > 100) {
      reg.finAdicion = s.t;
      nuevoEvento(s, "HV-511 vacía: termina la adición de anhídrido acético.");
    }
  } else s.interno.fi511 = 0;

  const v512 = vol(s, "HV-512");
  if (v512 > 0.01) {
    const aF = ap(s, "HV-512F");
    const pE = pEsfera(s, "HV-512");
    const hE = alturaEsfera(v512);
    if (aF > 0) {
      const H = P.zEsfera + hE + metros(pE - pRe, 1);
      const Q = Math.min(caudal(P.cvFondo512, aF, H), v512 / dt);
      if (Q > 0) {
        const m = sacarLitros(e512.m, Q * dt);
        mezclar(R, m, e512.T, P.cParedR);
        cau["HV512-R501"] = Q * 3600;
        s.interno.aguaAlReactor = (s.interno.aguaAlReactor ?? 0) + m.agua;
      }
    }
    const aL = ap(s, "HV-512L");
    const aFN = ap(s, "HV-551L");
    const aC = ap(s, "HV-552L");
    if (aL > 0 && (aFN > 0 || aC > 0)) {
      const aFNd = aFN >= aC;
      const pD = aFNd ? pFN(s) : P.pAtm;
      const H = P.zLavado + hE + metros(pE - pD, 1);
      const Q = Math.min(caudal(P.cvLavado512, aL * Math.max(aFN, aC), H), vol(s, "HV-512") / dt);
      if (Q > 0) {
        const m = sacarLitros(e512.m, Q * dt);
        reg.lavadoKg += kg(m);
        mezclar(s.rec[aFNd ? "FN-551" : "C-552"], m, e512.T);
        cau["HV512-LAVADO"] = Q * 3600;
      }
    }
  }

  // 4. Fondo del reactor al FN-551, a C-552 o a T-541
  const a506 = ap(s, "HV-506");
  const VR = vol(s, "R-501");
  if (a506 > 0 && VR > 0.01) {
    const dest = ap(s, "HV-551") > 0.05 ? "FN-551" : ap(s, "HV-552") > 0.05 ? "C-552" : ap(s, "HV-541") > 0.05 ? "T-541" : null;
    if (dest) {
      const aD = ap(s, dest === "FN-551" ? "HV-551" : dest === "C-552" ? "HV-552" : "HV-541");
      const pD = dest === "FN-551" ? pFN(s) : P.pAtm;
      const rho = densidad(R.m);
      const H = P.zFondoR + alturaReactor(VR) + metros(pRe - pD, rho);
      // Válvula de fondo taponada (avería): no sale nada hasta que mantenimiento la desatasca
      let Q = activa(s, "fondoTaponado") ? 0 : Math.min(caudal(P.cvFondoR, a506 * aD, H), VR / dt);
      if (dest === "FN-551") Q = Math.min(Q, Math.max(0, P.capFN - vol(s, "FN-551")) / dt);
      if (Q > 0) {
        // Sin agitar, el cristal se queda en el fondo y sale sobre todo líquido (VE)
        const agitado = s.agitador.rpm > 5;
        const m = sacarLitros(R.m, Q * dt);
        if (!agitado && VR > 100) {
          const prS = producto(s).claves.prS;
          const queda = m[prS] * 0.7;
          m[prS] -= queda;
          R.m[prS] += queda;
        }
        mezclar(s.rec[dest], m, R.T);
        cau["R501-FONDO"] = Q * 3600;
        cau[dest === "FN-551" ? "FONDO-FN551" : dest === "C-552" ? "FONDO-C552" : "FONDO-T541"] = Q * 3600;
        if (dest !== "T-541") {
          if (reg.iniDescarga === null) {
            reg.iniDescarga = s.t;
            reg.destinoUsado = dest;
            nuevoEvento(s, `Empieza la descarga a ${dest}.`);
          }
          s.interno.ultimaDescarga = s.t;
        }
      }
    }
  }
  if (reg.iniDescarga !== null && reg.finDescarga === null && vol(s, "R-501") < 2 && s.t - (s.interno.ultimaDescarga ?? 0) > 60) {
    reg.finDescarga = s.t;
    nuevoEvento(s, "El reactor ha quedado vacío.");
  }

  // 5. Vaciado del receptor a disolvente recuperado
  const a524 = ap(s, "HV-524F");
  const vD = vol(s, "D-524");
  if (a524 > 0 && vD > 0.01) {
    const Q = Math.min(caudal(P.cvReceptor, a524, 1 + vD / 1000), vD / dt);
    const m = sacarLitros(s.rec["D-524"].m, Q * dt);
    reg.salidaRecuperado += kg(m);
    cau["D524-RECUPERADO"] = Q * 3600;
  }
}

function estatica(s: State, texto: string) {
  if (s.t - (s.interno.estaticaT ?? -1e9) > 300) {
    s.registros.estatica.push({ t: s.t, texto });
    nuevoEvento(s, `Electricidad estática: ${texto}`, "aviso");
  }
  s.interno.estaticaT = s.t;
}

/** Comprobaciones de estática que no dependen de un trasvase (agitación alta con sólido o cristal). */
export function estaticaAgitacion(s: State, dt: number) {
  const R = s.rec["R-501"];
  const rpm = s.agitador.rpm;
  const cargandoSolido = s.boca && s.tareas.some((x) => x.tipo === "saco");
  if (cargandoSolido && rpm > 30) {
    s.registros.agitacionAltaCarga += dt;
    estatica(s, `Carga de sólido con el agitador a ${Math.round(rpm)} rpm (máximo 30 de la SOP).`);
  }
  const cristalizando = R.m[producto(s).claves.prS] > 5 && enCristalizacion(s) && s.registros.finDescarga === null;
  if (cristalizando && rpm > 80) {
    s.registros.agitacionAltaCrist += dt;
    estatica(s, `Cristalización con el agitador a ${Math.round(rpm)} rpm (máximo 80 de la SOP).`);
  }
  alarma(s, "ESD-501", s.t - (s.interno.estaticaT ?? -1e9) < 30);
}

/** Desde cuándo hay cristal en el reactor a propósito: tras la siembra (AAS) o desde la adición, porque el paracetamol
 * cristaliza en el agua al formarse. */
export const enCristalizacion = (s: State) =>
  producto(s).id === "paracetamol" ? s.registros.iniAdicion !== null : s.registros.siembra !== null;

/* ───────────────────────────── Química ───────────────────────────── */

/**
 * Química del reactor: disolución del ácido salicílico, acetilación con el anhídrido, hidrólisis del anhídrido y del AAS
 * cuando hay agua, precipitado del ácido salicílico que no cabe disuelto y cristalización del AAS. Devuelve los W que
 * desprenden las reacciones.
 */
export function quimica(s: State, dt: number): number {
  return quimicaEn(s, s.rec["R-501"], dt, s.agitador.rpm);
}

/** La misma química en cualquier recipiente (el agua y el anhídrido también se encuentran en el FN-551 y en T-541). */
export function quimicaEn(s: State, rec: { m: Masa; T: number }, dt: number, rpm: number): number {
  const prod = producto(s);
  const pid = prod.id;
  const { mpS, mp, pr, prS } = prod.claves;
  const m = rec.m;
  const T = rec.T;
  const esR = rec === s.rec["R-501"];
  const agit = rpm > 5 ? Math.min(1, 0.3 + rpm / 60) : 0.1;
  const { d, w } = disolvente(m);
  // Disolución de la materia prima sólida mientras quepa (VE): el ácido salicílico, más deprisa cuanto más caliente; el
  // 4-aminofenol se disuelve poco en agua y se va disolviendo a medida que reacciona
  if (m[mpS] > 0 && d > 10) {
    const cabe = mpSoluble(m, T, pid) - m[mp];
    if (cabe > 0) {
      const f = pid === "paracetamol" ? 1 : Math.max(0, Math.min(1, (T - 25) / 35));
      const kDis = pid === "paracetamol" ? P.kDisolAmf : P.kDisolSal;
      const di = Math.min(m[mpS], cabe, Math.max(m[mpS] * kDis * f * agit * dt, 0.002 * dt * f));
      m[mpS] -= di;
      m[mp] += di;
    }
  }
  let q = 0;
  // Acetilación: r = k · n(anhídrido) · x(materia prima sin acetilar); sin agitación, el anhídrido se queda en la zona de
  // adición (VE). El ácido salicílico reacciona disuelto; el 4-aminofenol, disuelto o en suspensión (se disuelve a medida
  // que se gasta)
  const mmMp = prod.mp.mm;
  const mmPr = prod.pr.mm;
  const mpDisp = pid === "paracetamol" ? m[mp] + m[mpS] : m[mp];
  if (m.anhidrido > 1e-6 && mpDisp > 1e-6) {
    const nAn = m.anhidrido / P.mmAnhidrido;
    const nS = mpDisp / mmMp;
    const nP = (m[pr] + m[prS]) / mmPr;
    const x = nS / (nS + nP);
    const k = pid === "paracetamol" ? kReaccionPcm(T) : kReaccion(T);
    const r = Math.min(k * agit * nAn * x * dt, nAn, nS);
    m.anhidrido -= r * P.mmAnhidrido;
    const gasta = r * mmMp;
    const deDisuelto = Math.min(m[mp], gasta);
    m[mp] -= deDisuelto;
    m[mpS] = Math.max(0, m[mpS] - (gasta - deDisuelto));
    m[pr] += r * mmPr;
    m.acetico += r * P.mmAcetico;
    q += r * prod.dHr;
  }
  // Hidrólisis del anhídrido con el agua (desprende calor)
  if (m.anhidrido > 1e-6 && m.agua > 1e-6) {
    const nAn = m.anhidrido / P.mmAnhidrido;
    const nW = m.agua / P.mmAgua;
    const r = Math.min(kHidrolisisAnh(T) * Math.max(w, 0.02) * agit * nAn * dt, nAn, nW);
    m.anhidrido -= r * P.mmAnhidrido;
    m.agua -= r * P.mmAgua;
    m.acetico += 2 * r * P.mmAcetico;
    q += r * P.dHh;
    if (esR && s.registros.anhidridoAlAgua === null && pid === "aas") s.registros.anhidridoAlAgua = m.anhidrido + r * P.mmAnhidrido;
  }
  // Hidrólisis del AAS disuelto: vuelve a ácido salicílico (calor despreciable). El paracetamol es estable en estas
  // condiciones (no se modela su hidrólisis)
  if (pid === "aas" && m.aas > 1e-6 && m.agua > 1e-6 && w > 0) {
    const nP = m.aas / P.mmAAS;
    const r = Math.min(kHidrolisisAAS(T) * w * nP * dt, nP, m.agua / P.mmAgua);
    m.aas -= r * P.mmAAS;
    m.agua -= r * P.mmAgua;
    m.salicilico += r * P.mmSalicilico;
    m.acetico += r * P.mmAcetico;
  }
  // La materia prima que no cabe disuelta precipita (con el producto, impureza en la torta)
  if (d > 5 && m[mp] > 0) {
    const sobra = m[mp] - mpSoluble(m, T, pid);
    if (sobra > 0) {
      const k = Math.min(sobra, Math.max(0.01 * sobra * dt, 0.001 * dt));
      m[mp] -= k;
      m[mpS] += k;
    }
  }
  // Cristalización (VE): crecimiento ∝ m^(2/3)·σ, disolución ∝ m·σ, nucleación espontánea por encima de la zona metaestable
  if (d > 5) {
    const sigma = sobresaturacion(m, T, pid);
    const reg = s.registros;
    if (m[prS] < 0.5 && sigma > P.nucleacion) {
      if (pid === "paracetamol") {
        // En el lote de paracetamol es lo esperado: al formarse en el agua pasa de su solubilidad y cristaliza solo
        const k = Math.max(Math.min(m[pr], 2), m[pr] - productoSoluble(m, T, pid) * (1 + P.turbidez));
        m[pr] -= k;
        m[prS] += k;
        if (esR && !s.interno.nucleoPcm) nuevoEvento(s, "Empieza a cristalizar el paracetamol: la masa se vuelve blanca.");
        if (esR) s.interno.nucleoPcm = 1;
      } else {
        const k = Math.min(m[pr], 2);
        m[pr] -= k;
        m[prS] += k;
        if (esR && !s.interno.finos) nuevoEvento(s, "Nucleación espontánea: aparecen cristales finos de golpe.", "aviso");
        if (esR) s.interno.finos = 1;
      }
    } else if (esR && m[prS] > 0.01 && sigma > P.nucleacionSec) {
      if (!s.interno.finos) nuevoEvento(s, "Nucleación secundaria: la sobresaturación es tan alta que salen finos.", "aviso");
      s.interno.finos = 1;
    }
    if (m[prS] > 0.01) {
      const eq = productoSoluble(m, T, pid);
      if (sigma > 0) {
        const g = Math.min(m[pr] - eq, P.kCrec * Math.cbrt(m[prS] * m[prS]) * sigma * dt);
        if (g > 0) {
          m[pr] -= g;
          m[prS] += g;
        }
      } else if (sigma < 0) {
        const di = Math.min(m[prS], eq - m[pr], P.kDisol * m[prS] * -sigma * dt);
        if (di > 0) {
          m[prS] -= di;
          m[pr] += di;
        }
      }
    }
    if (esR && enCristalizacion(s) && reg.finDescarga === null) reg.sobresaturacionMax = Math.max(reg.sobresaturacionMax, sobresaturacion(m, T, pid));
  }
  return q / dt;
}

/* ───────────────────────────── Energía, ebullición y condensador ───────────────────────────── */

/** Balance de energía de la masa del reactor con la ebullición, el condensador y el reparto del condensado. */
export function energia(s: State, dt: number, qCamisa: number, qReac: number) {
  const R = s.rec["R-501"];
  const cau = s.caudales;
  const reg = s.registros;
  const V = vol(s, "R-501");
  // Agua del condensador (sin corriente no cambia: es agua de torre por presión)
  const aguaCond = P.aguaCondMax * ap(s, "HV-521");
  s.interno.aguaCond = aguaCond;
  const tIn = tAguaTorre(s);
  if (aguaCond > 0) cau["AGUA-E521"] = aguaCond * 3.6;
  s.interno.tCondSal = tIn;
  if (V < 1) {
    R.T += ((s.tPared - R.T) * dt) / 300;
    alarma(s, "FAL-521", false);
    alarma(s, "TAH-521", false);
    return;
  }
  const C = capCalor(R.m) + P.cParedR;
  const rpm = sinCorriente(s) ? 0 : s.agitador.rpm;
  const qAgit = V > P.cargaMinima ? P.kWAgitador * 1000 * Math.pow(rpm / P.rpmMax, 3) : 0;
  const qPerd = P.uaPerdidas * (P.tAmb - R.T);
  R.T += ((qCamisa + qReac + qAgit + qPerd) * dt) / C;

  // ¿Puede hervir? Con la cabeza abierta al venteo (o la boca abierta) la presión es la atmosférica: el vapor que
  // sube empuja el N₂ de la cabeza por el condensador hacia el venteo (simplificación: hierve a la presión atmosférica).
  // A vacío (P-531 en marcha, HV-531 abierta y el venteo cerrado) hierve a la presión de destilación, que no baja del
  // último vacío de la bomba más la pérdida de las líneas, y llega a ella poco a poco desde la que había (VE)
  const abierto = s.boca || ap(s, "HV-532") > 0.05;
  const aVac = ap(s, "HV-531");
  const aVacio = !abierto && aVac > 0.05 && s.bombaVacio && !sinCorriente(s);
  let pB = abierto ? P.pAtm : Infinity;
  if (aVacio) {
    const obj = Math.min(P.pAtm, pUltimoBomba(s) + P.perdidaVacio / Math.max(aVac, 0.1));
    const ant = s.interno.pDest ?? pR(s);
    const pD = Math.max(obj, ant + ((obj - ant) * dt) / P.tauVacio);
    s.interno.pDest = pD;
    pB = pD;
  } else delete s.interno.pDest;
  let mv = 0;
  if (pB < Infinity) {
    const tEb = tEbullicion(R.m, pB);
    if (R.T > tEb) {
      const fAc = fraccionAceticoVapor(R.m, tEb);
      mv = Math.min(R.m.acetico + R.m.agua, ((R.T - tEb) * C) / hVap(fAc));
      // A vacío, lo que no cabe en el condensador sube la presión y frena la ebullición: no hierve más de lo que condensa
      if (aVacio) mv = Math.min(mv, capacidadCondensador(s, tEb, fAc) * dt);
      R.T -= (mv * hVap(fAc)) / C;
      const vi = Math.min(R.m.acetico, mv * fAc);
      R.m.acetico -= vi;
      R.m.agua = Math.max(0, R.m.agua - (mv - vi));
      // El vapor barre los incondensables de la cabeza por el venteo
      if (!aVacio) {
        const nv = mv / (fAc * P.mmAcetico + (1 - fAc) * P.mmAgua);
        const nTot = (pR(s) * 1e5 * volGasR(s)) / (P.R * (R.T + 273.15)) + nv;
        const f = Math.min(1, nv / Math.max(1, nTot));
        s.gasR.nN2 *= 1 - f;
        s.gasR.nO2 *= 1 - f;
      }
      s.interno.tVapor = tEb;
      s.interno.fAcVapor = fAc;
    }
  }
  // Condensador: ε-NTU con el lado del vapor a temperatura constante
  let mc = 0;
  if (mv > 0) {
    const fAc = s.interno.fAcVapor ?? 1;
    const h = hVap(fAc);
    const tV = s.interno.tVapor ?? 100;
    if (aguaCond > 0) {
      const cw = aguaCond * CP.agua;
      const eps = 1 - Math.exp(-(P.uCond * P.aCond) / cw);
      const qMax = eps * cw * Math.max(0, tV - tIn);
      mc = Math.min(mv, (qMax * dt) / h);
      s.interno.tCondSal = tIn + (mc * h) / dt / cw;
    }
    const escapa = mv - mc;
    if (escapa > 0) {
      reg.salidaVenteo += escapa;
      reg.perdidaCondensador += escapa;
      cau["R501-VENTEO"] = (cau["R501-VENTEO"] ?? 0) + (escapa / dt) * 3600;
    }
    cau["R501-E521"] = (mv / dt) * 3600; // kg/h de vapor
    // Reparto del condensado (si las dos están cerradas, rebosa al reactor: simplificación)
    const a22 = ap(s, "HV-522");
    const a23 = ap(s, "HV-523");
    const fRec = a22 + a23 > 0 ? a23 / (a22 + a23) : 0;
    const libreD = Math.max(0, P.capD524 - vol(s, "D-524"));
    const cond = masa({ acetico: mc * fAc, agua: mc * (1 - fAc) });
    const alRec = sacarKg(cond, Math.min(mc * fRec, libreD * RHO.acetico));
    if (kg(alRec) > 0) {
      const L = litros(alRec);
      mezclar(s.rec["D-524"], alRec, Math.max(tIn + 5, 30));
      reg.destilado += L;
      cau["E521-SG523"] = (L / dt) * 3600;
      cau["SG523-D524"] = (L / dt) * 3600;
      if (reg.iniDestilacion === null && reg.destilado > 5) reg.iniDestilacion = s.t;
    }
    if (kg(cond) > 0) {
      const L = litros(cond);
      mezclar(R, cond, tV - 5, P.cParedR);
      cau["E521-SG522"] = (L / dt) * 3600;
      cau["SG522-R501"] = (L / dt) * 3600;
    }
  }
  const conVapor = mv > 0.001 * dt;
  contar(s, "sinAguaCond", conVapor && aguaCond <= 0, dt);
  if (conVapor && aguaCond <= 0) reg.tiempoSinAguaCond += dt;
  alarma(s, "FAL-521", conVapor && aguaCond <= 0.01);
  alarma(s, "TAH-521", (s.interno.tCondSal ?? tIn) > P.tAguaCondAlta);
}

/** Lo que puede condensar E-521 (kg/s) con el agua de torre que tiene y el vapor a tV. */
function capacidadCondensador(s: State, tV: number, fAc: number) {
  const aguaCond = s.interno.aguaCond ?? 0;
  if (aguaCond <= 0) return 0;
  const cw = aguaCond * CP.agua;
  const eps = 1 - Math.exp(-(P.uCond * P.aCond) / cw);
  return (eps * cw * Math.max(0, tV - tAguaTorre(s))) / hVap(fAc);
}

/** Temperatura de la masa de dos recipientes que no tienen camisa propia: tienden al ambiente (VE). */
export function ambiente(s: State, dt: number) {
  for (const id of ["HV-511", "HV-512", "D-524", "T-541", "C-552"] as const) {
    const r = s.rec[id];
    if (kg(r.m) > 0.01) r.T += ((P.tAmb - r.T) * dt) / 7200;
  }
}
