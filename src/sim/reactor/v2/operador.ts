// Reactor R-204 v2: operador automático que lleva el lote como pide la hoja usando SOLO `mandar` y `step` (como la
// pantalla), anota cada dato al momento y firma cada paso. Lo usan `tramos.ts` (puntos de partida B–E) y check:sim-v2
// (prueba 16: el lote bien hecho no tiene hallazgos críticos ni mayores).

import { PASOS } from "./hoja";
import { anotar, newHoja, valorParaAnotar, type Hoja } from "./hoja";
import { lecturas, mandar, newState, step, tmReal, volumen } from "./model";
import type { Comando, Fault, PasoId, State, TramoId } from "./tipos";

export type Lote = { s: State; h: Hoja };

/** Lleva un lote bien hecho desde el principio hasta antes del tramo `hasta` (o entero). */
export function loteBienHecho(o: { hasta?: TramoId; averias?: Fault[]; destinoHoja?: State["destinoHoja"]; cada?: (s: State) => void; incidencias?: string } = {}): Lote {
  const s = newState({ averias: o.averias, destinoHoja: o.destinoHoja });
  const h = newHoja();
  const ORDEN: TramoId[] = ["A", "B", "C", "D", "E"];
  const parar = (t: TramoId) => o.hasta !== undefined && ORDEN.indexOf(t) >= ORDEN.indexOf(o.hasta);
  const m = (c: Comando) => mandar(s, c);
  const L = (tag: string) => lecturas(s)[tag]?.valor;
  const nota = (...ids: string[]) => ids.forEach((id) => anotar(h, s, id, valorParaAnotar(s, id)));
  const firma = (p: PasoId) => { h.firmas[p] = s.t; };
  const relevos = () => {
    if ((s.t === 8 * 3600 + 1 || s.t === 16 * 3600 + 1)) {
      const prev = h.entries.relevo?.value ?? "";
      anotar(h, s, "relevo", `${prev}${prev ? " | " : ""}Relevo de las ${s.t > 16 * 3600 ? "22:00" : "14:00"}: lote en curso, sin incidencias.`);
    }
  };
  const hasta = (cond: () => boolean, max: number) => {
    for (let k = 0; k < max; k++) {
      step(s, 1);
      relevos();
      if (o.cada) o.cada(s);
      if (cond()) return true;
    }
    return false;
  };
  const espera = (sec: number) => hasta(() => false, sec);
  const campo = () => hasta(() => s.campo.length === 0, 600);
  const xv = (id: string, abrir: boolean) => { m({ tipo: "valvula", id: id as never, valor: abrir ? 100 : 0 }); hasta(() => (abrir ? s.valvulas[id as never as "XV-211"].pos >= 95 : s.valvulas[id as never as "XV-211"].pos <= 5), 30); };
  const hv = (id: string, pct: number) => { m({ tipo: "valvula", id: id as never, valor: pct }); campo(); };
  const motor = (id: string, marcha: boolean) => { hasta(() => m({ tipo: "motor", id: id as never, marcha }) === null, 120); };
  const lazo = (id: "TIC-204" | "TIC-204J" | "PIC-204" | "FIC-205", cambios: object) => m({ tipo: "lazo", id, cambios });
  const cron = (id: string) => s.cronometros.find((c) => c.id === id)!;
  const estable = (sp: number, seg: number, max: number) => { let k = 0; return hasta(() => (k = Math.abs(tmReal(s) - sp) <= 0.5 ? k + 1 : 0) >= seg, max); };

  // ── Tramo A ──
  nota("estado", "fondo", "pdisco", "barrera", "n2", "ht211", "ht213", "ht214", "ht205", "d204", "tcu");
  firma("previas");
  lazo("PIC-204", { on: true, modo: "AUTO", pModo: "vacio", sp: 200 });
  for (let c = 0; c < 3; c++) {
    motor("P-206", true);
    hasta(() => s.recipientes["R-204"].pGas * 1000 <= 200, 3600);
    motor("P-206", false);
    xv("XV-204N", true);
    hasta(() => s.recipientes["R-204"].pGas * 1000 >= 990, 3600);
    xv("XV-204N", false);
    espera(2);
  }
  lazo("PIC-204", { pModo: "presion", sp: 0.05 });
  espera(60);
  nota("ciclo1", "ciclo2", "ciclo3", "o2");
  firma("inertizacion");
  m({ tipo: "preseleccion", id: "WQ-211", kg: 2610, preaviso: 50 });
  hv("HV-211", 50);
  xv("XV-211", true);
  hasta(() => volumen(s, "R-204") >= 300, 3600);
  hv("HV-211", 100);
  hasta(() => s.totales["WQ-211"] >= 2605, 3 * 3600);
  xv("XV-211", false);
  hv("HV-211", 0);
  nota("cargado", "caudalIni", "nivelCarga");
  firma("carga");
  motor("M-204", true);
  m({ tipo: "agitador", sp: 90 });
  espera(60);
  nota("rpm");
  firma("agitacion");
  lazo("TIC-204J", { modo: "CAS" });
  lazo("TIC-204", { on: true, modo: "AUTO", sp: 70 });
  hasta(() => s.pausas.some((p) => p.tipo === "consigna"), 4 * 3600);
  nota("horaCal");
  espera(600);
  nota("tmCal");
  firma("calentamiento");
  m({ tipo: "preseleccion", id: "FQ-205", kg: 600 });
  lazo("FIC-205", { modo: "AUTO", sp: 600 });
  xv("XV-205", true);
  motor("P-205", true);
  espera(5);
  nota("iniAd");
  hasta(() => s.registros.finAdicion !== null && !s.inputs.motores["P-205"], 8 * 3600);
  espera(5);
  nota("finAd", "kgB", "tminAd", "tmaxAd");
  firma("adicion");
  espera(300);
  xv("XV-204RF", true);
  lazo("TIC-204", { sp: 120 });
  hasta(() => s.registros.inicioReflujo !== null, 4 * 3600);
  espera(600);
  nota("iniRef", "tmRef");
  hasta(() => cron("reflujo").cumplido !== null, 6 * 3600);
  nota("finRef");
  firma("reflujo");
  m({ tipo: "campo", accion: "muestra", que: "ipc" });
  campo();
  nota("horaIpc");
  m({ tipo: "frio", valor: "glicol" });
  lazo("TIC-204", { sp: 55 });
  hasta(() => s.samples.some((x) => x.que === "ipc" && x.ready <= s.t), 3600);
  nota("bRes", "imp");
  firma("ipc");
  if (parar("B")) return fin("B");

  // ── Tramo B ──
  hasta(() => tmReal(s) <= 56, 6 * 3600);
  nota("tmFin");
  firma("enfriamiento");
  m({ tipo: "agitador", sp: 80 });
  m({ tipo: "preseleccion", id: "WQ-213", kg: 800, preaviso: 30 });
  hv("HV-213", 25);
  xv("XV-213", true);
  espera(5);
  nota("iniBic");
  hasta(() => s.totales["WQ-213"] >= 797, 2 * 3600);
  xv("XV-213", false);
  hv("HV-213", 0);
  nota("kgBic", "finBic", "pmaxBic");
  hasta(() => cron("agitLavado1").cumplido !== null, 3600);
  motor("M-204", false);
  espera(30);
  nota("paroAg1");
  firma("lavado1");
  m({ tipo: "preseleccion", id: "WQ-212A", kg: 600, preaviso: 30 });
  xv("XV-212A", true);
  hasta(() => s.totales["WQ-212A"] >= 598, 3600);
  xv("XV-212A", false);
  hasta(() => cron("reposo1").cumplido !== null, 3 * 3600);
  m({ tipo: "campo", accion: "muestra", que: "ph" });
  campo();
  hasta(() => s.samples.some((x) => x.que === "ph" && x.ready <= s.t), 600);
  nota("ph1", "interfase1");
  xv("XV-207", true);
  xv("XV-204F", true);
  espera(5);
  nota("iniDec1");
  const k207 = () => s.recipientes["T-207"].m;
  const kg0 = Object.values(k207()).reduce((a, b) => a + b, 0);
  hasta(() => Object.values(k207()).reduce((a, b) => a + b, 0) - kg0 >= 880, 3600);
  m({ tipo: "valvula", id: "HV-204F", valor: 30 }); // se va a campo; mientras, se vigila la mirilla y AI-204C
  hasta(() => s.alarms.some((a) => a.id === "AAL-204C" && a.active), 3600);
  xv("XV-204F", false);
  xv("XV-207", false);
  hv("HV-204F", 100);
  espera(30);
  nota("finDec1", "kgAcuosa1");
  firma("decantacion1");
  m({ tipo: "preseleccion", id: "WQ-212", kg: 600, preaviso: 30 });
  motor("M-204", true);
  hv("HV-212", 100);
  xv("XV-212", true);
  hasta(() => s.totales["WQ-212"] >= 597 || volumen(s, "HT-212") < 1, 3600);
  xv("XV-212", false);
  hv("HV-212", 0);
  nota("kgAgua");
  hasta(() => cron("agitLavado2").cumplido !== null, 3600);
  motor("M-204", false);
  espera(30);
  nota("paroAg2");
  firma("lavado2");
  hasta(() => cron("reposoR2").cumplido !== null, 3600);
  nota("reposoR2");
  xv("XV-206", true);
  xv("XV-204F", true);
  hasta(() => L("SG-204F") === "Orgánica amarilla", 3600);
  xv("XV-204F", false);
  espera(5);
  xv("XV-206", false);
  espera(10);
  nota("iniBola");
  hasta(() => cron("reposoBola").cumplido !== null, 3600);
  nota("interfase2");
  xv("XV-206W", true);
  xv("XV-206F", true);
  espera(5);
  nota("finBola");
  hasta(() => (L("LI-206I") as number) < 40 || s.alarms.some((a) => a.id === "AAL-206C" && a.active), 3600);
  m({ tipo: "valvula", id: "HV-206F", valor: 30 });
  hasta(() => s.alarms.some((a) => a.id === "AAL-206C" && a.active), 3600);
  xv("XV-206F", false);
  xv("XV-206W", false);
  hv("HV-206F", 100);
  espera(30);
  nota("kgAcuosa2");
  xv("XV-206R", true);
  xv("XV-206F", true);
  motor("P-208", true);
  hasta(() => !s.inputs.motores["P-208"], 1800);
  xv("XV-206F", false);
  xv("XV-206R", false);
  nota("bolaVacia");
  firma("decantacion2");
  if (parar("C")) return fin("C");

  // ── Tramo C ──
  motor("M-204", true);
  m({ tipo: "agitador", sp: 90 });
  xv("XV-204SP", true);
  xv("XV-204RF", false);
  lazo("TIC-204", { sp: 120 });
  m({ tipo: "frio", valor: "agua" });
  hasta(() => s.registros.iniSecado !== null, 4 * 3600);
  nota("iniSec");
  hasta(() => s.registros.horaTv109 !== null, 4 * 3600);
  nota("horaTv", "tvFin");
  xv("XV-204S", true);
  hasta(() => (L("LI-204I") as number) <= 0.5, 1800);
  xv("XV-204S", false);
  espera(5);
  nota("purgas");
  firma("secado");
  lazo("TIC-204", { sp: 70 });
  hasta(() => tmReal(s) <= 70.5, 3 * 3600);
  xv("XV-204SP", false);
  xv("XV-204D", true);
  lazo("PIC-204", { pModo: "vacio", sp: 400 });
  motor("P-206", true);
  const t0 = s.t;
  hasta(() => {
    const esc = Math.max(200, 400 - Math.floor((s.t - t0) / 600) * 50);
    if (s.inputs.lazos["PIC-204"].sp > esc) lazo("PIC-204", { sp: esc });
    return volumen(s, "R-204") <= 2200;
  }, 6 * 3600);
  lazo("TIC-204", { sp: 60 });
  xv("XV-204D", false);
  espera(60);
  nota("pmin", "tmaxConc", "volFinal", "volDest");
  firma("concentracion");
  m({ tipo: "campo", accion: "muestra", que: "kf" });
  campo();
  nota("horaKf");
  // El vacío se rompe con nitrógeno: sin N₂ en la red (N2L) se mantiene el vacío y se espera
  hasta(() => !s.alarms.some((a) => a.id === "N2L" && a.active), 4 * 3600);
  motor("P-206", false);
  lazo("PIC-204", { pModo: "presion", sp: 0.05 });
  hasta(() => s.samples.some((x) => x.que === "kf" && x.ready <= s.t), 3600);
  nota("kf");
  firma("ipc2");
  if (parar("D")) return fin("D");

  // ── Tramo D ──
  m({ tipo: "frio", valor: "glicol" });
  lazo("TIC-204", { sp: 52, limiteDT: 15 });
  estable(52, 300, 3 * 3600);
  m({ tipo: "campo", accion: "sembrar", kg: 3 });
  campo();
  nota("tSiembra", "kgSemilla");
  anotar(h, s, "loteSemilla", "AX22-SM-0101");
  hasta(() => cron("maduracion").cumplido !== null, 3600);
  nota("aspecto");
  firma("siembra");
  lazo("TIC-204", { rampa: { destino: 3, porHora: 16 } });
  espera(5);
  nota("iniRampa");
  hasta(() => s.inputs.lazos["TIC-204"].rampa === null, 8 * 3600);
  espera(5);
  nota("finRampa");
  hasta(() => cron("mantenimiento").cumplido !== null, 4 * 3600);
  nota("tFinal", "finMant", "maxDTcrist");
  firma("cristalizacion");
  const dest = s.destinoHoja === "C-215" ? "XV-210C" : "XV-210F";
  xv(dest, true);
  xv("XV-210", true);
  xv("XV-204F", true);
  motor("P-207", true);
  espera(5);
  nota("destino", "iniDesc");
  hasta(() => volumen(s, "R-204") < 400, 3 * 3600);
  m({ tipo: "preseleccion", id: "WQ-214", kg: 300, preaviso: 20 });
  hv("HV-214", 100);
  let sin = 0;
  hasta(() => volumen(s, "R-204") < 30 || (sin = s.caudales["FONDO-P207"] < 1 ? sin + 1 : 0) >= 60, 3 * 3600);
  xv("XV-214", true);
  hasta(() => s.totales["WQ-214"] >= 297 || volumen(s, "HT-214") < 0.5, 3600);
  xv("XV-214", false);
  hv("HV-214", 0);
  sin = 0;
  hasta(() => !s.inputs.motores["P-207"] || (sin = s.caudales["FONDO-P207"] < 1 ? sin + 1 : 0) >= 60, 3600);
  motor("P-207", false);
  xv("XV-204F", false);
  xv("XV-210", false);
  xv(dest, false);
  xv("XV-204R", true);
  motor("P-209", true);
  hasta(() => !s.inputs.motores["P-209"], 3600);
  xv("XV-204R", false);
  espera(1200);
  nota("finDesc", "kgAclarado", "l208", "kgDesc", "volD204");
  firma("descarga");
  if (parar("E")) return fin("E");

  // ── Tramo E ──
  m({ tipo: "totalizadorACero", id: "WQ-211" });
  m({ tipo: "preseleccion", id: "WQ-211", kg: 260, preaviso: 20 });
  hv("HV-210", 100);
  xv("XV-210A", true);
  motor("P-210", true);
  hasta(() => s.totales["WQ-211"] >= 259, 3600);
  motor("P-210", false);
  xv("XV-210A", false);
  hv("HV-210", 0);
  m({ tipo: "totalizadorACero", id: "WQ-211" });
  hv("HV-211", 100);
  xv("XV-211", true);
  hasta(() => s.totales["WQ-211"] >= 258, 3600);
  xv("XV-211", false);
  hv("HV-211", 0);
  nota("kgLimp");
  m({ tipo: "frio", valor: "agua" });
  lazo("TIC-204", { sp: 60, limiteDT: 50 });
  hasta(() => cron("limpieza").cumplido !== null, 6 * 3600);
  nota("tLimp", "minLimp");
  lazo("TIC-204", { sp: 20 });
  xv("XV-209", true);
  xv("XV-204F", true);
  hasta(() => volumen(s, "R-204") < 0.5, 3600);
  xv("XV-204F", false);
  xv("XV-209", false);
  m({ tipo: "etiqueta", valor: "Sucio" });
  nota("estadoFin");
  firma("limpieza");
  if (o.incidencias) anotar(h, s, "incidencias", o.incidencias);
  m({ tipo: "ackAlarma" });
  firma("cierre");
  return { s, h };

  function fin(t: TramoId): Lote {
    if (o.incidencias) anotar(h, s, "incidencias", o.incidencias);
    s.tramo = t;
    return { s, h };
  }
}

/** Pasos de la hoja (para comprobar que el operador firma todos). */
export const PASOS_HOJA = PASOS.map((p) => p.id);
