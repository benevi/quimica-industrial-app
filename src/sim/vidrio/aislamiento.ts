// Planta de vidrio (simulador v3): filtro-secador FN-551, centrífuga C-552 y envasado.
// Métodos de src/sim/reactor/v2/aislamiento.ts con parámetros nuevos (VE):
// - Filtración (Darcy simplificada): Q = Q₀·ΔP / (1 + m_torta/m½), más lenta con cristal fino.
// - Lavado por desplazamiento: cada kg de filtrado con lavado encima desplaza `lavadoEf` kg del líquido retenido.
// - Soplado con N₂: el retenido tiende a `retSoplado` kg por kg de cristal.
// - Secado: Q = U·A·(T_camisa − T); con humedad por encima de la crítica, el producto está en su temperatura de
//   ebullición a la presión del equipo y todo el calor evapora; por debajo, la velocidad cae con la humedad
//   (periodo decreciente) y el resto del calor sube la temperatura del producto.

import {
  capCalor, fraccionAceticoVapor, hVap, kg, litros, masaVacia, mezclar, sacarFraccion, sacarKg, sumar, tEbullicion,
} from "./materia";
import { P } from "./parametros";
import { activa, alarma, ap, nuevoEvento, pFN, sinCorriente } from "./nucleo";
import { producto } from "./productos";
import { COMPONENTES, SOLIDOS, type Masa, type State } from "./tipos";

const volatiles = (m: Masa) => m.acetico + m.agua;

/** Líquido libre = líquido total − retenido. */
export function libreDe(m: Masa, ret: Masa): Masa {
  const l = masaVacia();
  for (const c of COMPONENTES) if (!SOLIDOS.includes(c)) l[c] = Math.max(0, m[c] - ret[c]);
  return l;
}

function restar(a: Masa, b: Masa) {
  for (const c of COMPONENTES) a[c] = Math.max(0, a[c] - b[c]);
}

/** Sale `kgOut` de filtrado: del libre (desplazando retenido con eficacia ef) o, sin libre, del retenido. */
function filtrar(m: Masa, ret: Masa, kgOut: number, ef: number): Masa {
  const out = masaVacia();
  if (kgOut <= 0) return out;
  const libre = libreDe(m, ret);
  const kLibre = kg(libre);
  if (kLibre > 1e-6) {
    const k = Math.min(kgOut, kLibre);
    const desplazado = Math.min(kg(ret), k * ef);
    const deRet = sacarKg({ ...ret }, desplazado);
    const deLibre = sacarKg({ ...libre }, k - desplazado);
    sumar(out, deRet);
    sumar(out, deLibre);
    restar(ret, deRet);
    sumar(ret, sacarKg({ ...libre }, desplazado));
  } else sumar(out, sacarKg(ret, Math.min(kgOut, kg(ret))));
  restar(m, out);
  return out;
}

/** Satura los poros con líquido libre hasta `cap` kg. */
function saturar(m: Masa, ret: Masa, cap: number) {
  const falta = cap - kg(ret);
  if (falta <= 0) {
    if (falta < -1e-6) restar(ret, sacarKg({ ...ret }, -falta));
    return;
  }
  const libre = libreDe(m, ret);
  const k = Math.min(falta, kg(libre));
  if (k > 1e-9) sumar(ret, sacarKg(libre, k));
}

/** Pérdida por secado (LOD, % base húmeda) de una torta: el cristal es el producto del lote. */
export function lodTorta(m: Masa, ret: Masa) {
  const tot = m.aasS + m.pcmS + kg(ret);
  return tot > 0.01 ? (volatiles(ret) / tot) * 100 : 0;
}

export const lodFN = (s: State) => lodTorta(s.rec["FN-551"].m, s.fn.retenido);
export const libreFN = (s: State) => litros(libreDe(s.rec["FN-551"].m, s.fn.retenido));
export const libreCesta = (s: State) => litros(libreDe(s.rec["C-552"].m, s.cf.retenido));

/* ───────────────────────────── FN-551 ───────────────────────────── */

function filtroSecador(s: State, dt: number) {
  const f = s.fn;
  const rec = s.rec["FN-551"];
  const m = rec.m;
  const solido = m[producto(s).claves.prS];
  // Con cristal fino, o con la tela colmatada (avería), filtra mucho más despacio
  const fin = (f.finos ? P.fFinos : 1) * (activa(s, "telaColmatada") ? P.fTelaColmatada : 1);
  if (s.interno.finos && solido > 0) f.finos = true;
  saturar(m, f.retenido, P.retSat * solido);
  const libre = libreFN(s);
  s.interno.fnLibre = libre;
  // Filtración por la tela a T-541
  if (ap(s, "HV-551F") > 0.05) {
    const dP = pFN(s) - P.pAtm + (libre > 1 ? P.hidroFN : 0);
    if (dP > 0) {
      if (libre > 0.01) {
        const Q = Math.min(libre / dt, (P.q0FN * dP * fin * ap(s, "HV-551F")) / (1 + solido / P.mMitadFN));
        const rho = kg(libreDe(m, f.retenido)) / Math.max(1e-6, libre);
        const out = filtrar(m, f.retenido, Q * dt * rho, solido > 1 ? P.lavadoEf : 0);
        const L = litros(out);
        mezclar(s.rec["T-541"], out, rec.T);
        s.registros.aguasMadres += L;
        f.qFiltrado = L / dt;
        s.caudales["FN551-T541"] = (L / dt) * 3600;
      } else if (solido > 1 && kg(f.retenido) > P.retSoplado * solido) {
        // Soplado: el N₂ empuja el líquido de los poros hasta el retenido de soplado
        const exceso = kg(f.retenido) - P.retSoplado * solido;
        const k = Math.min(exceso, (exceso * Math.min(dP, 1.5) * dt) / P.tauSoplado / fin);
        const out = sacarKg(f.retenido, k);
        restar(m, out);
        mezclar(s.rec["T-541"], out, rec.T);
        s.registros.aguasMadres += litros(out);
        s.caudales["FN551-T541"] = (litros(out) / dt) * 3600;
        f.qFiltrado = litros(out) / dt;
      } else f.qFiltrado = 0;
    } else f.qFiltrado = 0;
  } else f.qFiltrado = 0;

  // Camisa de agua caliente (VE: la consigna se alcanza con una constante de 10 min)
  const tjObj = f.camisaOn && !sinCorriente(s) ? f.consignaCamisa : Math.min(f.tj, rec.T);
  f.tj += ((tjObj - f.tj) * dt) / P.tauCamisaFN;
  // Secado
  f.evaporado = 0;
  const vol = volatiles(f.retenido) + volatiles(libreDe(m, f.retenido));
  if (solido > 1) {
    const girando = f.palas && !sinCorriente(s);
    const U = girando && f.palasAbajo ? P.uFNAgitado : P.uFNQuieto;
    const ua = U * P.aFN;
    const C = capCalor(m) + P.cFN;
    const p = pFN(s);
    const tEb = vol > 0.01 ? tEbullicion(f.retenido, p) : Infinity;
    const X = vol / solido;
    let q = ua * (f.tj - rec.T);
    if (vol > 0.01 && Number.isFinite(tEb) && rec.T >= tEb - 0.5 && f.tj > tEb) {
      const fr = X > P.xCritica ? 1 : Math.max(0, (X - P.xEquilibrio) / (P.xCritica - P.xEquilibrio));
      const fAc = fraccionAceticoVapor(f.retenido, rec.T);
      const h = hVap(fAc);
      const qEv = ua * (f.tj - tEb) * fr;
      const ev = Math.min(volatiles(f.retenido), (qEv * dt) / h);
      if (ev > 0) {
        const vi = Math.min(f.retenido.acetico, ev * fAc);
        const va = Math.min(f.retenido.agua, ev - vi);
        f.retenido.acetico -= vi;
        f.retenido.agua -= va;
        m.acetico -= vi;
        m.agua -= va;
        f.evaporado = (vi + va) / dt;
        s.registros.salidaVenteo += vi + va;
        q -= ((vi + va) * h) / dt;
        if (s.registros.iniSecado === null && ap(s, "HV-551P") > 0.05) {
          s.registros.iniSecado = s.t;
          nuevoEvento(s, "Empieza el secado a vacío en el FN-551.");
        }
      }
    }
    rec.T += (q * dt) / C;
    if (vol > 0.01 && X > P.xCritica && Number.isFinite(tEb) && rec.T > tEb) rec.T = tEb;
    if (s.registros.iniSecado !== null) s.registros.tProductoMax = Math.max(s.registros.tProductoMax, rec.T);
  } else if (kg(m) > 0.1) {
    rec.T += ((f.tj - rec.T) * dt) / 1800;
  }
  alarma(s, "TAH-551", solido > 1 && rec.T > P.tProductoMax);
  alarma(s, "LAH-551", litros(m) > P.capFN * 0.9);
}

/* ───────────────────────────── C-552 ───────────────────────────── */

function centrifuga(s: State, dt: number) {
  const c = s.cf;
  const rec = s.rec["C-552"];
  const m = rec.m;
  const obj = sinCorriente(s) ? 0 : c.consigna;
  c.rpm += Math.max(-10 * dt, Math.min(10 * dt, obj - c.rpm));
  const solido = m[producto(s).claves.prS];
  const fin = s.interno.finos ? P.fFinos : 1;
  saturar(m, c.retenido, P.retSat * solido);
  const libre = libreCesta(s);
  if (c.rpm >= 300) {
    const g = (c.rpm / 800) ** 2;
    if (libre > 0.01) {
      const Q = Math.min(libre / dt, (P.qCesta * g * fin) / (1 + solido / P.mMitadCesta));
      const rho = kg(libreDe(m, c.retenido)) / Math.max(1e-6, libre);
      const out = filtrar(m, c.retenido, Q * dt * rho, solido > 1 ? P.lavadoEf : 0);
      mezclar(s.rec["T-541"], out, rec.T);
      s.registros.aguasMadres += litros(out);
      s.caudales["C552-T541"] = (litros(out) / dt) * 3600;
    } else if (solido > 1) {
      const objRet = P.retCesta * solido * (1000 / Math.max(c.rpm, 300)) ** 2 * (1 / fin);
      const exceso = kg(c.retenido) - Math.min(objRet, P.retSat * solido);
      if (exceso > 0) {
        const out = sacarKg(c.retenido, (exceso * dt) / P.tauCesta);
        restar(m, out);
        mezclar(s.rec["T-541"], out, rec.T);
        s.registros.aguasMadres += litros(out);
        s.caudales["C552-T541"] = (litros(out) / dt) * 3600;
      }
    }
  }
  if (libre > P.cestaLiquido) {
    if (!s.interno.cestaLlena) {
      nuevoEvento(s, `La cesta de C-552 tiene ${Math.round(libre)} L de líquido (máximo ${P.cestaLiquido}): vibra.`, "aviso");
    }
    s.interno.cestaLlena = 1;
    s.interno.cestaLlenaVeces = (s.interno.cestaLlenaVeces ?? 0) + (s.interno.cestaLlenaAntes ? 0 : 1);
    s.interno.cestaLlenaAntes = 1;
  } else s.interno.cestaLlenaAntes = 0;
  // Rasqueteo: la torta escurrida cae al FN-551
  if (c.rasqueteoFin !== null && s.t >= c.rasqueteoFin) {
    c.rasqueteoFin = null;
    const fr = solido > P.talonCesta ? (solido - P.talonCesta) / solido : 0;
    const torta = sacarFraccion(m, fr);
    const ret = sacarFraccion(c.retenido, fr);
    mezclar(s.rec["FN-551"], torta, rec.T);
    sumar(s.fn.retenido, ret);
    c.cargas++;
    s.caudales["C552-FN551"] = kg(torta);
    nuevoEvento(s, `Rasqueteo de la carga ${c.cargas}: ${Math.round(torta[producto(s).claves.prS])} kg de cristal al FN-551.`);
  }
}

/** Un paso del aislamiento. */
export function aislamiento(s: State, dt: number) {
  filtroSecador(s, dt);
  centrifuga(s, dt);
}

/** Termina un bidón: saca hasta 50 kg de producto del FN-551 (deja el talón). */
export function llenarBidon(s: State) {
  const m = s.rec["FN-551"].m;
  const { mp, mpS, prS } = producto(s).claves;
  const total = m[prS] + kg(s.fn.retenido);
  const disp = Math.max(0, total - P.talonFN);
  const k = Math.min(P.bidon, disp);
  if (k <= 0) return 0;
  const fr = k / total;
  const sale = sacarFraccion(m, fr);
  sacarFraccion(s.fn.retenido, fr); // el retenido sale con el producto (ya está contado en `m`)
  const kgSale = kg(sale);
  s.registros.salicilicoEnvasado += sale[mp] + sale[mpS];
  s.envasado.bidones.push(Math.round(kgSale * 10) / 10);
  s.envasado.kg += kgSale;
  s.fn.descargado += kgSale;
  s.registros.envasadoKg = s.envasado.kg;
  s.registros.bidones = s.envasado.bidones.length;
  s.caudales["FN551-ENVASADO"] = kgSale;
  return kgSale;
}
