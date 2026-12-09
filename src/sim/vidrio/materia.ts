// Planta de vidrio (simulador v3): masa por componentes, volumen, calor, presión de vapor (Raoult) y solubilidad.

import { P, pSatAcetico, pSatAgua, solubilidad, solubilidadAmf, solubilidadPcm } from "./parametros";
import { COMPONENTES, SOLIDOS, type Componente, type Masa, type ProductoId } from "./tipos";

/** Densidad de cada componente (kg/L). Ácido acético 1,049 y anhídrido 1,082 a 20 °C (buscador); cristal de paracetamol
 * 1,3 (ICSC 1330, leído) y 4-aminofenol 1,29 (buscador); el resto VE. */
export const RHO: Record<Componente, number> = {
  acetico: 1.049, agua: 1.0, salicilicoS: 1.44, salicilico: 1.25, anhidrido: 1.082, aas: 1.25, aasS: 1.4,
  aminofenolS: 1.29, aminofenol: 1.2, pcm: 1.2, pcmS: 1.3,
};

/** Calor específico (J/(kg·K)). Ácido acético 123,1 J/(mol·K) y anhídrido 168,2 J/(mol·K) (NIST, leído; recalculados
 * a 2050 y 1648 J/(kg·K)); agua 4,18 (NIST); los sólidos y solutos, VE. */
export const CP: Record<Componente, number> = {
  acetico: 2050, agua: 4180, salicilicoS: 1150, salicilico: 1150, anhidrido: 1648, aas: 1200, aasS: 1200,
  aminofenolS: 1200, aminofenol: 1200, pcm: 1200, pcmS: 1200,
};

/** Masa molar (kg/mol) para Raoult (IUPAC, recalculadas). */
const MM: Record<Componente, number> = {
  acetico: P.mmAcetico, agua: P.mmAgua, salicilicoS: P.mmSalicilico, salicilico: P.mmSalicilico, anhidrido: P.mmAnhidrido,
  aas: P.mmAAS, aasS: P.mmAAS, aminofenolS: P.mmAminofenol, aminofenol: P.mmAminofenol, pcm: P.mmParacetamol,
  pcmS: P.mmParacetamol,
};

export const masaVacia = (): Masa => ({
  acetico: 0, agua: 0, salicilicoS: 0, salicilico: 0, anhidrido: 0, aas: 0, aasS: 0, aminofenolS: 0, aminofenol: 0, pcm: 0,
  pcmS: 0,
});

export function masa(p: Partial<Masa>): Masa {
  return { ...masaVacia(), ...p };
}

export function kg(m: Masa) {
  let k = 0;
  for (const c of COMPONENTES) k += m[c];
  return k;
}

export function litros(m: Masa) {
  let v = 0;
  for (const c of COMPONENTES) v += m[c] / RHO[c];
  return v;
}

export function capCalor(m: Masa) {
  let c = 0;
  for (const k of COMPONENTES) c += m[k] * CP[k];
  return c;
}

/** Suma b × f a a. */
export function sumar(a: Masa, b: Masa, f = 1) {
  for (const c of COMPONENTES) a[c] += b[c] * f;
}

/** Saca la fracción f de m (con su composición) y la devuelve. */
export function sacarFraccion(m: Masa, f: number): Masa {
  const out = masaVacia();
  const ff = Math.max(0, Math.min(1, f));
  for (const c of COMPONENTES) {
    out[c] = m[c] * ff;
    m[c] -= out[c];
    if (m[c] < 1e-12) m[c] = 0;
  }
  return out;
}

/** Saca `L` litros de una mezcla con su composición. */
export function sacarLitros(m: Masa, L: number): Masa {
  const v = litros(m);
  if (v <= 1e-9 || L <= 0) return masaVacia();
  return sacarFraccion(m, L / v);
}

/** Saca `k` kg de una mezcla con su composición. */
export function sacarKg(m: Masa, k: number): Masa {
  const t = kg(m);
  if (t <= 1e-9 || k <= 0) return masaVacia();
  return sacarFraccion(m, k / t);
}

/** Líquido de una mezcla: todo menos los sólidos. */
export function liquidoDe(m: Masa): Masa {
  const l = { ...m };
  for (const c of SOLIDOS) l[c] = 0;
  return l;
}

export const solidos = (m: Masa) => m.salicilicoS + m.aasS + m.aminofenolS + m.pcmS;

/** Mezcla un recipiente con lo que entra (masa y temperatura) conservando la energía. */
export function mezclar(dest: { m: Masa; T: number }, entra: Masa, T: number, cExtra = 0) {
  const c1 = capCalor(dest.m) + (kg(dest.m) > 0.5 ? cExtra : 0);
  const c2 = capCalor(entra);
  if (c1 + c2 > 0) dest.T = (c1 * dest.T + c2 * T) / (c1 + c2);
  sumar(dest.m, entra);
}

/** Fracciones molares del ácido acético y del agua en el líquido (el resto cuenta como no volátil: el anhídrido, que
 * hierve a unos 140 °C, también; simplificación). */
export function fraccionesMolares(m: Masa) {
  let n = 0;
  for (const c of COMPONENTES) if (!SOLIDOS.includes(c)) n += m[c] / MM[c];
  if (n <= 1e-9) return { xAc: 0, xAgua: 0 };
  return { xAc: m.acetico / P.mmAcetico / n, xAgua: m.agua / P.mmAgua / n };
}

/** Presión de vapor de la mezcla (bar), Raoult ideal (el ácido acético con agua no es ideal y su vapor forma dímeros:
 * simplificación). */
export function pVapor(m: Masa, T: number) {
  const { xAc, xAgua } = fraccionesMolares(m);
  return xAc * pSatAcetico(T) + xAgua * pSatAgua(T);
}

/** Temperatura de ebullición de la mezcla a la presión p (bar a). Infinity si no hay volátiles. */
export function tEbullicion(m: Masa, p: number) {
  const { xAc, xAgua } = fraccionesMolares(m);
  if (xAc + xAgua < 1e-6) return Infinity;
  let lo = -20;
  let hi = 250;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (xAc * pSatAcetico(mid) + xAgua * pSatAgua(mid) > p) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/** Fracción en masa de ácido acético en el vapor que sale de la mezcla a T. */
export function fraccionAceticoVapor(m: Masa, T: number) {
  const { xAc, xAgua } = fraccionesMolares(m);
  const pi = xAc * pSatAcetico(T) * P.mmAcetico;
  const pa = xAgua * pSatAgua(T) * P.mmAgua;
  return pi + pa > 0 ? pi / (pi + pa) : 1;
}

/** Calor latente de la mezcla de vapor (J/kg). */
export const hVap = (fAc: number) => fAc * P.hVapAcetico + (1 - fAc) * P.hVapAgua;

/** Disolvente (ácido acético + agua, kg) y fracción de agua del disolvente. */
export function disolvente(m: Masa) {
  const d = m.acetico + m.agua;
  return { d, w: d > 0 ? m.agua / d : 0 };
}

/** Solubilidad del producto (kg por kg de disolvente). */
const solProducto = (prod: ProductoId, T: number, w: number) => (prod === "paracetamol" ? solubilidadPcm(T) : solubilidad(T, w));

/** Sobresaturación relativa del producto disuelto (AAS o paracetamol): c/S − 1. */
export function sobresaturacion(m: Masa, T: number, prod: ProductoId = "aas") {
  const { d, w } = disolvente(m);
  if (d < 1) return 0;
  return (prod === "paracetamol" ? m.pcm : m.aas) / d / solProducto(prod, T, w) - 1;
}

/** Cuántos kg de producto caben disueltos. */
export function productoSoluble(m: Masa, T: number, prod: ProductoId = "aas") {
  const { d, w } = disolvente(m);
  return d * solProducto(prod, T, w);
}

/** Cuántos kg de materia prima caben disueltos: el ácido salicílico, una fracción de lo que cabe de AAS (VE); el
 * 4-aminofenol, su solubilidad en agua. */
export function mpSoluble(m: Masa, T: number, prod: ProductoId = "aas") {
  if (prod === "paracetamol") {
    return disolvente(m).d * solubilidadAmf(T);
  }
  return productoSoluble(m, T, "aas") * P.solSalF;
}

export const redondea = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d;
export const fmt = (n: number, d = 1) => n.toFixed(d).replace(".", ",");
/** «hh:mm» de planta (el lote empieza a las 06:00). */
export function fmtHora(t: number) {
  const s = Math.floor((t + P.hora0) % 86400);
  const h = Math.floor(s / 3600);
  const mi = Math.floor((s % 3600) / 60);
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
}
