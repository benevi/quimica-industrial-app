// Planta de vidrio (simulador v3): parámetros del modelo y tablas leídas en las fuentes.
// Especificación: docs/plan/reactor-vidrio.md. Origen de cada número: docs/simulador-vidrio.md y
// docs/fuentes/simulador-vidrio.fuentes.md. «VE» = valor de ejemplo elegido para que todo cuadre. Proceso, producto,
// códigos y límites de la «SOP» del simulador son ficticios; en planta manda el procedimiento vigente (SOP).
// Este archivo no importa nada del motor (así no hay importaciones circulares).

export const P = {
  // Constantes
  pAtm: 1.01325, // bar a
  R: 8.314, // J/(mol·K)
  g: 9.81, // m/s²
  tAmb: 15, // °C de la nave, de los PPV y de los sacos (VE)
  tAguaTorre: 25, // °C del agua de torre (VE del plan)
  tAguaTorreAveria: 33, // °C con la avería «agua de torre caliente» (VE)
  tAguaPurificada: 15, // °C del agua purificada de la red (VE)
  hora0: 6 * 3600, // el lote empieza a las 06:00

  // Reactor R-501 (3V Tech CE 6300, leído): dos piezas con la tapa embridada con abrazaderas; 7590 L de recipiente,
  // camisa 695 L, 16,6 m² con camisa, d1 2000 mm, 8100 kg, turbina d5 1100 mm, 107 rpm, 11 kW
  volTotalR: 7590, // L
  volFondoR: 750, // L del fondo abombado (VE)
  areaFondoR: 4.0, // m² de camisa en el fondo (VE); el resto, 12,6 m², en la virola: 2,0 m de altura de camisa
  seccionR: Math.PI * 1.0 * 1.0, // m² (d1 = 2000 mm)
  areaCamisa: 16.6, // m² (leído)
  volCamisa: 695, // L (leído)
  volCondensador: 400, // L de gas del condensador y las líneas de cabeza (VE)
  cargaMinima: 600, // L por debajo de los que la turbina no está cubierta (VE, DDPS: no arrancar sin volumen)
  tuboBuzo: 200, // L a partir de los que el tubo buzo de la carga de IPA queda cubierto (VE)
  rpmMax: 107, // rpm (leído)
  kWAgitador: 11, // kW (leído)
  cParedR: 2.0e6, // J/K del acero que se calienta con la masa: la mitad de 8100 kg × 0,5 kJ/(kg·K) ≈ 2,0 MJ/K (peso leído; reparto VE)
  uaPerdidas: 20, // W/K al ambiente (VE)

  // Transmisión de calor
  uVapor: 400, // W/(m²·K) con vapor (DDPS, leído: 70 BTU/h·ft²·°F)
  uAgua: 350, // W/(m²·K) con agua (VE; Pfaudler da 416 con agua en un reactor de 55 m³)
  fSinAgitar: 0.3, // U × 0,3 sin agitar (VE)
  rpmPlenoU: 40, // rpm a partir de las que U es el nominal (VE)

  // Servicios de la camisa
  pVaporRed: 5.5, // bar g del vapor de red (VE; el plan decía 3–4: ver docs/simulador-vidrio.md)
  pcvMax: 5.0, // bar g máximo de la consigna de PCV-501 (VE)
  vaporMax: 0.5, // kg/s que pasan por PCV-501 abierta (VE)
  purgadorMax: 0.3, // kg/s de condensado que evacúa el purgador (VE)
  aguaMax: 25 / 3.6, // kg/s de agua de torre por TV-501 abierta: 25 m³/h (VE)
  drenaje: 5, // L/s del drenaje de la camisa por gravedad (VE)
  residuoCamisa: 40, // L que quedan en la camisa tras drenar por gravedad; solo salen soplando con N₂ (VE)
  soplado: 2, // L/s que saca el soplado de N₂ (VE)
  bolsaAire: 600, // L hasta los que se llena la camisa sin abrir su venteo (VE; DDPS: abrir el venteo antes de llenar)
  tauPresionCamisa: 5, // s de la constante con que la camisa llega a la presión de la reductora (VE: el vapor llena la camisa en segundos)
  tauMetal: 120, // s de la constante del acero de la camisa (VE)
  cMetalCamisa: 0.8e6, // J/K del acero de la camisa (VE)
  tGolpe: 105, // °C del acero por encima de los cuales el agua que entra hace golpe de ariete (VE)
  pPsvCamisa: 6.0, // bar g (diseño de la camisa, leído: −1/+6 bar)
  pahCamisa: 3.5, // bar g de PAH-501J: la SOP ficticia limita el vapor a 3 bar g (VE)

  // Choque térmico: margen de la SOP ficticia dentro de la gráfica de De Dietrich (VE)
  margenSOP: 30, // K
  tauPared: 600, // s de la constante de la pared cuando el reactor está vacío (VE)

  // Gases
  volGasEsfera: 15, // L de cuello y líneas de cada esfera por encima de los 200 L (VE)
  capEsfera: 200, // L de cada esfera (plan)
  pN2Red: 3.0, // bar g del N₂ de red (VE del plan)
  pN2Averia: 0.8, // bar g con la avería de N₂ (VE)
  kN2R: 1.5, // mol/(s·bar^½) del N₂ a la cabeza del reactor (VE): unos 3 mol/s con vacío
  kN2Esfera: 0.2, // mol/(s·bar^½) del N₂ a cada esfera (VE)
  kN2FN: 0.8, // mol/(s·bar^½) del N₂ al FN-551 (VE)
  kN2Camisa: 1.0, // mol/(s·bar^½) (VE)
  kVenteo: 50, // mol/(s·bar) del venteo de la cabeza del reactor (VE)
  kVenteoEsfera: 5, // mol/(s·bar) (VE)
  kVacio: 20, // mol/(s·bar) de cada válvula al colector de vacío (VE)
  bombaVacio: 250 / 3600, // m³/s de P-531: 250 m³/h (VE)
  pUltimo: 0.05, // bar a: 50 mbar abs de P-531 con el agua de servicio a 25 °C (VE)
  pUltimoAveria: 0.3, // bar a con la avería de la bomba (VE)
  o2Aire: 0.2095, // fracción de O₂ del aire
  o2BocaBarrido: 0.04, // fracción de O₂ a la que tiende la cabeza con la boca abierta y barrido de N₂ (VE)
  tauBoca: 300, // s (VE)
  o2Max: 2, // % de la SOP ficticia (plan)
  o2MaxBoca: 8, // % de la SOP ficticia con la boca abierta y barrido (VE)
  pahR: 0.3, // bar g de PAH-501 (VE)
  pahhR: 0.5, // bar g de PAHH-501 (VE)
  pahEsfera: 0.4, // bar g de PAH-511/512 (VE)
  psvEsfera: 0.5, // bar g de la SOP ficticia (VE; la presión admisible de la esfera no se pudo verificar)

  // Trasvases (L/(s·m^½) y alturas, VE)
  cvIPA: 0.45, // carga de IPA por vacío desde el IBC (unos 60 L/min con 200 mbar)
  zIPA: 5, // m que sube el IPA del PPV (en el suelo) a la entrada del reactor
  ibc: 1000, // L de cada PPV (contenedor con jaula; IBC en otras plantas)
  cambioIBC: 300, // s para cambiar de PPV (VE)
  cvAspEsfera: 0.3, // aspiración de las esferas
  zAspEsfera: 6, // m del contenedor a la esfera
  cvFV511: 0.3, // FV-511 abierta del todo
  cvFondo512: 0.25, // fondo de HV-512 al reactor
  cvLavado512: 0.4, // línea de lavado de HV-512 al FN-551 o a C-552
  zEsfera: 2.5, // m de la salida de las esferas sobre la entrada del reactor
  zLavado: 6, // m de HV-512 sobre el FN-551 o C-552
  cvFondoR: 1.5, // válvula de fondo del reactor
  zFondoR: 1.0, // m del fondo del reactor sobre la entrada del FN-551 o C-552
  cvReceptor: 1.0, // vaciado de D-524 a disolvente recuperado
  capD524: 1000, // L (plan)
  capT541: 5000, // L (VE)
  capFN: 2500, // L (VE)
  muestraKg: 0.5, // kg de cada muestra (VE)

  // Química (VE): AX-31 (s) + B-32 → AX-33 + sal
  mmAX31: 0.25, mmB32: 0.1, mmAX33: 0.31, mmSal: 0.04, // kg/mol (VE; 250 + 100 = 310 + 40)
  mmIPA: 0.060095, // kg/mol (NIST)
  mmAgua: 0.018015,
  kRef: 1 / 300, // s⁻¹ a 62 °C (seudoprimer orden en B-32, VE)
  tRef: 62,
  ea: 80e3, // J/mol (VE)
  dHr: 220e3, // J/mol de B-32 (exotérmica, VE: subida adiabática de unos 32 K con la carga del lote)
  kDisolAX31: 1 / 600, // s⁻¹ de la disolución del sólido a 60 °C agitando (VE)
  saco: 25, // kg por saco de AX-31 (VE)
  sacos: 12, // sacos (VE): 300 kg
  cargaSaco: 120, // s por saco (VE)
  b32Solucion: 168, // kg de solución en el contenedor: 117,6 kg de B-32 y 50,4 de IPA (70 %, VE)
  fraccionB32: 0.7,

  // Solubilidad del AX-33 (VE): S = s0 · e^(T/a) · e^(−w/b), kg por kg de disolvente (IPA + agua), w = fracción de agua
  sol0: 0.0828, solA: 25.2, solB: 0.10,
  turbidez: 0.03, // sobresaturación relativa con la que se ve la primera turbidez (punto de nube, VE)
  nucleacion: 0.2, // sobresaturación de nucleación espontánea sin cristales (VE)
  nucleacionSec: 0.35, // con cristales (nucleación secundaria: finos) (VE)
  kCrec: 0.2, // kg/s por kg^(2/3) y unidad de sobresaturación (VE)
  kDisol: 0.01, // s⁻¹ de disolución de cristales (VE)
  semilla: 1.5, // kg de semilla (VE)

  // Destilación y condensador
  hVapIPA: 663e3, // J/kg: 39,85 kJ/mol a 355,4 K / 60,095 g/mol (NIST, recalculado)
  hVapAgua: 2256e3, // J/kg a 100 °C (Engineering ToolBox; v2)
  antIPA: { A: 4.861, B: 1357.427, C: -75.814 }, // log10(P/bar) = A − B/(T/K + C), 329,9–362,4 K (NIST, Biddiscombe 1963)
  antAgua: { A: 8.07131, B: 1730.63, C: 233.426 }, // mmHg y °C (`destilacion-a-fondo`)
  aCond: 25, // m² (VE, plan)
  uCond: 400, // W/(m²·K) (DDPS, leído: 70–100 BTU/h·ft²·°F)
  aguaCondMax: 20 / 3.6, // kg/s: 20 m³/h por HV-521 abierta (VE)
  tAguaCondAlta: 45, // °C de TAH-521 (VE)
  sgGotas: 1, // L/h por debajo de los cuales en el tubo de vidrio no se ve nada (VE)
  sgChorro: 300, // L/h a partir de los que deja de gotear y corre (VE)

  // Aislamiento (VE salvo lo que se dice); métodos de src/sim/reactor/v2/aislamiento.ts
  q0FN: 2.0, // L/s por bar de diferencia con la tela limpia
  mMitadFN: 200, // kg de torta que reducen el caudal a la mitad
  fFinos: 0.35, // factor del caudal con cristal fino
  hidroFN: 0.1, // bar de la columna de líquido sobre la tela
  retSat: 0.45, // kg de líquido por kg de cristal en la torta saturada
  retSoplado: 0.15, // kg/kg a los que tiende el soplado con N₂
  tauSoplado: 900, // s
  lavadoEf: 0.9, // fracción de las aguas madres retenidas que desplaza un lavado igual al retenido
  aFN: 10, // m² de camisa del FN-551
  uFNAgitado: 50, uFNQuieto: 15, // W/(m²·K)
  cFN: 1.0e6, // J/K del acero del FN-551 que se calienta con el producto
  xCritica: 0.08, // kg/kg
  xEquilibrio: 0.001, // kg/kg
  tauCamisaFN: 600, // s
  tProductoMax: 55, // °C de la SOP ficticia en el secado
  lodLab: 20 * 60, // s del resultado de LOD
  ipcLab: 30 * 60, // s del resultado del IPC
  ipcLabAveria: 120 * 60,
  talonFN: 2, // kg que quedan sobre la tela
  bidon: 50, // kg netos por bidón
  envasarSeg: 300, // s por bidón
  cestaCap: 180, // kg de cristal por carga de C-552
  cestaLiquido: 300, // L de líquido en la cesta
  qCesta: 4.0, // L/s que escurre la cesta vacía a 800 rpm
  mMitadCesta: 150, // kg
  retCesta: 0.1, // kg/kg tras escurrir a 1000 rpm
  tauCesta: 120, // s
  rasqueteo: 120, // s
  talonCesta: 2, // kg

  // Laboratorio y tiempos de campo
  campo: 30, // s que tarda una acción de campo que no es mover una válvula (VE)
  carreraManual: 20, // %/s de las válvulas manuales (VE)
  carreraRegul: 10, // %/s de las reguladoras (VE)
} as const;

/** Temperatura de saturación del vapor de agua (°C) para la presión manométrica de la camisa (bar g). NIST, leído. */
export const TABLA_VAPOR: readonly [number, number][] = [
  [0, 99.974], [0.5, 111.61], [1, 120.42], [1.5, 127.59], [2, 133.67], [2.5, 138.99], [3, 143.73], [3.5, 148.01],
  [4, 151.93], [4.5, 155.55], [5, 158.91], [5.5, 162.06], [6, 165.02],
];

/** Calor latente del vapor (J/kg) a 3 bar g: 2738,2 − 605,17 kJ/kg (NIST, recalculado). Se usa en todo el rango. */
export const H_VAPOR = 2133e3;

/**
 * Gráfica «Maximum Allowable Thermal Shock – 3009 Glass» de De Dietrich (DDPS, leída en °C).
 * Lado A: temperatura del producto o la pared → rango del fluido que puede entrar en la camisa.
 */
export const CHOQUE_A: readonly [number, number, number][] = [
  [-25, -25, 120], [0, -25, 145], [20, -25, 165], [50, -25, 180], [80, -25, 195], [90, -25, 200], [110, -25, 200],
  [120, -20, 200], [130, -10, 200], [140, 0, 200], [150, 10, 200], [160, 20, 200], [170, 30, 200], [180, 40, 200],
  [190, 50, 200], [200, 60, 200],
];

/** Lado B: temperatura de la camisa y la pared → rango del producto que se puede cargar. */
export const CHOQUE_B: readonly [number, number, number][] = [
  [-25, -25, 125], [0, -25, 150], [20, -25, 165], [40, -25, 180], [60, -25, 200], [130, -25, 200], [140, -5, 200],
  [150, 5, 200], [160, 20, 200], [170, 30, 200], [180, 45, 200], [190, 60, 200], [200, 75, 200],
];

/** Interpolación lineal en una tabla ordenada por la primera columna (se recorta en los extremos). */
export function interp(tabla: readonly (readonly number[])[], x: number, col = 1): number {
  if (x <= tabla[0][0]) return tabla[0][col];
  const n = tabla.length;
  if (x >= tabla[n - 1][0]) return tabla[n - 1][col];
  for (let i = 1; i < n; i++) {
    const b = tabla[i];
    if (x <= b[0]) {
      const a = tabla[i - 1];
      return a[col] + ((b[col] - a[col]) * (x - a[0])) / (b[0] - a[0]);
    }
  }
  return tabla[n - 1][col];
}

/** T de saturación del vapor (°C) a la presión manométrica (bar g). */
export const tSatVapor = (pg: number) => interp(TABLA_VAPOR, Math.max(0, pg));

/** Rango admisible de la gráfica: [mínimo, máximo] (°C). */
export const rangoChoque = (lado: "A" | "B", t: number): [number, number] => {
  const tabla = lado === "A" ? CHOQUE_A : CHOQUE_B;
  return [interp(tabla, t, 1), interp(tabla, t, 2)];
};

/** Presión de vapor del 2-propanol (bar) con Antoine de NIST (fuera de 57–89 °C es extrapolación). */
export function pSatIPA(t: number) {
  const a = P.antIPA;
  return 10 ** (a.A - a.B / (t + 273.15 + a.C));
}

/** Presión de vapor del agua (bar) con Antoine (`destilacion-a-fondo`). */
export function pSatAgua(t: number) {
  const a = P.antAgua;
  return (10 ** (a.A - a.B / (t + a.C)) * 1.01325) / 760;
}

/** Temperatura (°C) a la que el IPA puro tiene presión de vapor p (bar). */
export function tEbIPA(p: number) {
  const a = P.antIPA;
  return a.B / (a.A - Math.log10(Math.max(p, 1e-4))) - a.C - 273.15;
}

/** Constante de velocidad (s⁻¹) con Arrhenius (VE). */
export function kReaccion(t: number) {
  return P.kRef * Math.exp((-P.ea / P.R) * (1 / (t + 273.15) - 1 / (P.tRef + 273.15)));
}

/** Solubilidad del AX-33 (kg por kg de disolvente) con w = fracción de agua del disolvente (VE). */
export function solubilidad(t: number, w: number) {
  return P.sol0 * Math.exp(t / P.solA) * Math.exp(-w / P.solB);
}
