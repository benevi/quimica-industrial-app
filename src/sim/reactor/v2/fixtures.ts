// Reactor R-204 v2: estados de ejemplo para que la pantalla trabaje con datos mientras se construye el motor
// (docs/plan/reactor-v2.md, 10.3, fase 0). Son coherentes entre sí y con el documento (cifras del apartado 1.3, 3.2,
// 3.7 y 3.8 bis), pero NO salen de simular: los escribe a mano esta función a partir de `newState`. Cuando el motor
// tenga física, los tramos B–E saldrán de `tramos.ts` y estos estados seguirán sirviendo para la pantalla y las pruebas.
//
// Cada `crear()` devuelve un estado nuevo (se puede mutar sin miedo).

import { LINEAS, RECIPIENTES } from "./planta";
import { P2, bicarbonato, kgTotal, litros, masa, newState, solucionAX21, alturaReactor, volumen } from "./model";
import type { Cronometro, MotorId, PasoId, State, TotalizadorId, ValvulaId, ValvulaLazoId } from "./tipos";

/* ───────────────────────────── Ayudas ───────────────────────────── */

const MIN = 60;
const h = (hh: number, mm: number) => ((hh - 6) * 60 + mm) * MIN; // hora de planta → s desde las 06:00

/** Abre (o deja en `pos` %) una válvula como si hubiera terminado de moverse. */
function valvula(s: State, id: ValvulaId, pos = 100) {
  const v = s.valvulas[id];
  s.inputs.valvulas[id] = pos;
  v.cmd = pos;
  v.pos = pos;
  v.tCmd = s.t - 60;
  v.estado = pos <= 5 ? "cerrada" : "abierta";
}

function motor(s: State, id: MotorId, marcha = true) {
  s.inputs.motores[id] = marcha;
  s.motores[id] = { marcha, funciona: marcha, disparado: false };
}

function lazoValvula(s: State, id: ValvulaLazoId, pos: number) {
  s.valvulasLazo[id] = pos;
}

/** Moles de gas en la cabeza del R-204 para una presión parcial de inertes (bar) y la temperatura de la masa. */
function molesCabeza(s: State, pInertes: number) {
  const vGas = P2.volTotalR - volumen(s, "R-204") / 1000;
  return (pInertes * 1e5 * vGas) / (P2.R * (s.recipientes["R-204"].T + 273.15));
}

function inertes(s: State, pInertes: number, o2Pct: number, co2Mol = 0) {
  const n = molesCabeza(s, pInertes);
  s.r.nO2 = (n * o2Pct) / 100;
  s.r.nN2 = n - s.r.nO2;
  s.r.nCO2 = co2Mol;
}

/** Caudal por gravedad desde un HT (3.2): Q (L/s) = Cv × a_HV × a_XV × √Δh, Δh = z + h_HT (manta igual en las dos cabezas). */
function caudalHT(s: State, ht: "HT-211" | "HT-212" | "HT-213" | "HT-214", aHV: number, aXV = 1) {
  const def = RECIPIENTES[ht];
  const area = (Math.PI * def.diametro * def.diametro) / 4;
  const hHT = volumen(s, ht) / 1000 / area;
  const dh = (def.alturaSalida ?? 4) + hHT + ((s.recipientes[ht].pGas - s.recipientes["R-204"].pGas) * 1e5) / (870 * 9.81);
  return dh > 0 ? (def.cv ?? 1) * aHV * aXV * Math.sqrt(dh) * 60 : 0; // L/min
}

function cumplido(s: State, id: Cronometro["id"], desde: number) {
  const c = s.cronometros.find((x) => x.id === id);
  if (!c) return;
  c.desde = desde;
  c.acumulado = c.cumpleEn;
  c.cumplido = desde + c.cumpleEn;
  c.activo = false;
}

function corriendo(s: State, id: Cronometro["id"], desde: number) {
  const c = s.cronometros.find((x) => x.id === id);
  if (!c) return;
  c.desde = desde;
  c.acumulado = s.t - desde;
  c.activo = true;
  c.cumplido = c.acumulado >= c.cumpleEn ? desde + c.cumpleEn : null;
}

function objetivo(s: State, id: TotalizadorId, kg: number) {
  s.inputs.presel[id].kg = kg;
}

/** Tramo A ya hecho hasta el final del control en proceso 1 (registros que la hoja leerá más adelante). */
function tramoAHecho(s: State) {
  const r = s.registros;
  r.ciclos = [{ pMin: 196, pMax: 1004 }, { pMin: 198, pMax: 1006 }, { pMin: 195, pMax: 1003 }];
  r.o2AlCargar = 0.17;
  r.cargas["WQ-211"] = { ini: h(6, 36), fin: h(6, 53), kg: 2611, caudalMaxIni: 102 };
  r.inicioAdicion = h(8, 4);
  r.finAdicion = h(9, 5);
  r.minTmAdicion = 69.1;
  r.maxTmAdicion = 73.6;
  r.inicioReflujo = h(10, 18);
  r.tiempoReflujo = 120 * MIN;
  r.maxTm = 115.4;
  r.maxP = 0.08;
  r.maxDT = 47.2;
  r.paroAgitador = [];
  s.totales["WQ-211"] = 2611;
  s.totales["FQ-205"] = 600.2;
  s.bIndicado = 600.2;
  s.bAlimentado = 600.2;
  s.samples.push({ que: "ipc", t: h(12, 20), ready: h(12, 50), bResidual: 0.12, impureza: 0.21, conversion: 99.88 });
  s.recipientes["HT-211"].m = solucionAX21(39);
  s.recipientes["HT-205"].m = masa({ b: 49.8 });
  s.eventos.push(
    { t: h(6, 10), texto: "Comprobaciones previas firmadas" },
    { t: h(6, 36), texto: "Abrir XV-211" },
    { t: h(6, 53), texto: "Cerrar XV-211" },
    { t: h(8, 4), texto: "Arrancar P-205" },
    { t: h(12, 20), texto: "Muestra IPC tomada" },
  );
}

/** Lavado 1 y decantación 1 hechos (en el reactor), con lo que se fue a T-207. */
function lavado1Hecho(s: State) {
  const r = s.registros;
  r.pmaxBic = 0.17;
  r.co2Total = 173;
  r.cargas["WQ-213"] = { ini: h(13, 32), fin: h(13, 54), kg: 801, caudalMaxIni: 40 };
  r.paroAgitador.push({ t: h(14, 10), paso: "decantacion1" });
  r.decantaciones.push({ desde: "R-204", ini: h(14, 42), fin: h(14, 50), kgAcuosa: 1003, kgAx22: 0.6, reposo: 32 * MIN });
  s.totales["WQ-213"] = 801;
  s.recipientes["HT-213"].m = bicarbonato(0);
  s.samples.push({ que: "ph", t: h(14, 36), ready: h(14, 38), ph: 8.2 });
  // Fase acuosa del lavado 1 (1.3): agua, HX que se lleva, bicarbonato que sobra y la sal del HA
  s.recipientes["T-207"].m = masa({ agua: 763.5, hx: 199, bic: 25.4, sal: 14.2, tol: 0.4, ax22: 0.6 });
  cumplido(s, "agitLavado1", h(13, 55));
  cumplido(s, "reposo1", h(14, 10));
  r.relevos.push({ t: h(14, 0), texto: "Lavado 1 en agitación, 15 min a 80 rpm desde las 13:55. Sin incidencias." });
}

/* ───────────────────────────── Estados de ejemplo ───────────────────────────── */

/** 1. Inicio del lote (06:00): reactor limpio, vacío y con aire; HT llenos y aprobados. */
function inicio(): State {
  return newState();
}

/** 2. Carga desde HT-211 a medias (06:43): inertizado, HV-211 al 100 %, XV-211 abierta, 1300 kg ya en el R-204. */
function cargaAMedias(): State {
  const s = newState();
  s.t = h(6, 43);
  tramoInertizado(s);
  s.recipientes["HT-211"].m = solucionAX21(1350);
  s.recipientes["R-204"].m = solucionAX21(1300);
  s.recipientes["R-204"].pGas = P2.pAtm + 0.05;
  inertes(s, P2.pAtm + 0.05 - 0.029, 0.17); // presión de vapor del tolueno a 20 °C ≈ 29 mbar
  valvula(s, "HV-211", 100);
  valvula(s, "XV-211", 100);
  objetivo(s, "WQ-211", 2610);
  s.totales["WQ-211"] = 1300;
  s.registros.cargas["WQ-211"] = { ini: h(6, 36), fin: null, kg: 1300, caudalMaxIni: 102 };
  s.registros.o2AlCargar = 0.17;
  const q = caudalHT(s, "HT-211", 1); // unos 190 L/min con 1350 kg en el HT
  s.caudales["HT211-R204"] = q;
  // El líquido que entra empuja el gas de cabeza: el PIC-204 ventea lo mismo en volumen
  s.inputs.lazos["PIC-204"] = { ...s.inputs.lazos["PIC-204"], on: true, modo: "AUTO", sp: 0.05, out: -12, pModo: "presion" };
  lazoValvula(s, "PV-204V", 12);
  s.caudales["R204-VENT"] = ((q / 60 / 1000) * s.recipientes["R-204"].pGas * 1e5) / (P2.R * 293.15);
  s.caudales["N2-HT211"] = ((q / 60 / 1000) * s.recipientes["HT-211"].pGas * 1e5) / (P2.R * 293.15);
  s.caudales["TCU-CAMISA"] = P2.circNominal;
  s.caudales["CAMISA-TCU"] = P2.circNominal;
  s.caudales["CW-E204"] = 20;
  s.eventos.push({ t: h(6, 36), texto: "HV-211 al 50 % en campo" }, { t: h(6, 36), texto: "Abrir XV-211" }, { t: h(6, 40), texto: "HV-211 al 100 % en campo" });
  return s;
}

/** Inertización hecha (3 ciclos a ≤ 200 mbar abs, O₂ 0,17 %), PIC-204 en presión a 0,05 bar g. */
function tramoInertizado(s: State) {
  s.registros.ciclos = [{ pMin: 196, pMax: 1004 }, { pMin: 198, pMax: 1006 }, { pMin: 195, pMax: 1003 }];
  s.eventos.push({ t: h(6, 10), texto: "Comprobaciones previas firmadas" });
}

/**
 * 3. Decantación 2 (15:26): el reactor reposa con las dos fases (13,5 min de reposo) y se está pasando la fase
 * inferior a la bola de fondo S-206, que ya tiene unos 350 L de acuosa clara.
 */
function decantacionBola(): State {
  const s = newState();
  s.t = h(15, 26);
  tramoAHecho(s);
  lavado1Hecho(s);
  const R = s.recipientes["R-204"];
  // Orgánica tras el lavado 2 (1.3): producto disuelto, exceso de AX-21, poco HX; y lo que queda de la acuosa
  R.m = masa({ tol: 2300, ax21: 48, ax22: 598, imp: 1.8, b: 0.5, hx: 23.4, agua: 271.2, bic: 0.36, sal: 0.23 });
  R.T = 50;
  R.pGas = P2.pAtm + 0.05;
  const S = s.recipientes["S-206"];
  S.m = masa({ agua: 330, bic: 0.44, sal: 0.27, hx: 17.6 });
  S.T = 49;
  S.pGas = R.pGas;
  inertes(s, R.pGas - 0.12, 0.2, 1.5); // presión de vapor del tolueno a 50 °C ≈ 0,12 bar
  s.fases["R-204"] = { reposoDesde: s.t - 13.5 * MIN, f: 1 - Math.exp(-13.5 / 5), capaIntermedia: 15, condInicial: 2.7 };
  s.fases["S-206"] = { reposoDesde: null, f: 0.95, capaIntermedia: 0, condInicial: null };
  // HT-212 llenado y descargado (lavado 2)
  s.totales["WQ-212A"] = 601;
  s.totales["WQ-212"] = 600;
  s.registros.cargas["WQ-212A"] = { ini: h(14, 20), fin: h(14, 28), kg: 601, caudalMaxIni: 80 };
  s.registros.cargas["WQ-212"] = { ini: h(14, 56), fin: h(15, 1), kg: 600, caudalMaxIni: 120 };
  s.recipientes["HT-212"].m = masa({ agua: 1 });
  s.registros.paroAgitador.push({ t: s.t - 13.5 * MIN, paso: "decantacion2" });
  cumplido(s, "agitLavado2", h(15, 0));
  corriendo(s, "reposoR2", s.t - 13.5 * MIN);
  // Temperatura mantenida a 50 °C en cascada
  s.inputs.lazos["TIC-204"] = { ...s.inputs.lazos["TIC-204"], on: true, modo: "AUTO", sp: 50 };
  s.inputs.lazos["TIC-204J"] = { ...s.inputs.lazos["TIC-204J"], modo: "CAS" };
  s.inputs.lazos["PIC-204"] = { ...s.inputs.lazos["PIC-204"], on: true, modo: "AUTO", sp: 0.05, out: 0, pModo: "presion" };
  s.inputs.frio = "glicol";
  s.r.tcu = { ...s.r.tcu, medio: "glicol", u: 2, jSpCalc: 50.6, iMasa: 0.6 };
  s.r.tj = 50.5;
  s.r.tjIn = 50.6;
  s.r.tjOut = 50.4;
  // Ruta de fondo a la bola
  valvula(s, "XV-206");
  valvula(s, "XV-204F");
  valvula(s, "HV-204F", 100);
  const q = 1.1 * Math.sqrt(1.0 + alturaReactor(s)) * 60; // L/min (3.8 bis)
  s.caudales["R204-FONDO"] = q;
  s.caudales["FONDO-S206"] = q;
  s.caudales["S206-GAS"] = ((q / 60 / 1000) * R.pGas * 1e5) / (P2.R * 323.15);
  s.caudales["TCU-CAMISA"] = P2.circNominal;
  s.caudales["CAMISA-TCU"] = P2.circNominal;
  s.caudales["CW-E204"] = 20;
  s.eventos.push({ t: s.t - 13.5 * MIN, texto: "Parar M-204" }, { t: s.t - 3.5 * MIN, texto: "Abrir XV-206" }, { t: s.t - 3.4 * MIN, texto: "Abrir XV-204F" });
  return s;
}

/**
 * 4. Concentración a vacío (19:22): la masa hierve a unos 64 °C a 200 mbar abs y el destilado va a D-204, que lleva
 * unos 545 L de los 1090 L que hay que recoger (3.7).
 */
function destilacion(): State {
  const s = newState();
  s.t = h(19, 22);
  tramoAHecho(s);
  lavado1Hecho(s);
  const r = s.registros;
  r.decantaciones.push({ desde: "S-206", ini: h(15, 50), fin: h(16, 3), kgAcuosa: 642, kgAx22: 0.3, reposo: 21 * MIN });
  r.paroAgitador.push({ t: h(15, 12), paso: "decantacion2" });
  r.iniSecado = h(16, 55);
  r.purgasS204 = [{ t: h(17, 20), kg: 14.8 }, { t: h(17, 48), kg: 9.6 }];
  r.horaTv109 = h(18, 2);
  r.pminConc = 200;
  r.tmaxConc = 66.1;
  r.maxTm = 115.4;
  s.totales["WQ-212A"] = 601;
  s.totales["WQ-212"] = 600;
  s.recipientes["HT-212"].m = masa({ agua: 1 });
  cumplido(s, "agitLavado2", h(15, 0));
  cumplido(s, "reposoR2", h(15, 12));
  cumplido(s, "reposoBola", h(15, 27));
  // T-207: lavado 1 + lavado 2 (desde la bola) + purgas de S-204
  const T7 = s.recipientes["T-207"].m;
  T7.agua += 600 + 24.4;
  T7.hx += 32;
  T7.bic += 0.8;
  T7.sal += 0.5;
  T7.ax22 += 0.3;
  T7.tol += 0.3;
  // Reactor a mitad de la concentración
  const R = s.recipientes["R-204"];
  R.m = masa({ tol: 1826, ax21: 48, ax22: 598, imp: 1.8, b: 0.5, hx: 9, agua: 0.6 });
  R.T = 64.5;
  R.pGas = 0.2;
  s.recipientes["D-204"].m = masa({ tol: 474, agua: 0.4 });
  s.recipientes["D-204"].T = 28;
  s.recipientes["D-204"].pGas = 0.2;
  s.recipientes["S-204"].m = masa({ tol: 140, agua: 0.3 }); // la bola queda llena de tolueno tras el secado
  s.recipientes["S-204"].pGas = 0.2;
  inertes(s, 0.012, 0.25); // casi todo es vapor de tolueno (Raoult: 0,85 × 0,221 bar a 64,5 °C)
  s.r.hirviendo = true;
  s.r.tv = 61.6;
  // Agitación, camisa al límite y vacío
  motor(s, "M-204");
  s.inputs.agitSp = 90;
  s.r.rpm = 90;
  s.inputs.lazos["TIC-204"] = { ...s.inputs.lazos["TIC-204"], on: true, modo: "AUTO", sp: 70, limiteDT: 50 };
  s.inputs.lazos["TIC-204J"] = { ...s.inputs.lazos["TIC-204J"], modo: "CAS" };
  s.inputs.lazos["PIC-204"] = { ...s.inputs.lazos["PIC-204"], on: true, modo: "AUTO", sp: 200, out: -45, pModo: "vacio" };
  s.inputs.frio = "agua";
  s.r.tcu = { ...s.r.tcu, medio: "agua", u: 93, jSpCalc: 114.5, iMasa: 40, iJacket: 60 };
  s.r.tj = 88;
  s.r.tjIn = 89.7;
  s.r.tjOut = 86.3;
  lazoValvula(s, "TV-204H", 93);
  lazoValvula(s, "PV-204P", 45);
  motor(s, "P-206");
  valvula(s, "XV-204D");
  // Caudales
  s.caudales["R204-E204"] = 500; // kg/h a unos 50 kW (`destilacion-a-fondo`)
  s.caudales["E204-D204"] = 500;
  s.caudales["CW-E204"] = 20;
  s.caudales["E204-E204V"] = 0.01;
  s.caudales["E204V-VACIO"] = 180 * 0.45;
  s.caudales["VAPOR-E204H"] = 96; // 55 kW / unos 2070 kJ/kg de vapor de 6 bar g
  s.caudales["TCU-CAMISA"] = P2.circNominal;
  s.caudales["CAMISA-TCU"] = P2.circNominal;
  s.eventos.push(
    { t: h(18, 30), texto: "Cerrar XV-204SP" },
    { t: h(18, 31), texto: "Abrir XV-204D" },
    { t: h(18, 32), texto: "PIC-204: modo vacio, consigna 400,00" },
    { t: h(19, 12), texto: "PIC-204: consigna 200,00" },
  );
  // Tendencia de ejemplo de la última hora (una muestra cada 10 s)
  for (let t = s.t - 3600; t <= s.t; t += 10) {
    const x = (t - (s.t - 3600)) / 3600;
    const pAbs = Math.max(200, 400 - Math.floor((x * 60) / 10) * 50);
    s.hist.push({
      t, tm: 66 - 1.5 * x, tj: 89 - x, tjIn: 90.7 - x, tjOut: 87.3 - x, sp: 70, p: pAbs / 1000 - P2.pAtm, pAbs,
      feed: 0, nivel: volumen(s, "R-204") + 545 * (1 - x) * 0.5, rpm: 90, tv: 63 - 1.4 * x, lr: 272 + 273 * x, cond: 0,
    });
  }
  return s;
}

/* ───────────────────────────── Catálogo ───────────────────────────── */

export type Fixture = { id: string; titulo: string; paso: PasoId; descripcion: string; crear: () => State };

export const FIXTURES: Fixture[] = [
  {
    id: "inicio", titulo: "Inicio del lote (06:00)", paso: "previas", crear: inicio,
    descripcion: "R-204 limpio y vacío, con aire; HT-211 con 2650 kg, HT-213 con 800 kg, HT-214 con 300 kg a 6 °C, HT-205 con 650 kg; HT-212 y receptores vacíos; P-204J en marcha; XV-CC abierta.",
  },
  {
    id: "carga", titulo: "Carga desde HT-211 a medias (06:43)", paso: "carga", crear: cargaAMedias,
    descripcion: "Inertizado (O₂ 0,17 %); HV-211 al 100 % y XV-211 abierta; 1300 kg en el R-204 y 1350 kg en HT-211; unos 190 L/min por gravedad; el PIC-204 ventea lo que desplaza el líquido; objetivo WQ-211 2610 kg (solo avisa).",
  },
  {
    id: "decantacion2", titulo: "Decantación 2 en la bola S-206 (15:26)", paso: "decantacion2", crear: decantacionBola,
    descripcion: "Agitador parado hace 13,5 min: el reactor reposa con la acuosa del lavado 2 en el fondo; XV-204F, HV-204F y XV-206 abiertas; la bola de fondo S-206 lleva unos 350 L de acuosa clara.",
  },
  {
    id: "destilacion", titulo: "Concentración a vacío (19:22)", paso: "concentracion", crear: destilacion,
    descripcion: "200 mbar abs, masa a 64,5 °C hirviendo, camisa a 88 °C (TCU al 93 %), XV-204D abierta: unos 500 kg/h de destilado; D-204 con unos 545 L; T-207 con los dos lavados y las purgas de S-204.",
  },
];

/** Comprobación rápida de coherencia (la usará check:sim): masas positivas y nada por encima de su capacidad. */
export function revisarFixture(s: State): string[] {
  const errores: string[] = [];
  for (const [id, r] of Object.entries(s.recipientes)) {
    for (const [c, kg] of Object.entries(r.m)) if (kg < 0) errores.push(`${id}: ${c} negativo`);
    const cap = RECIPIENTES[id as keyof typeof RECIPIENTES].capacidadL;
    if (litros(r.m) > cap) errores.push(`${id}: ${Math.round(litros(r.m))} L por encima de ${cap} L`);
  }
  for (const id of Object.keys(s.caudales)) if (!(id in LINEAS)) errores.push(`Línea desconocida ${id}`);
  if (kgTotal(s.recipientes["R-204"].m) < 0) errores.push("R-204 negativo");
  return errores;
}
