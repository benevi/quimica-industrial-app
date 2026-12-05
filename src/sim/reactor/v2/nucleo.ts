// Reactor R-204 v2: núcleo compartido por el motor (parámetros, masa y volumen, fases, gases, alarmas y eventos).
// docs/plan/reactor-v2.md, apartados 3.2–3.6. Lo importan model.ts, fisica.ts, control.ts, seguridad.ts y averias.ts;
// este archivo no importa ninguno de ellos (así no hay importaciones circulares).
//
// Proceso, producto y equipos son ficticios. «VE» = valor de ejemplo; el origen de cada número está en el documento.
// Los números que vienen del simulador de hoy (src/sim/reactor/model.ts) se citan como «v1».

import { ALARMAS, RECIPIENTES } from "./planta";
import {
  COMPONENTES,
  type AlarmDef, type AlarmId, type Componente, type EventoPausa, type Fault, type Masa, type RecipienteId, type State,
  type ValvulaId,
} from "./tipos";

/* ───────────────────────────── Parámetros ───────────────────────────── */

export const P2 = {
  pAtm: 1.01325, // bar a
  R: 8.314,
  g: 9.81,
  carrera: 25, // %/s: carrera de 4 s de las XV (VE)
  discrepancia: 10, // s sin llegar al final de carrera esperado (VE)
  campo: 60, // s de planta por acción de campo en modo realista (VE)
  // Recipiente (v1)
  volTotalR: 6.5, // m³ de gas + líquido del R-204
  volFondoR: 0.47, // m³ del fondo abombado
  areaFondoR: 2.8, // m² de camisa en el fondo
  alturaCamisa: 1.6, // m
  diametroR: 1.8, // m
  volMin: 500, // L de volumen mínimo de agitación
  // Calor (v1, `reactor-a-fondo`)
  U0: 300, // W/(m²·K) a 90 rpm
  rpmRef: 90,
  rpmMax: 120,
  UAperdidas: 15, // W/K al ambiente
  tAmb: 20, // °C
  // Camisa monofluido con TCU (3.4)
  circNominal: 8, // kg/s de la TCU (VE)
  mcpCirc: 8 * 2000, // W/K: 8 kg/s × 2 kJ/(kg·K) del fluido térmico (VE)
  cJacket: 0.6e6, // J/K del fluido de la camisa y su circuito (v1)
  qCalorMax: 60e3, // W (v1)
  tJacketMax: 140, // °C (v1)
  UAagua: 700, // W/K del intercambiador de agua de torre (v1)
  UAglicol: 2000, // W/K del intercambiador de glicol (VE, 3.10)
  tAguaTorre: 15, // °C (v1)
  tGlicol: -10, // °C (v1)
  cambioMedio: 180, // s que tarda cambiar de medio de frío (VE, 3.4)
  frioCambiando: 0.3, // fracción del frío mientras cambia el medio (VE)
  circMin: 2, // kg/s: FSL de FI-204J e I-12
  // Propiedades
  hVap: 360e3, // J/kg del tolueno cerca de su ebullición (v1)
  mmTol: 0.09214, // kg/mol
  mmSoluto: 0.25, // kg/mol de B, AX-22 e impureza para Raoult (v1)
  antTol: { A: 6.95464, B: 1344.8, C: 219.482 }, // mmHg, °C (v1): 110,6 °C a 760 mmHg
  antAgua: { A: 8.07131, B: 1730.63, C: 233.426 }, // mmHg, °C (`destilacion-a-fondo`)
  solubAguaTol: 0.0005, // fracción en masa de agua que se disuelve en el tolueno (VE)
  gotasOrg: 0.01, // kg de agua en gotas finas que no decantan por kg de tolueno (VE: con los 2311 kg de tolueno del lote,
  // unos 23 kg; más los 1,2 kg disueltos, los «unos 25 kg» que el apartado 3.7 da para el secado azeotrópico)
  kReparto: 0.05, // reparto del HX orgánica/acuosa (VE, 3.3)
  // Reacción (v1): AX-21 + B → AX-22 + HX
  kRef: 0.1 / 60, // s⁻¹ a 70 °C
  tRef: 70,
  ea: 90e3, // J/mol
  dHr: 250e3, // J/kg de B
  selImp: 0.001,
  selImpEscala: 6,
  ax21PorB: 0.4, // kg de AX-21 que consume (y kg de HX que da) cada kg de B (1.1: 100/250)
  // Neutralización del HA con bicarbonato (3.3): HA + NaHCO₃ → NaA + CO₂ + H₂O
  mmHA: 0.06, mmBic: 0.084, mmSal: 0.082, mmAgua: 0.018, // kg/mol (60 VE; 84; 82 = 60 − 1 + 23; 18)
  sinAgitarNeut: 0.05, // sin agitación, la neutralización va al 5 % de la velocidad con agitación (VE, 3.3)
  espumaCO2: 0.5, // mol/s de CO₂ por encima del cual hay espuma (VE, 3.3)
  // Condensador y gases (v1)
  UAcond: 1670, // W/K
  tAguaCond: 15, // °C
  inundaCond: 60, // s sin salida del condensado hasta perder superficie (VE, 3.7)
  flujoN2: 2.0, // mol/s con XV-204N abierta (v1)
  flujoN2Pic: 1.0, // mol/s del PIC-204 en modo presión (v1: la mitad)
  sangradoN2: 0.2, // mol/s de sangrado de N₂ del PIC-204 en modo vacío (VE)
  bombaVacio: 0.05, // m³/s (180 m³/h)
  pUltimoVacio: 0.15, // bar a
  fugaAire: 0.04, // mol/s (avería vacio)
  ventMax: 0.6, // mol/s por la línea de venteo
  psvTarado: 3.0,
  discoRotura: 3.0,
  pN2Red: 4.0, // bar g
  // Trasvases (3.2, 3.8, 3.8 bis)
  cvFondo: 1.1, // L/(s·m^½) de la salida de fondo del R-204 (VE)
  zT207: 2.0, // m de T-207 (y T-209) por debajo del fondo del R-204 (VE)
  zS206: 1.0, // m de la entrada de S-206 por debajo del fondo del R-204 (VE)
  cvBola: 0.6, // L/(s·m^½) de la salida de S-206 (VE)
  zBola: 1.5, // m de T-207 por debajo de S-206 (VE)
  qAP: 80 / 60, // L/s de la red de agua purificada a HT-212 (VE)
  qP208: 100 / 60, // L/s (VE)
  qP209: 150 / 60, // L/s (VE)
  qP210: 150 / 60, // L/s (v1)
  feedMax: 1200, // kg/h de P-205 (v1)
  // Fases (3.3, 3.8 bis)
  tauR: 5 * 60, // s del reposo en el reactor (VE)
  tauREmulsion: 25 * 60, // s (VE)
  tauS: 3 * 60, // s del reposo en la bola S-206 (VE)
  capa: 15, // L de capa intermedia (VE)
  capaEmulsion: 80, // L (VE)
  aalFraccion: 0.2, // AAL-204C/206C: conductividad por debajo del 20 % de la de partida (VE)
  turnos: [8 * 3600, 16 * 3600], // 14:00 y 22:00
  // Fase 3: cabeza, secado y concentración (3.7)
  tAz: 84.4, // °C del azeótropo tolueno-agua a 1013 mbar (`destilacion-a-fondo`)
  hVapAgua: 2256e3, // J/kg (`destilacion-a-fondo`, Kuphaldt: 539,1 cal/g)
  aguaEnVapor: 0.2, // fracción en masa de agua en el vapor del azeótropo (`destilacion-a-fondo`)
  wRef: 5, // kg: escala de w/(w + 5) del secado (3.7)
  volS204: 160, // L de líquido en S-204 a partir de los que rebosa al reactor (VE; bola de 200 L)
  reboseAguaS204: 60, // L de agua en S-204 con los que el agua llega al rebose (3.7)
  qPurgaS204: 20 / 60, // L/s de la purga de S-204 a T-207 (VE)
  purgaAutoAbre: 40, // L (3.7)
  purgaAutoCierra: 5, // L (3.7)
  tCondensado: 30, // °C del condensado (VE)
  flashTau: 30, // s en que sale el vapor de golpe si la masa queda por encima de su ebullición (3.7)
  espumaDT: 5, // °C por encima de la ebullición a partir de los que puede haber espuma (VE; el documento decía 6, pero
  // entonces bajar de 400 a 200 mbar de golpe quedaba justo en el límite: con 5, los escalones de 50 mbar, que dejan
  // unos 4 °C, no hacen espuma y el salto de golpe, unos 6 °C, sí)
  espumaKgH: 200, // kg/h de vapor de golpe que el cuello no deja pasar sin espuma (VE, 3.7)
  arrastreEspuma: 0.02, // fracción de lo que sube que es masa con producto (VE, 3.7)
  // Fase 4: cristalización, descarga y limpieza (3.9, 3.10)
  solA: 20, solB: 19, // S(T) = 20 × e^(T/19) g de AX-22 por L de tolueno (VE, 3.10)
  metaestable: 8, // °C por debajo de la saturación para la nucleación espontánea (VE)
  paredConc: 5, // °C que la pared y la superficie que se evapora van por debajo de la masa al concentrar (VE)
  kCrec: 0.015, // s⁻¹·kg^(−2/3) del crecimiento (VE: la sobresaturación de la rampa de la hoja no pasa del 15 %)
  kDisol: 0.01, // s⁻¹ de la disolución de cristales por debajo de la saturación (VE)
  nucleacionSeg: 120, // s en que cristaliza el 40 % de lo sobresaturado en la nucleación espontánea (3.10)
  hCrist: 120e3, // J/kg (VE)
  costraDT: 15, // °C camisa-masa en la cristalización (VE, `cristalizacion-a-fondo`)
  costraKg: 10, // kg pegados a la pared por la costra (VE)
  qP207: 100 / 60, // L/s (VE)
  sedimentaSeg: 120, // s en que se van al fondo los cristales sin agitar (VE, 3.9)
  compacta: 0.002, // s⁻¹ con que el cristal sedimentado se compacta en el fondo (VE)
  aclaraSeg: 120, // s de la constante con que el aclarado por la bola de lavado arrastra lo del fondo (VE)
  qC215: 200 / 60, mC215: 600, // L/s y kg de la centrífuga (3.9, VE)
  qFN210: 120 / 60, mFN210: 200, // L/s a 1 bar de diferencia de presión y kg de torta que lo reducen a la mitad (3.9 y 14.2, VE)
  // Cambio n.º 5 (apartado 14): filtro-secador FN-210, centrífuga C-215 y envasado. Todo VE salvo lo que se dice.
  fnHidro: 0.1, // bar de columna de líquido sobre la placa que empuja el filtrado aunque no haya N₂ (VE)
  fnPN2: 1.0, // bar g de PCV-210 para filtrar y soplar (VE; el Nutsche FD-401 usa 0,5–1,5)
  fnPsv: 2.0, // bar g de PSV-210 (VE)
  fnTauGas: 20, // s de la constante con que el N₂ o el venteo llevan la cabeza a su presión (VE)
  fnTauVacio: 120, // s de la constante de P-211 (VE)
  fnPVacio: 0.03, // bar a: 30 mbar abs de P-211 con el equipo estanco (VE)
  fnPVacioFuga: 0.4, // bar a con la avería vacioSecado (entra aire por la junta de la tapa) (VE)
  fnFugaO2: 0.004, // %/s de O₂ que sube con la avería vacioSecado: pasa del 2 % antes de que salte PVH-210 y, roto el vacío con N₂, vuelve a menos del 2 % (VE)
  retSat: 0.4, // kg de líquido por kg de cristal en la torta saturada (base húmeda 29 %) (VE)
  retSoplado: 0.12, // kg/kg a los que tiende el soplado con N₂ (base húmeda 11 %) (VE)
  tauSoplado: 900, // s de la constante del escurrido con 1 bar de N₂ (VE)
  lavadoEf: 0.9, // fracción de las aguas madres retenidas que desplaza un volumen de lavado igual al retenido (VE)
  lavadoEfGrietas: 0.3, // la misma con la torta agrietada: el lavado se va por las grietas (VE, `filtros-a-fondo`)
  grietasSeg: 120, // s soplando con la torta descubierta antes de lavar a partir de los que se agrieta (VE)
  fnAreaCamisa: 6, // m² de camisa en pared y fondo del FN-210 (VE)
  fnUQuieta: 15, // W/(m²·K) de la torta sin agitar (VE)
  fnUAgitada: 35, // W/(m²·K) con las palas dentro girando (VE)
  fnCAcero: 2500 * 500, // J/K de las partes de acero que se calientan con el producto (2500 kg × 500 J/(kg·K)) (VE)
  fnTauCamisa: 600, // s de la constante de la camisa del FN-210 (VE)
  xCritica: 0.2, // kg/kg: humedad crítica; la torta soplada ya está por debajo: todo el secado es periodo decreciente (VE, `secado-a-fondo`)
  xEquilibrio: 0.0005, // kg/kg: humedad de equilibrio (VE)
  pastosa: 15, // % de LOD por encima del cual agitar hace bolas (VE)
  aglomeradosF: 0.6, // factor del periodo decreciente con bolas (VE)
  descargaFN: 6 / 60, // kg/s de producto por XV-210D con las palas bajando y girando (VE)
  talonFN: 4, // kg que quedan sobre la tela (talón) (VE)
  palasVel: 1, // %/s de la elevación de las palas (VE)
  mPalasRpm: 8, // rpm de M-210 (VE)
  lodLab: 20 * 60, // s del resultado de la pérdida por secado (VE)
  qC215Max: 250 / 60, // L/s que escurre la cesta vacía a 1000 rpm (VE)
  mC215Mitad: 300, // kg de torta que reducen a la mitad el escurrido de la cesta (VE)
  retC215: 0.1, // kg/kg que quedan en la torta escurrida a 1000 rpm (VE)
  tauC215: 60, // s del escurrido de la torta en la cesta a 1000 rpm (VE)
  aceleraC215: 10, // rpm/s del variador de M-215 (VE)
  rasqueteoSeg: 120, // s del ciclo de la rasqueta (VE)
  talonC215: 3, // kg de talón en la cesta tras rasquetear (VE)
  finosTela: 0.05, // fracción del cristal que entra en la cesta que pasa al filtrado con la tela rota (VE)
  bidonKg: 50, bidonMax: 60, // kg netos de la hoja y capacidad del bidón (VE)
  bigbagMax: 600, // kg (VE)
  errorBascula: 0.04, // la báscula descalibrada marca un 4 % de menos (VE)
} as const;

/** Solubilidad del AX-22 en tolueno, g/L (VE, 3.10). */
export const solubilidad = (T: number) => P2.solA * Math.exp(T / P2.solB);

/** Temperatura de saturación para una concentración en g/L de tolueno. */
export const tSaturacion = (gL: number) => P2.solB * Math.log(Math.max(gL, 1e-6) / P2.solA);

/**
 * Densidad de cada componente, kg/L. Tolueno 0,87 (`densidad-a-fondo`). AX-21 y HA van a 0,87 para que la solución de
 * la lección (2610 kg) ocupe 3000 L, como en v1 y en `reactor-a-fondo`; B, AX-22, impureza y HX a 1,1 como B en v1;
 * el resto VE. Volumen = Σ m/ρ.
 */
export const RHO: Record<Componente, number> = {
  tol: 0.87, ax21: 0.87, b: 1.1, ax22: 1.1, ax22s: 1.3, imp: 1.1, hx: 1.1, ha: 0.87, agua: 1.0, bic: 2.2, sal: 2.0,
  semilla: 1.3,
};

/** Calor específico, J/(kg·K): solución 1700 y B 2000 (v1, `reactor-a-fondo`); agua 4180; sales 1000 (VE). */
export const CP: Record<Componente, number> = {
  tol: 1700, ax21: 1700, ha: 1700, b: 2000, ax22: 2000, ax22s: 2000, imp: 2000, hx: 2000, agua: 4180, bic: 1000,
  sal: 1000, semilla: 2000,
};

/* ───────────────────────────── Masa y volumen ───────────────────────────── */

export function masaVacia(): Masa {
  return { tol: 0, ax21: 0, b: 0, ax22: 0, ax22s: 0, imp: 0, hx: 0, ha: 0, agua: 0, bic: 0, sal: 0, semilla: 0 };
}

export function masa(parcial: Partial<Masa>): Masa {
  return { ...masaVacia(), ...parcial };
}

export const kgTotal = (m: Masa) =>
  m.tol + m.ax21 + m.b + m.ax22 + m.ax22s + m.imp + m.hx + m.ha + m.agua + m.bic + m.sal + m.semilla;

/** Volumen de líquido (y sólido) en litros. */
export const litros = (m: Masa) =>
  (m.tol + m.ax21 + m.ha) / 0.87 + (m.b + m.ax22 + m.imp + m.hx) / 1.1 + (m.ax22s + m.semilla) / 1.3 + m.agua +
  m.bic / 2.2 + m.sal / 2.0;

/** Capacidad calorífica total, J/K. */
export const capCalor = (m: Masa) => COMPONENTES.reduce((a, c) => a + m[c] * CP[c], 0);

export const volumen = (s: State, id: RecipienteId) => litros(s.recipientes[id].m);

export const nivelPct = (s: State, id: RecipienteId) => (volumen(s, id) / RECIPIENTES[id].capacidadL) * 100;

/** Suma `b` en `a` (kg por componente). */
export function sumar(a: Masa, b: Masa, f = 1) {
  for (const c of COMPONENTES) a[c] += b[c] * f;
}

/** Quita a `m` la fracción `f` de cada componente y la devuelve. */
export function quitarFraccion(m: Masa, f: number): Masa {
  const x = Math.min(1, Math.max(0, f));
  const out = masaVacia();
  for (const c of COMPONENTES) {
    out[c] = m[c] * x;
    m[c] -= out[c];
    if (m[c] < 1e-9) m[c] = 0;
  }
  return out;
}

/** Añade masa a un recipiente mezclando la temperatura por capacidad calorífica. */
export function anadir(s: State, id: RecipienteId, m: Masa, T: number) {
  const r = s.recipientes[id];
  const c0 = capCalor(r.m);
  const c1 = capCalor(m);
  if (c0 + c1 > 0) r.T = (c0 * r.T + c1 * T) / (c0 + c1);
  sumar(r.m, m);
}

/** Pasa `L` litros de un recipiente homogéneo a otro. Devuelve la masa que pasó. */
export function trasvasar(s: State, de: RecipienteId, a: RecipienteId, L: number): Masa {
  const v = volumen(s, de);
  if (v <= 1e-6 || L <= 0) return masaVacia();
  const m = quitarFraccion(s.recipientes[de].m, L / v);
  anadir(s, a, m, s.recipientes[de].T);
  return m;
}

/** Composición de la solución de AX-21 (1.1): por kilo, 288/2610 de AX-21, 10,4/2610 de HA y el resto tolueno. */
export function solucionAX21(kg: number): Masa {
  return masa({ ax21: (kg * 288) / 2610, ha: (kg * 10.4) / 2610, tol: (kg * 2311.6) / 2610 });
}

/** Solución de bicarbonato sódico al 5 % (1.1). */
export const bicarbonato = (kg: number) => masa({ bic: kg * 0.05, agua: kg * 0.95 });

/* ───────────────────────────── Fases ───────────────────────────── */

/** Agua que la orgánica retiene sin separarse: la disuelta (0,05 %) y las gotas finas que no decantan (VE). */
export const aguaRetenida = (m: Masa, gotas = true) => Math.min(m.agua, m.tol * (P2.solubAguaTol + (gotas ? P2.gotasOrg : 0)));

/** Agua libre (fase acuosa aparte). `gotas` = false en el condensado limpio de S-204 y D-204, que no las tiene. */
export const aguaLibre = (m: Masa, gotas = true) => m.agua - aguaRetenida(m, gotas);

/**
 * Reparto en dos fases (3.3): el agua por encima de su solubilidad en el tolueno, las sales y el bicarbonato van a la
 * acuosa; el HX se reparte con K = 0,05 (fracción que queda en la orgánica = 1 / (1 + V_acuosa / (K × V_orgánica)),
 * `extraccion-a-fondo`); lo demás, a la orgánica.
 */
export function reparto(m: Masa, gotas = true) {
  const aguaDisuelta = aguaRetenida(m, gotas);
  const libre = m.agua - aguaDisuelta;
  const orgSinHx = m.tol + m.ax21 + m.b + m.ax22 + m.imp + m.ha + aguaDisuelta;
  const vOrg = orgSinHx / 0.87;
  const vAq0 = libre + m.bic / RHO.bic + m.sal / RHO.sal;
  const fracOrgHx = libre > 0.5 ? 1 / (1 + vAq0 / (P2.kReparto * Math.max(vOrg, 1))) : 1;
  const hxOrg = m.hx * fracOrgHx;
  const hxAq = m.hx - hxOrg;
  const dosFases = libre > 0.5;
  const acuosaKg = dosFases ? libre + m.bic + m.sal + hxAq : 0;
  const acuosaL = dosFases ? vAq0 + hxAq / RHO.hx : 0;
  const organicaKg = orgSinHx + hxOrg + (dosFases ? 0 : libre + m.bic + m.sal + hxAq);
  const organicaL = litros(m) - acuosaL - (m.ax22s + m.semilla) / RHO.ax22s;
  return { aguaLibre: libre, acuosaKg, acuosaL, organicaKg, organicaL: Math.max(0, organicaL), hxAq, hxOrg };
}

/** Separa la masa en fase acuosa y fase orgánica (con los sólidos en la orgánica). `aq` es null si hay una sola fase. */
export function separarFases(m: Masa, gotas = true): { aq: Masa | null; org: Masa } {
  const r = reparto(m, gotas);
  if (r.aguaLibre <= 0.5) return { aq: null, org: { ...m } };
  const aq = masa({ agua: r.aguaLibre, bic: m.bic, sal: m.sal, hx: r.hxAq });
  const org: Masa = { ...m, agua: m.agua - r.aguaLibre, bic: 0, sal: 0, hx: r.hxOrg };
  return { aq, org };
}

/** Conductividad de una fase acuosa, mS/cm (VE: lavado 1 unos 30, lavado 2 unos 3; `extraccion-a-fondo`). */
export function conductividad(m: Masa) {
  const r = reparto(m);
  if (r.aguaLibre <= 0.5) return 0.02;
  return (500 * (m.sal + m.bic)) / r.aguaLibre + (30 * r.hxAq) / r.aguaLibre;
}

export type TipoFondo = "vacio" | "acuosa" | "intermedia" | "banda" | "organica" | "suspension";

/** Conductividad de cada capa respecto a la de la acuosa clara (VE: la caída brusca de `extraccion-a-fondo`). */
const COND_CAPA: Record<TipoFondo, number> = { vacio: 0, acuosa: 1, intermedia: 0.6, banda: 0.5, organica: 0, suspension: 0 };

/**
 * Capas de un recipiente con fases, de abajo arriba (3.3, 3.8): acuosa clara, capa intermedia, banda dispersa (gotas de
 * las dos fases a partes iguales, VE) y orgánica. `disp` = acuosa aún dispersa = V_acuosa × (1 − f). Si el reactor está
 * agitado, todo es una mezcla homogénea (`mezcla`).
 */
export function capasFondo(s: State, id: "R-204" | "S-206") {
  const m = s.recipientes[id].m;
  const { aq, org } = separarFases(m);
  const vAq = aq ? litros(aq) : 0;
  const vOrg = litros(org);
  const fa = s.fases[id];
  const mezcla = id === "R-204" ? s.r.rpm > 5 : s.interno.entraBola;
  const disp = aq ? vAq * (1 - fa.f) : 0;
  const capa = aq ? Math.min(fa.capaIntermedia, Math.max(0, vAq - disp)) : 0;
  const clara = aq ? Math.max(0, vAq - disp - capa) : 0;
  const bandaOrg = Math.min(disp, vOrg);
  return { m, aq, org, vAq, vOrg, disp, capa, clara, bandaOrg, mezcla };
}

/** Qué hay en el fondo de un recipiente con fases (lo que sale primero por la válvula de fondo, 3.8). */
export function faseInferior(s: State, id: "R-204" | "S-206"): { tipo: TipoFondo; cond: number } {
  const m = s.recipientes[id].m;
  if (litros(m) < 1) return { tipo: "vacio", cond: 0 };
  const k = capasFondo(s, id);
  if (!k.aq) return m.ax22s + m.semilla > 5 ? { tipo: "suspension", cond: 0.05 } : { tipo: "organica", cond: 0.02 };
  const c = conductividad(m);
  let tipo: TipoFondo;
  if (k.mezcla) {
    const frac = k.vAq / Math.max(1, k.vAq + k.vOrg);
    return { tipo: "banda", cond: Math.max(0.02, c * frac) };
  }
  if (k.clara > 0.5) tipo = "acuosa";
  else if (k.capa > 0.5) tipo = "intermedia";
  else if (k.disp > 0.5) tipo = "banda";
  else tipo = "organica";
  return { tipo, cond: Math.max(0.02, c * COND_CAPA[tipo]) };
}

/**
 * Saca `L` litros por el fondo de un recipiente con fases, capa a capa (3.8): primero lo que está abajo. Actualiza f y
 * la capa intermedia que quedan. Devuelve la masa que salió, la capa que pasaba y los litros de capa intermedia.
 */
export function extraerFondo(s: State, id: "R-204" | "S-206", L: number): { m: Masa; tipo: TipoFondo; capa: number } {
  const k = capasFondo(s, id);
  const vTot = k.vAq + k.vOrg;
  if (vTot < 1e-6 || L <= 0) return { m: masaVacia(), tipo: "vacio", capa: 0 };
  if (!k.aq || k.mezcla) {
    const tipo: TipoFondo = !k.aq ? (k.m.ax22s + k.m.semilla > 5 ? "suspension" : "organica") : "banda";
    const out = quitarFraccion(k.m, Math.min(1, L / vTot));
    return { m: out, tipo, capa: 0 };
  }
  let resto = Math.min(L, vTot);
  let tAq = 0, tOrg = 0, tDisp = 0, tCapa = 0;
  let tipo: TipoFondo | null = null;
  const tomar = (x: number, t: TipoFondo) => {
    if (x > 1e-9 && !tipo) tipo = t;
    resto -= x;
    return x;
  };
  tAq += tomar(Math.min(resto, k.clara), "acuosa");
  const xc = tomar(Math.min(resto, k.capa), "intermedia");
  tAq += xc;
  tCapa += xc;
  const vb = k.disp + k.bandaOrg;
  if (vb > 0 && resto > 0) {
    const x = tomar(Math.min(resto, vb), "banda");
    const fAq = k.disp / vb;
    tAq += x * fAq;
    tDisp += x * fAq;
    tOrg += x * (1 - fAq);
  }
  if (resto > 0) tOrg += tomar(Math.min(resto, k.vOrg - k.bandaOrg), "organica");
  const out = masaVacia();
  const aq = k.aq;
  for (const c of COMPONENTES) {
    out[c] = (k.vAq > 0 ? aq[c] * (tAq / k.vAq) : 0) + (k.vOrg > 0 ? k.org[c] * (tOrg / k.vOrg) : 0);
    k.m[c] = Math.max(0, k.m[c] - out[c]);
    if (k.m[c] < 1e-9) k.m[c] = 0;
  }
  const fa = s.fases[id];
  const vAq2 = k.vAq - tAq;
  if (vAq2 > 0.5) {
    fa.f = Math.min(1, Math.max(0, 1 - (k.disp - tDisp) / vAq2));
    fa.capaIntermedia = Math.max(0, k.capa - tCapa);
  } else {
    fa.f = 0;
    fa.capaIntermedia = 0;
  }
  return { m: out, tipo: tipo ?? "organica", capa: tCapa };
}

/* ───────────────────────────── Reactor: geometría, calor, gas ───────────────────────────── */

/** Altura de líquido en el R-204 (m), con su fondo abombado. */
export function alturaReactor(s: State) {
  const v = volumen(s, "R-204") / 1000;
  const aSec = (Math.PI * P2.diametroR * P2.diametroR) / 4;
  if (v <= P2.volFondoR) return 0.35 * (v / P2.volFondoR);
  return 0.35 + (v - P2.volFondoR) / aSec;
}

/** Altura de líquido en un recipiente cilíndrico (m). */
export function alturaCilindro(s: State, id: RecipienteId) {
  const d = RECIPIENTES[id].diametro;
  return volumen(s, id) / 1000 / ((Math.PI * d * d) / 4);
}

/** Superficie de camisa mojada (m²), con la fórmula de v1. */
export function areaMojada(s: State) {
  const v = volumen(s, "R-204") / 1000;
  if (v <= 0) return 0;
  if (v <= P2.volFondoR) return P2.areaFondoR * (v / P2.volFondoR);
  const h = (v - P2.volFondoR) / ((Math.PI * P2.diametroR * P2.diametroR) / 4);
  return P2.areaFondoR + Math.PI * P2.diametroR * Math.min(h, P2.alturaCamisa);
}

/** Coeficiente global de la camisa, W/(m²·K) (3.4: × 0,2 sin agitar, × 0,6 sucia, × 0,1 sin circulación). */
export function coefU(s: State) {
  const fAg = s.r.rpm > 1 ? Math.min(1.2, Math.max(0.3, Math.pow(s.r.rpm / P2.rpmRef, 0.6))) : 0.2;
  const fCirc = s.r.circ < P2.circMin ? 0.1 : 1;
  return P2.U0 * fAg * fCirc * (activa(s, "camisaSucia") ? 0.6 : 1) * (s.r.cristal.costra > 0 ? 0.8 : 1);
}

/** Potencia de la camisa a la masa, W (negativa si enfría). */
export const qCamisa = (s: State) => coefU(s) * areaMojada(s) * (s.r.tj - s.recipientes["R-204"].T);

export const pGauge = (s: State) => s.recipientes["R-204"].pGas - P2.pAtm;

export function o2(s: State) {
  const n = s.r.nN2 + s.r.nO2 + s.r.nCO2;
  return n > 0 ? (s.r.nO2 / n) * 100 : 0;
}

export const tmReal = (s: State) => s.recipientes["R-204"].T;

/** Lectura de TI-204A (puede quedarse congelada con la avería «sensor»). */
export const tmSondaA = (s: State) => s.r.tmSensorCongelado ?? tmReal(s);

/** La temperatura que usa el control (sonda elegida en TIC-204). */
export const tmControl = (s: State) => (s.inputs.sondaControl === "B" ? tmReal(s) : tmSondaA(s));

const K = (c: number) => c + 273.15;

/** Presión de vapor del tolueno puro, bar a (Antoine de v1). */
export function pSatTol(t: number) {
  const a = P2.antTol;
  return (Math.pow(10, a.A - a.B / (t + a.C)) / 760) * P2.pAtm;
}

/** Presión de vapor del agua pura, bar a (Antoine de `destilacion-a-fondo`). */
export function pSatAgua(t: number) {
  const a = P2.antAgua;
  return (Math.pow(10, a.A - a.B / (t + a.C)) / 760) * P2.pAtm;
}

/** Temperatura de ebullición del tolueno puro a una presión absoluta (bar a). */
export function tEbullicion(pAbs: number) {
  const mmHg = (pAbs / P2.pAtm) * 760;
  const a = P2.antTol;
  return a.B / (a.A - Math.log10(Math.max(mmHg, 1))) - a.C;
}

/**
 * Fracción molar de tolueno para Raoult. Como en v1, B, AX-22 e impureza cuentan con 250 g/mol y el resto de lo
 * disuelto (AX-21, HA, HX) no se cuenta (simplificación: así la masa hierve a unos 115 °C a reflujo, como hoy, y a
 * unos 230 mbar a 70 °C tras la concentración, x ≈ 0,85, apartado 3.7).
 */
export function xTolueno(m: Masa) {
  const nTol = m.tol / P2.mmTol;
  const nOtros = (m.b + m.ax22 + m.imp) / P2.mmSoluto;
  return nTol + nOtros > 0 ? nTol / (nTol + nOtros) : 0;
}

/** Factor del agua en el secado azeotrópico, w / (w + 5 kg) (3.7). */
export const fAgua = (m: Masa) => m.agua / (m.agua + P2.wRef);

/**
 * Presión de vapor sobre la masa, bar a: tolueno por Raoult y el agua, inmiscible, con su presión de vapor entera
 * mientras hay mucha y escalada por w / (w + 5) cuando queda poca (interpolación didáctica de 3.7: así la masa hierve
 * cerca del azeótropo con agua y a la temperatura del tolueno cuando ya no queda).
 */
export function pVaporMasa(s: State) {
  const R = s.recipientes["R-204"];
  const pw = R.m.agua > 0.01 ? pSatAgua(R.T) * fAgua(R.m) : 0;
  return Math.min(xTolueno(R.m) * pSatTol(R.T) + pw, 20);
}

/** Temperatura a la que hierve la masa a la presión `p` (bar a), por bisección sobre la presión de vapor. */
export function tEbMasa(s: State, p: number) {
  const R = s.recipientes["R-204"];
  const x = xTolueno(R.m);
  const f = R.m.agua > 0.01 ? fAgua(R.m) : 0;
  let lo = -20, hi = 200;
  for (let k = 0; k < 30; k++) {
    const t = (lo + hi) / 2;
    if (x * pSatTol(t) + f * pSatAgua(t) > p) hi = t;
    else lo = t;
  }
  return (lo + hi) / 2;
}

/** Volumen de gas en la cabeza del R-204, m³. */
export const volGasR = (s: State) => Math.max(0.2, P2.volTotalR - volumen(s, "R-204") / 1000);

/** Presión absoluta del R-204, bar a: inertes (N₂, O₂, CO₂) por la ley de los gases más la presión de vapor. */
export function pAbsR(s: State) {
  const n = s.r.nN2 + s.r.nO2 + s.r.nCO2;
  return (n * P2.R * K(s.recipientes["R-204"].T)) / volGasR(s) / 1e5 + pVaporMasa(s);
}

/* ───────────────────────────── Válvulas ───────────────────────────── */

/** Fracción de apertura real (0–1). */
export const ap = (s: State, id: ValvulaId) => s.valvulas[id].pos / 100;

/** Abierta de verdad (más del 5 %) o pedida abrir. */
export const abiertaOPedida = (s: State, id: ValvulaId) => s.valvulas[id].pos > 5 || s.inputs.valvulas[id] >= 50;

/* ───────────────────────────── Averías ───────────────────────────── */

export const activa = (s: State, id: Fault) => s.faults.some((f) => f.id === id && f.estado === "activa");
export const averia = (s: State, id: Fault) => s.faults.find((f) => f.id === id);
export const hayAveriaActiva = (s: State) => s.faults.some((f) => f.estado === "activa");

/* ───────────────────────────── Alarmas, eventos, pausas ───────────────────────────── */

const ALARMA_DEF = new Map<AlarmId, AlarmDef>(ALARMAS.map((a) => [a.id, a]));

function tipoPausaAlarma(id: AlarmId): EventoPausa["tipo"] {
  if (id.startsWith("WA")) return "preseleccion";
  if (id.startsWith("AAL")) return "fase";
  if (id.startsWith("LAH")) return "nivel";
  return "alarma";
}

export function setAlarm(s: State, id: AlarmId, on: boolean) {
  const a = s.alarms.find((x) => x.id === id);
  if (on) {
    if (!a) {
      const def = ALARMA_DEF.get(id);
      if (def) {
        s.alarms.unshift({ ...def, since: s.t, acked: false, active: true });
        pausar(s, tipoPausaAlarma(id), `${def.tag}: ${def.text}`, def.prio, def.prio === "baja" && !id.startsWith("WAP-") ? 300 : 1);
      }
    } else if (!a.active) {
      a.active = true;
      a.acked = false;
      a.since = s.t;
      pausar(s, tipoPausaAlarma(id), `${a.tag}: ${a.text}`, a.prio, a.prio === "baja" && !id.startsWith("WAP-") ? 300 : 1);
    }
  } else if (a && a.active) {
    a.active = false;
    if (a.acked) s.alarms = s.alarms.filter((x) => x !== a);
  }
}

/** Pausa automática (4.3). `velocidadMin`: desde qué velocidad pausa (1 siempre, 60 la consigna, 300 lo menor). */
export function pausar(s: State, tipo: EventoPausa["tipo"], texto: string, prio?: AlarmDef["prio"], velocidadMin?: number) {
  const v = velocidadMin ?? (tipo === "consigna" ? 60 : 1);
  s.pausas.push(prio ? { t: s.t, tipo, texto, prio, velocidadMin: v } : { t: s.t, tipo, texto, velocidadMin: v });
  if (s.pausas.length > 2000) s.pausas.splice(0, s.pausas.length - 2000);
}

/** Registra una acción o un aviso para la revisión. */
export function evento(s: State, texto: string) {
  s.eventos.push({ t: s.t, texto });
}

export function auditar(s: State, quien: "operador" | "DCS", que: string, antes: string, despues: string) {
  s.auditoria.push({ t: s.t, quien, que, antes, despues });
}

/** Contador de segundos seguidos de una condición (para los retardos). Devuelve los segundos acumulados. */
export function contar(s: State, clave: string, cond: boolean) {
  const v = cond ? (s.interno.cont[clave] ?? 0) + 1 : 0;
  s.interno.cont[clave] = v;
  return v;
}

/* ───────────────────────────── Formato ───────────────────────────── */

export const fmtHora = (t: number) => {
  // El lote empieza a las 06:00 del turno de mañana
  const tot = Math.floor(t / 60) + 6 * 60;
  const h = Math.floor(tot / 60) % 24;
  const m = tot % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

export const fmt = (n: number, d = 1) => n.toFixed(d).replace(".", ",");

export const redondea = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
