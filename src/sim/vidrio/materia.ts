// Planta de vidrio (simulador v3): masa por componentes, volumen, calor, presión de vapor (Raoult) y solubilidad.

import { P, pSatAgua, pSatIPA, solubilidad } from "./parametros";
import { COMPONENTES, type Componente, type Masa } from "./tipos";

/** Densidad de cada componente (kg/L). IPA 0,785 a 20 °C (Engineering ToolBox); el resto VE. */
export const RHO: Record<Componente, number> = {
  ipa: 0.785, agua: 1.0, ax31s: 1.3, ax31: 1.2, b32: 1.1, ax33: 1.25, ax33s: 1.3, sal: 1.6,
};

/** Calor específico (J/(kg·K)). IPA 3,0 kJ/(kg·K): media de 21 a 81 °C, 180,3 J/(mol·K) (NIST); agua 4,18 (NIST); resto VE. */
export const CP: Record<Componente, number> = {
  ipa: 3000, agua: 4180, ax31s: 1500, ax31: 1500, b32: 2000, ax33: 1500, ax33s: 1500, sal: 1000,
};

/** Masa molar (kg/mol) para Raoult: IPA (NIST) y agua; el resto, VE (no volátiles). */
const MM: Record<Componente, number> = {
  ipa: P.mmIPA, agua: P.mmAgua, ax31s: P.mmAX31, ax31: P.mmAX31, b32: P.mmB32, ax33: P.mmAX33, ax33s: P.mmAX33, sal: P.mmSal,
};

export const masaVacia = (): Masa => ({ ipa: 0, agua: 0, ax31s: 0, ax31: 0, b32: 0, ax33: 0, ax33s: 0, sal: 0 });

export function masa(p: Partial<Masa>): Masa {
  return { ...masaVacia(), ...p };
}

export function kg(m: Masa) {
  return m.ipa + m.agua + m.ax31s + m.ax31 + m.b32 + m.ax33 + m.ax33s + m.sal;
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
  return { ...m, ax31s: 0, ax33s: 0 };
}

export const solidos = (m: Masa) => m.ax31s + m.ax33s;

/** Mezcla un recipiente con lo que entra (masa y temperatura) conservando la energía. */
export function mezclar(dest: { m: Masa; T: number }, entra: Masa, T: number, cExtra = 0) {
  const c1 = capCalor(dest.m) + (kg(dest.m) > 0.5 ? cExtra : 0);
  const c2 = capCalor(entra);
  if (c1 + c2 > 0) dest.T = (c1 * dest.T + c2 * T) / (c1 + c2);
  sumar(dest.m, entra);
}

/** Fracciones molares del IPA y del agua en el líquido (los solutos cuentan como no volátiles). */
export function fraccionesMolares(m: Masa) {
  let n = 0;
  for (const c of COMPONENTES) if (c !== "ax31s" && c !== "ax33s") n += m[c] / MM[c];
  if (n <= 1e-9) return { xIPA: 0, xAgua: 0 };
  return { xIPA: m.ipa / P.mmIPA / n, xAgua: m.agua / P.mmAgua / n };
}

/** Presión de vapor de la mezcla (bar), Raoult ideal (el IPA y el agua no son ideales: simplificación). */
export function pVapor(m: Masa, T: number) {
  const { xIPA, xAgua } = fraccionesMolares(m);
  return xIPA * pSatIPA(T) + xAgua * pSatAgua(T);
}

/** Temperatura de ebullición de la mezcla a la presión p (bar a). Infinity si no hay volátiles. */
export function tEbullicion(m: Masa, p: number) {
  const { xIPA, xAgua } = fraccionesMolares(m);
  if (xIPA + xAgua < 1e-6) return Infinity;
  let lo = -20;
  let hi = 200;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (xIPA * pSatIPA(mid) + xAgua * pSatAgua(mid) > p) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}

/** Fracción en masa de IPA en el vapor que sale de la mezcla a T. */
export function fraccionIPAVapor(m: Masa, T: number) {
  const { xIPA, xAgua } = fraccionesMolares(m);
  const pi = xIPA * pSatIPA(T) * P.mmIPA;
  const pa = xAgua * pSatAgua(T) * P.mmAgua;
  return pi + pa > 0 ? pi / (pi + pa) : 1;
}

/** Calor latente de la mezcla de vapor (J/kg). */
export const hVap = (fIPA: number) => fIPA * P.hVapIPA + (1 - fIPA) * P.hVapAgua;

/** Disolvente (IPA + agua, kg) y fracción de agua del disolvente. */
export function disolvente(m: Masa) {
  const d = m.ipa + m.agua;
  return { d, w: d > 0 ? m.agua / d : 0 };
}

/** Sobresaturación relativa del AX-33: c/S − 1. */
export function sobresaturacion(m: Masa, T: number) {
  const { d, w } = disolvente(m);
  if (d < 1) return 0;
  return m.ax33 / d / solubilidad(T, w) - 1;
}

/** Cuántos kg de AX-33 caben disueltos. */
export function ax33Soluble(m: Masa, T: number) {
  const { d, w } = disolvente(m);
  return d * solubilidad(T, w);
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
