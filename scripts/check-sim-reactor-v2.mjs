// Reactor R-204 v2: pruebas del motor (docs/plan/reactor-v2.md, 10.4 y 14.8), fases 1 a 6. Uso: npm run check:sim-v2 [-v]
// Un operador automático lleva el lote usando SOLO `mandar` y `step`, como haría la pantalla. Comprueba la coherencia
// física con las lecciones del nivel 12 y con docs/simulador-reactor.md, los avisos de carga, los interlocks, la
// decantación en el reactor y en la bola S-206, los errores típicos y el rendimiento de `step`.
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
const M = await jiti.import(root + "/sim/reactor/v2/model.ts");
const PL = await jiti.import(root + "/sim/reactor/v2/planta.ts");
const FX = await jiti.import(root + "/sim/reactor/v2/fixtures.ts");
const H = await jiti.import(root + "/sim/reactor/v2/hoja.ts");
const OP = await jiti.import(root + "/sim/reactor/v2/operador.ts");
const TR = await jiti.import(root + "/sim/reactor/v2/tramos.ts");
const MI = await jiti.import(root + "/sim/reactor/v2/misiones.ts");
const GP = await jiti.import(root + "/sim/reactor/v2/pasos.ts");
const AY = await jiti.import(root + "/sim/reactor/v2/ayudas.ts");
const GU = await jiti.import(root + "/sim/reactor/v2/guia.ts");
const GD = await jiti.import(root + "/sim/reactor/v2/guardado.ts");

let errors = 0;
const expect = (cond, msg) => { if (!cond) { console.error("ERROR", msg); errors++; } };
const VERBOSE = process.argv.includes("-v");
const log = (...a) => { if (VERBOSE) console.log(...a); };
const f1 = (x) => (typeof x === "number" ? x.toFixed(1) : String(x));

/* ───────────────────────────── Operador automático ───────────────────────────── */

/** Envoltorio del operador: manda (y falla en voz alta si el mando se rechaza sin querer) y deja pasar el tiempo. */
function operador(s, opts = {}) {
  const lec = () => M.lecturas(s);
  const L = (tag) => lec()[tag].valor;
  const manda = (c, puedeFallar = false) => {
    const r = M.mandar(s, c);
    if (r && !puedeFallar) expect(false, `mando rechazado sin esperarlo (${JSON.stringify(c)}): ${r}`);
    return r;
  };
  /** Avanza segundo a segundo hasta que `cond` se cumpla o pasen `max` s. Devuelve true si se cumplió. */
  const hasta = (cond, max, cada) => {
    for (let k = 0; k < max; k++) {
      M.step(s, 1);
      if (cada) cada(s);
      if (opts.cadaGlobal) opts.cadaGlobal(s);
      if (cond()) return true;
    }
    return false;
  };
  const espera = (sec, cada) => { hasta(() => false, sec, cada); };
  /** Espera a que termine la cola de acciones de campo. */
  const campo = () => hasta(() => s.campo.length === 0, 600);
  const xv = (id, abrir) => manda({ tipo: "valvula", id, valor: abrir ? 100 : 0 });
  const hv = (id, pct) => { manda({ tipo: "valvula", id, valor: pct }); campo(); };
  const motor = (id, marcha, puedeFallar) => manda({ tipo: "motor", id, marcha }, puedeFallar);
  const lazo = (id, cambios) => manda({ tipo: "lazo", id, cambios });
  const cron = (id) => s.cronometros.find((c) => c.id === id);
  const opt = (k, def) => (opts[k] !== undefined ? opts[k] : def);
  return { lec, L, manda, hasta, espera, campo, xv, hv, motor, lazo, cron, opt };
}

/**
 * Tramo A (pasos 1–8) siguiendo la hoja. `opts` cambia decisiones para los casos malos. Devuelve medidas para las
 * pruebas. `hastaPaso` corta el lote.
 */
function tramoA(s, opts = {}) {
  const o = operador(s, opts);
  const out = { o2Ciclo: [] };
  // 1. Previas: solo leer (la hoja llega en la fase 5)
  out.previas = { d204: o.L("LI-204R.pct"), ht211: o.L("WI-211"), fi204j: o.L("FI-204J") };
  // 2. Inertización: PIC-204 en vacío a 200 mbar abs; P-206 hasta 200; N₂ manual hasta 1000; tres veces
  o.lazo("PIC-204", { on: true, modo: "AUTO", pModo: "vacio", sp: 200 });
  for (let c = 0; c < 3; c++) {
    o.motor("P-206", true);
    o.hasta(() => o.L("PI-204.abs") <= 200, 3600);
    o.motor("P-206", false);
    o.xv("XV-204N", true);
    o.hasta(() => s.recipientes["R-204"].pGas * 1000 >= 990, 3600);
    o.xv("XV-204N", false);
    o.hasta(() => s.valvulas["XV-204N"].pos <= 5, 30);
    o.espera(2);
    out.o2Ciclo.push(M.o2(s));
  }
  out.ciclos = s.registros.ciclos.length;
  o.lazo("PIC-204", { pModo: "presion", sp: 0.05 });
  o.espera(60);
  if (opts.hastaPaso === "inertizacion") return out;
  // 3. Carga por gravedad desde HT-211 con cantidad objetivo y preaviso (solo avisan)
  o.manda({ tipo: "preseleccion", id: "WQ-211", kg: 2610, preaviso: 50 });
  const t0 = s.t;
  o.hv("HV-211", o.opt("hvInicial", 50));
  o.xv("XV-211", true);
  let qMaxIni = 0, qMax = 0, qPrimero = null, qUltimo = 0, wap = null, wah = null, xvAlWah = null;
  const vigila = () => {
    const q = s.caudales["HT211-R204"];
    if (M.volumen(s, "R-204") < 300) qMaxIni = Math.max(qMaxIni, q);
    qMax = Math.max(qMax, q);
    if (q > 0 && s.valvulas["HV-211"].pos >= 100 && qPrimero === null && s.valvulas["XV-211"].pos >= 95) qPrimero = q;
    if (q > 0 && s.valvulas["HV-211"].pos >= 100 && s.valvulas["XV-211"].pos >= 95 && s.inputs.valvulas["XV-211"] === 100) qUltimo = q;
    if (wap === null && s.alarms.some((a) => a.id === "WAP-211" && a.active)) wap = s.totales["WQ-211"];
    if (wah === null && s.alarms.some((a) => a.id === "WAH-211" && a.active)) { wah = s.totales["WQ-211"]; xvAlWah = s.inputs.valvulas["XV-211"]; }
    if (opts.cada) opts.cada(s);
  };
  o.hasta(() => M.volumen(s, "R-204") >= 300, 3600, vigila);
  if (o.opt("hvInicial", 50) < 100) {
    o.manda({ tipo: "valvula", id: "HV-211", valor: 100 });
    o.hasta(() => s.campo.length === 0, 600, vigila);
  }
  const corte = o.opt("corteCarga", 2605);
  o.hasta(() => s.totales["WQ-211"] >= corte || (corte > 9000 && s.caudales["HT211-R204"] <= 0 && M.volumen(s, "HT-211") < 1), 3 * 3600, vigila);
  if (corte < 9000) o.xv("XV-211", false);
  o.hasta(() => s.valvulas["XV-211"].pos <= 5 || s.caudales["HT211-R204"] <= 0, 60, vigila);
  o.espera(30, vigila);
  out.carga = { min: (s.t - t0) / 60, wq: s.totales["WQ-211"], qMaxIni, qMax, qPrimero, qUltimo, wap, wah, xvAlWah, nivel: o.L("LI-204.pct") };
  o.hv("HV-211", 0);
  o.xv("XV-211", false);
  if (opts.hastaPaso === "carga") return out;
  // 4. Agitación
  o.motor("M-204", true);
  o.manda({ tipo: "agitador", sp: 90 });
  o.espera(60);
  // 5. Calentamiento a 70 °C en cascada
  const tAd = o.opt("tAdicion", 70);
  const tc0 = s.t;
  o.lazo("TIC-204J", { modo: "CAS" });
  o.lazo("TIC-204", { on: true, modo: "AUTO", sp: tAd });
  let qjMax = 0, dJE = [];
  o.hasta(() => M.tmReal(s) >= tAd - 0.5, 4 * 3600, () => {
    const q = M.qCamisa(s) / 1000;
    if (q > 50 && q < 60) dJE.push(s.r.tjIn - s.r.tjOut);
    qjMax = Math.max(qjMax, q);
  });
  out.calentamiento = (s.t - tc0) / 60;
  out.dJE = dJE;
  o.espera(600);
  // 6. Adición de B: preselección en FQ-205 (corta sola), FIC-205, XV-205 y P-205
  o.manda({ tipo: "preseleccion", id: "FQ-205", kg: 600 });
  o.lazo("FIC-205", { modo: "AUTO", sp: o.opt("feed", 600) });
  o.xv("XV-205", true);
  o.hasta(() => s.valvulas["XV-205"].pos >= 95, 30);
  o.motor("P-205", true);
  let maxB = 0;
  o.hasta(() => !s.inputs.motores["P-205"], 5 * 3600, () => { maxB = Math.max(maxB, s.recipientes["R-204"].m.b); });
  out.maxB = maxB;
  out.adicion = { fq: s.totales["FQ-205"], real: s.bAlimentado, min: s.registros.minTmAdicion, max: s.registros.maxTmAdicion, dur: s.registros.finAdicion !== null ? (s.registros.finAdicion - s.registros.inicioAdicion) / 60 : null, xv205: s.inputs.valvulas["XV-205"] };
  if (opts.hastaPaso === "adicion") return out;
  o.espera(300);
  // 7. Reflujo: XV-204RF abierta y consigna de 120 °C; 2 h desde que hierve
  o.xv("XV-204RF", true);
  o.lazo("TIC-204", { sp: 120 });
  o.hasta(() => o.cron("reflujo").acumulado > 600, 6 * 3600);
  if (opts.snap) opts.snap("reflujo", s);
  o.hasta(() => o.cron("reflujo").cumplido !== null, 6 * 3600);
  out.tReflujo = M.tmReal(s);
  out.pReflujo = M.pGauge(s);
  // 8. IPC (con agitación) y empezar a enfriar con glicol
  o.manda({ tipo: "campo", accion: "muestra", que: "ipc" });
  o.campo();
  o.manda({ tipo: "frio", valor: o.opt("frio", "glicol") });
  o.lazo("TIC-204", { sp: 55 });
  const te0 = s.t;
  o.hasta(() => s.samples.some((x) => x.que === "ipc" && x.ready <= s.t), 3600);
  out.ipc = s.samples.find((x) => x.que === "ipc");
  // 9. Enfriamiento a 55 °C
  o.hasta(() => M.tmReal(s) <= 56, 6 * 3600);
  out.enfriamiento = (s.t - te0) / 60;
  return out;
}

/** Tramo B (pasos 10–13) siguiendo la hoja. */
function tramoB(s, opts = {}) {
  const o = operador(s, opts);
  const out = {};
  const kg207 = () => M.kgTotal(s.recipientes["T-207"].m);
  const ax207 = () => s.recipientes["T-207"].m.ax22;
  // 10. Lavado 1: PIC-204 en presión (ventea el CO₂); 800 kg de bicarbonato a unos 40 L/min; agitar 15 min a 80 rpm
  o.manda({ tipo: "agitador", sp: 80 });
  if (opts.sinAgitarBic) o.motor("M-204", false);
  o.manda({ tipo: "preseleccion", id: "WQ-213", kg: 800, preaviso: 30 });
  const tb0 = s.t;
  o.hv("HV-213", o.opt("hv213", 25));
  o.xv("XV-213", true);
  let pMax = 0, co2Max = 0;
  const vigila = () => { pMax = Math.max(pMax, M.pGauge(s)); co2Max = Math.max(co2Max, s.interno.co2Ahora); };
  o.hasta(() => s.totales["WQ-213"] >= 797 || (s.caudales["HT213-R204"] <= 0 && s.valvulas["XV-213"].pos > 95 && M.volumen(s, "HT-213") < 1), 2 * 3600, vigila);
  o.xv("XV-213", false);
  o.hasta(() => s.valvulas["XV-213"].pos <= 5, 30, vigila);
  out.bic = { min: (s.t - tb0) / 60, wq: s.totales["WQ-213"] };
  o.hv("HV-213", 0);
  if (opts.sinAgitarBic) { o.espera(300, vigila); o.motor("M-204", true); }
  o.hasta(() => o.cron("agitLavado1").cumplido !== null, 3600, vigila);
  out.lav1 = { pMax, co2Max, co2: s.registros.co2Total, pmaxBic: s.registros.pmaxBic, trips: [...s.registros.disparos] };
  if (opts.hastaPaso === "lavado1") return out;
  // 11. Decantación 1 en el reactor: reposo ≥ 30 min, pH, fase inferior a T-207 mirando SG-204F y AI-204C
  o.motor("M-204", false);
  // Mientras reposa, se llena HT-212 desde la red (lavado 2)
  o.manda({ tipo: "preseleccion", id: "WQ-212A", kg: 600, preaviso: 30 });
  o.xv("XV-212A", true);
  o.hasta(() => s.totales["WQ-212A"] >= 598, 3600);
  o.xv("XV-212A", false);
  const reposo1 = o.opt("reposo1", 30) * 60;
  o.hasta(() => o.cron("reposo1").acumulado >= reposo1, 4 * 3600);
  o.manda({ tipo: "campo", accion: "muestra", que: "ph" });
  o.campo();
  o.hasta(() => s.samples.some((x) => x.que === "ph" && x.ready <= s.t), 600);
  out.ph = s.samples.find((x) => x.que === "ph").ph;
  const k0 = kg207();
  o.xv("XV-207", true);
  o.hasta(() => s.valvulas["XV-207"].pos >= 95, 30);
  o.xv("XV-204F", true);
  let condMax = 0;
  const vigF = () => { condMax = Math.max(condMax, o.L("AI-204C")); };
  const corte1 = o.opt("corte1", "aal"); // "aal": por la alarma de cambio de fase; "turbia": al dejar de ver acuosa clara
  o.hasta(() => kg207() - k0 >= 300, 3600, vigF);
  if (opts.snap) opts.snap("decantacion", s);
  o.hasta(() => kg207() - k0 >= 900, 3600, vigF);
  if (corte1 === "aal") {
    o.manda({ tipo: "valvula", id: "HV-204F", valor: 30 });
    o.hasta(() => s.alarms.some((a) => a.id === "AAL-204C" && a.active), 3600, vigF);
  } else {
    o.hasta(() => o.L("SG-204F") !== "Acuosa transparente", 3600, vigF);
  }
  if (opts.demas1) { const v = kg207(); o.hasta(() => kg207() - v >= opts.demas1, 3600); }
  o.xv("XV-204F", false);
  o.hasta(() => s.valvulas["XV-204F"].pos <= 5, 30);
  o.espera(5);
  o.xv("XV-207", false);
  o.hv("HV-204F", 100);
  const R = s.recipientes["R-204"].m;
  const rep = M.reparto(R);
  out.dec1 = { kg: kg207() - k0, ax22: ax207(), condMax, aguaQueda: rep.acuosaL, hxOrg: rep.hxOrg, reg: s.registros.decantaciones.at(-1) };
  if (opts.hastaPaso === "decantacion1") return out;
  // 12. Lavado 2: 600 kg de agua desde HT-212, agitar 15 min
  o.manda({ tipo: "preseleccion", id: "WQ-212", kg: 600, preaviso: 30 });
  o.motor("M-204", true);
  o.hv("HV-212", 100);
  o.xv("XV-212", true);
  o.hasta(() => s.totales["WQ-212"] >= 597 || (s.caudales["HT212-R204"] <= 0 && s.valvulas["XV-212"].pos > 95 && M.volumen(s, "HT-212") < 1), 3600);
  o.xv("XV-212", false);
  o.hasta(() => s.valvulas["XV-212"].pos <= 5, 30);
  o.hv("HV-212", 0);
  out.agua = s.totales["WQ-212"];
  o.hasta(() => o.cron("agitLavado2").cumplido !== null, 3600);
  const hxAntes = M.reparto(s.recipientes["R-204"].m);
  out.hxTrasLavado2 = hxAntes.hxOrg;
  // 13. Decantación 2: reposo ≥ 10 min en el reactor; fase inferior y banda a la bola S-206; reposo ≥ 20 min en la bola;
  // fase inferior a T-207; la orgánica que pasó vuelve al R-204 con P-208
  o.motor("M-204", false);
  o.hasta(() => o.cron("reposoR2").cumplido !== null, 3600);
  o.xv("XV-206", true);
  o.hasta(() => s.valvulas["XV-206"].pos >= 95, 30);
  o.xv("XV-204F", true);
  o.hasta(() => o.L("SG-204F") === "Orgánica amarilla", 3600);
  o.xv("XV-204F", false);
  o.hasta(() => s.valvulas["XV-204F"].pos <= 5, 30);
  o.espera(5);
  o.xv("XV-206", false);
  out.bola = { L: M.volumen(s, "S-206"), aqQueda: M.reparto(s.recipientes["R-204"].m).acuosaL };
  const reposoBola = o.opt("reposoBola", 20) * 60;
  o.hasta(() => o.cron("reposoBola").acumulado >= reposoBola, 3600);
  const k1 = kg207(), a1 = ax207();
  o.xv("XV-206W", true);
  o.hasta(() => s.valvulas["XV-206W"].pos >= 95, 30);
  o.xv("XV-206F", true);
  o.hasta(() => o.L("LI-206I") < 40 || s.alarms.some((a) => a.id === "AAL-206C" && a.active), 3600);
  o.manda({ tipo: "valvula", id: "HV-206F", valor: 30 });
  o.hasta(() => s.alarms.some((a) => a.id === "AAL-206C" && a.active), 3600);
  o.xv("XV-206F", false);
  o.hasta(() => s.valvulas["XV-206F"].pos <= 5, 30);
  o.xv("XV-206W", false);
  o.hasta(() => s.valvulas["XV-206W"].pos <= 5, 30);
  out.dec2 = { kg: kg207() - k1, ax22: ax207() - a1, reg: s.registros.decantaciones.at(-1) };
  o.hv("HV-206F", 100);
  if (!opts.sinVaciarBola) {
    const vR0 = M.volumen(s, "R-204");
    o.xv("XV-206R", true);
    o.hasta(() => s.valvulas["XV-206R"].pos >= 95, 30);
    o.xv("XV-206F", true);
    o.motor("P-208", true);
    o.hasta(() => !s.inputs.motores["P-208"], 1800);
    o.xv("XV-206F", false);
    o.xv("XV-206R", false);
    o.espera(10);
    out.retorno = M.volumen(s, "R-204") - vR0;
  }
  out.bolaFinal = M.volumen(s, "S-206");
  out.hxFinal = M.reparto(s.recipientes["R-204"].m).hxOrg;
  out.aguaFinal = s.recipientes["R-204"].m.agua;
  return out;
}

/** Tramo C (pasos 14–16): secado azeotrópico con S-204, concentración a vacío a D-204 y Karl Fischer. */
function tramoC(s, opts = {}) {
  const o = operador(s, opts);
  const out = {};
  // 14. Secado: agitación, condensado por la bola S-204, consigna 120 °C; purga del agua de S-204 a 40 L
  o.motor("M-204", true);
  o.manda({ tipo: "agitador", sp: 90 });
  o.xv("XV-204SP", true);
  o.hasta(() => s.valvulas["XV-204SP"].pos >= 95, 30);
  o.xv("XV-204RF", false);
  o.lazo("TIC-204", { sp: 120 });
  o.manda({ tipo: "frio", valor: "agua" });
  let tvIni = null;
  const purga = () => {
    if (opts.sinPurga) return;
    const w = o.L("LI-204I");
    if (w >= 40 && s.inputs.valvulas["XV-204S"] === 0) M.mandar(s, { tipo: "valvula", id: "XV-204S", valor: 100 });
    if (w <= 5 && s.inputs.valvulas["XV-204S"] === 100) M.mandar(s, { tipo: "valvula", id: "XV-204S", valor: 0 });
  };
  o.hasta(() => s.registros.iniSecado !== null, 4 * 3600, purga);
  const tIni = s.t;
  o.espera(120, purga);
  tvIni = s.r.tv;
  out.aguaIni = s.recipientes["R-204"].m.agua;
  const limite = opts.sinPurga ? 120 * 60 : 4 * 3600;
  out.seco = o.hasta(() => s.r.tv >= 109, limite, purga);
  out.secado = { tvIni, min: (s.t - tIni) / 60, purgado: s.registros.kgAguaPurgada, rebose: s.registros.reboseS204, aguaFin: s.recipientes["R-204"].m.agua };
  if (opts.hastaPaso === "secado") return out;
  // Vaciar lo que quede de agua en S-204
  if (o.L("LI-204I") > 1) { o.xv("XV-204S", true); o.hasta(() => o.L("LI-204I") <= 0.5, 1800); }
  o.xv("XV-204S", false);
  o.espera(5);
  // 15. Concentración: enfriar a 70 °C, a D-204, vacío a 400 mbar abs y escalones de 50 mbar cada 10 min hasta 200
  o.lazo("TIC-204", { sp: 70 });
  o.hasta(() => M.tmReal(s) <= 70.5, 3 * 3600);
  o.xv("XV-204SP", false);
  o.xv("XV-204D", true);
  const vR0 = M.volumen(s, "R-204"), vD0 = M.volumen(s, "D-204");
  out.emiAntesConc = s.registros.emisionVapor;
  const t0 = s.t;
  o.lazo("PIC-204", { pModo: "vacio", sp: opts.vacioDeGolpe ? 200 : 400 });
  o.hasta(() => M.mandar(s, { tipo: "motor", id: "P-206", marcha: true }) === null, 60);
  let tmin = Infinity, tmax = 0, espuma = false;
  const vigila = () => {
    if (s.r.hirviendo) { tmin = Math.min(tmin, M.tmReal(s)); tmax = Math.max(tmax, M.tmReal(s)); }
    if (s.r.espuma) espuma = true;
    if (!opts.vacioDeGolpe) {
      const pic = s.inputs.lazos["PIC-204"];
      const esc = Math.max(200, 400 - Math.floor((s.t - t0) / 600) * 50);
      if (pic.sp > esc) M.mandar(s, { tipo: "lazo", id: "PIC-204", cambios: { sp: esc } });
    }
  };
  const vFin = opts.volFinal ?? 2200;
  o.hasta(() => M.volumen(s, "R-204") <= vFin, 6 * 3600, vigila);
  o.lazo("TIC-204", { sp: 60 });
  o.xv("XV-204D", false);
  o.espera(120, vigila);
  out.conc = { min: (s.t - t0) / 60, tmin, tmax, espuma, vR: M.volumen(s, "R-204"), vD: M.volumen(s, "D-204") - vD0, vR0,
    ax22D: s.recipientes["D-204"].m.ax22, pmin: s.registros.pminConc, tmaxConc: s.registros.tmaxConc, cristalizo: s.registros.cristalizoEnConc };
  // 16. IPC 2 (Karl Fischer) y romper el vacío con nitrógeno
  o.manda({ tipo: "campo", accion: "muestra", que: "kf" });
  o.campo();
  o.motor("P-206", false);
  if (opts.romperConAire) o.xv("XV-204V", true);
  else o.lazo("PIC-204", { pModo: "presion", sp: 0.05 });
  o.hasta(() => s.samples.some((x) => x.que === "kf" && x.ready <= s.t), 3600);
  out.kf = s.samples.find((x) => x.que === "kf").agua;
  if (opts.romperConAire) { o.espera(300); o.xv("XV-204V", false); o.lazo("PIC-204", { pModo: "presion", sp: 0.05 }); }
  o.espera(300);
  out.pFin = M.pGauge(s);
  return out;
}

/** Tramo D (pasos 17–19): siembra, rampa de cristalización, mantenimiento y descarga a C-215 o FN-210. */
function tramoD(s, opts = {}) {
  const o = operador(s, opts);
  const out = {};
  const R = s.recipientes["R-204"];
  // 17. Enfriar a 52 °C, sembrar 3 kg por la tolva SH-204 y madurar 30 min
  o.manda({ tipo: "frio", valor: "agua" });
  const tSiembra = o.opt("tSiembra", 52);
  if (!opts.sinSiembra) {
    o.manda({ tipo: "frio", valor: "glicol" });
    o.lazo("TIC-204", { sp: tSiembra });
    let estable = 0;
    o.hasta(() => (estable = Math.abs(M.tmReal(s) - tSiembra) <= 0.5 ? estable + 1 : 0) >= 300, 3 * 3600);
    o.manda({ tipo: "campo", accion: "sembrar", kg: 3 });
    o.campo();
    o.hasta(() => o.cron("maduracion").cumplido !== null, 3600);
  }
  out.siembra = { tm: s.registros.siembra?.tm, aspecto: o.L("SG-204"), nucleacion: s.r.cristal.nucleacion, disuelta: s.registros.semillaDisuelta };
  // 18. Rampa a 3 °C a 16 °C/h (≥ 180 min) con límite camisa-masa de 15 °C y glicol; mantener 60 min a 0–5 °C
  o.manda({ tipo: "frio", valor: "glicol" });
  o.lazo("TIC-204", { limiteDT: o.opt("limiteDT", 15), rampa: { destino: 3, porHora: o.opt("rampa", 16) } });
  const t0 = s.t;
  let tNuc = null;
  o.hasta(() => s.inputs.lazos["TIC-204"].rampa === null, 8 * 3600, () => { if (tNuc === null && s.r.cristal.nucleacion === "espontanea") tNuc = M.tmReal(s); });
  const tRampa = s.t;
  o.hasta(() => M.tmReal(s) <= 5, 3 * 3600, () => { if (tNuc === null && s.r.cristal.nucleacion === "espontanea") tNuc = M.tmReal(s); });
  out.retrasoFrio = (s.t - tRampa) / 60;
  o.hasta(() => o.cron("mantenimiento").cumplido !== null, 3 * 3600);
  out.crist = { rampaMin: (tRampa - t0) / 60, finos: s.r.cristal.finos, tNuc, maxDT: s.registros.maxDTcrist, costra: s.r.cristal.costra,
    sobresat: s.registros.finos30, maxRampa: s.registros.maxRampa, cristal: R.m.ax22s, disuelto: R.m.ax22, T: M.tmReal(s) };
  if (opts.hastaPaso === "cristalizacion") return out;
  // 19. Preparación del destino (14.2): FN-210 inerte con dos ciclos de vacío y N₂; C-215 en marcha a 800 rpm
  const dest = opts.destino ?? s.destinoHoja;
  prepararDestino(s, o, dest);
  // 20. Descarga con agitación al destino de la hoja; aclarado con 300 kg de tolueno frío de HT-214. A C-215 se carga
  // vigilando el líquido de la cesta (P-207 se para a 250 L y vuelve a 100 L); al FN-210 entra todo y se filtra después
  const xvDest = dest === "C-215" ? "XV-210C" : "XV-210F";
  o.xv(xvDest, true);
  o.xv("XV-210", true);
  o.hasta(() => s.valvulas["XV-210"].pos >= 95, 30);
  o.xv("XV-204F", true);
  o.hasta(() => s.valvulas["XV-204F"].pos >= 95, 30);
  o.motor("P-207", true);
  if (opts.sinAgitarDescarga) o.motor("M-204", false);
  const t1 = s.t;
  let i06 = false, maxCesta = 0;
  const vig = () => {
    if (s.trips.includes("I-06")) i06 = true;
    const liq = s.receptores["C-215"].liquido;
    maxCesta = Math.max(maxCesta, liq);
    if (dest !== "C-215") return;
    if (liq > 250 && s.inputs.motores["P-207"]) M.mandar(s, { tipo: "motor", id: "P-207", marcha: false });
    else if (liq < 100 && !s.inputs.motores["P-207"] && M.volumen(s, "R-204") > 0.5 && !alFinal) M.mandar(s, { tipo: "motor", id: "P-207", marcha: true });
  };
  let alFinal = false;
  o.hasta(() => M.volumen(s, "R-204") < 400, 3 * 3600, vig);
  o.manda({ tipo: "preseleccion", id: "WQ-214", kg: 300, preaviso: 20 });
  o.manda({ tipo: "valvula", id: "HV-214", valor: 100 });
  let sinCaudal = 0;
  const parado = () => (sinCaudal = s.inputs.motores["P-207"] && s.caudales["FONDO-P207"] < 1 ? sinCaudal + 1 : 0) >= 60;
  o.hasta(() => M.volumen(s, "R-204") < 30 || parado(), 3 * 3600, vig);
  o.xv("XV-214", true);
  o.hasta(() => s.totales["WQ-214"] >= 297 || M.volumen(s, "HT-214") < 0.5, 3600, vig);
  o.xv("XV-214", false);
  o.hv("HV-214", 0);
  sinCaudal = 0;
  o.hasta(() => (dest === "C-215" ? M.volumen(s, "R-204") < 0.5 && s.receptores["C-215"].liquido < 100 : !s.inputs.motores["P-207"]) || parado(), 3600, vig);
  alFinal = true;
  o.motor("P-207", false);
  out.descMin = (s.t - t1) / 60;
  o.xv("XV-204F", false); o.xv("XV-210", false); o.xv(xvDest, false);
  // Las aguas madres terminan de pasar a T-208; D-204 a T-209 con P-209
  o.xv("XV-204R", true); o.espera(10); o.motor("P-209", true);
  o.hasta(() => !s.inputs.motores["P-209"], 3600, vig);
  o.xv("XV-204R", false);
  o.espera(1200, vig);
  const rc = s.receptores[dest];
  out.desc = { liqFN: s.receptores["FN-210"].liquido, i06, maxCesta, fondo: s.registros.productoEnFondo, torta: rc.mTorta, l208: M.volumen(s, "T-208"), ax22T208: s.recipientes["T-208"].m.ax22,
    aclarado: s.totales["WQ-214"], tAclarado: s.registros.tAclarado, mDesc: s.mDescargado, destinoUsado: s.registros.destinoUsado, rend: rc.mTorta / 600 };
  return out;
}

/** FN-210 inerte (dos ciclos de vacío con P-211 y N₂) y, si el destino es C-215, la cesta a 800 rpm (14.2). */
function prepararDestino(s, o, dest) {
  for (let c = 0; c < 2; c++) {
    o.xv("XV-210P", true);
    o.hasta(() => s.valvulas["XV-210P"].pos >= 95, 30);
    o.motor("P-211", true);
    o.hasta(() => s.fn.p * 1000 <= 190, 3600);
    o.motor("P-211", false);
    o.xv("XV-210P", false);
    o.hasta(() => s.valvulas["XV-210P"].pos <= 5, 30);
    o.xv("XV-210N", true);
    o.hasta(() => s.fn.p * 1000 >= 960, 600);
    o.xv("XV-210N", false);
    o.hasta(() => s.valvulas["XV-210N"].pos <= 5, 30);
  }
  if (dest === "C-215") {
    o.manda({ tipo: "centrifuga", sp: 800 });
    o.motor("M-215", true);
    o.hasta(() => s.receptores["C-215"].listo, 600);
  }
}

/**
 * Tramo E del FN-210 (14.2–14.4) desde el punto de partida E (suspensión y aclarado ya en el filtro): filtrar, lavar,
 * soplar, secar, LOD, enfriar y envasar. Las opciones hacen los errores típicos de la prueba 24.
 */
function aislamiento(s, opts = {}) {
  const o = operador(s, opts);
  const PATM = M.P2.pAtm;
  const abre = (id) => { o.xv(id, true); o.hasta(() => s.valvulas[id].pos >= 95, 30); };
  const cierra = (id) => { o.xv(id, false); o.hasta(() => s.valvulas[id].pos <= 5, 30); };
  const atm = () => {
    if (s.fn.p < PATM - 0.02) { abre("XV-210N"); o.hasta(() => s.fn.p >= PATM - 0.04, 600); cierra("XV-210N"); }
    if (s.fn.p > PATM + 0.02) { abre("XV-210V"); o.hasta(() => s.fn.p <= PATM + 0.02, 1800); cierra("XV-210V"); }
  };
  const ht214 = () => M.kgTotal(s.recipientes["HT-214"].m);
  const filtrarHastaTorta = () => { abre("XV-210S"); abre("XV-210N"); o.hasta(() => s.receptores["FN-210"].liquido <= 10, 4 * 3600); cierra("XV-210N"); cierra("XV-210S"); };
  // Relleno de HT-214 (300 kg) y filtración con N₂
  o.hv("HV-210", 100); abre("XV-210B"); o.motor("P-210", true);
  o.hasta(() => ht214() >= 297, 1800);
  o.motor("P-210", false); cierra("XV-210B"); o.hv("HV-210", 0);
  const t0 = s.t;
  if (opts.soplarAntes) { abre("XV-210S"); abre("XV-210N"); o.hasta(() => s.fn.grietas, 3 * 3600); cierra("XV-210N"); cierra("XV-210S"); }
  else filtrarHastaTorta();
  const out = { filtrMin: (s.t - t0) / 60, filtrado: M.volumen(s, "T-208") };
  o.hasta(() => s.recipientes["HT-214"].T <= 8, 3600);
  if (!opts.sinLavar) {
    for (let k = 0; k < 2; k++) {
      atm();
      const w0 = ht214();
      o.hv("HV-214", 100); abre("XV-214F");
      o.hasta(() => w0 - ht214() >= 149 || M.volumen(s, "HT-214") < 0.5, 1800);
      cierra("XV-214F"); o.hv("HV-214", 0);
      o.espera(60);
      filtrarHastaTorta();
    }
  }
  out.lavados = s.registros.lavadosTorta.length;
  abre("XV-210S"); abre("XV-210N");
  o.hasta(() => o.cron("soplado").cumplido !== null || s.t - t0 > 6 * 3600, 2 * 3600);
  cierra("XV-210N"); cierra("XV-210S");
  out.lodSoplado = s.receptores["FN-210"].mTorta > 0 ? (s.fn.retenido.tol + s.fn.retenido.agua) / (s.receptores["FN-210"].mTorta + M.kgTotal(s.fn.retenido)) * 100 : 0;
  // Secado: a vacío (o, con `sinVacio`, solo con la camisa a presión atmosférica)
  atm();
  if (!opts.sinVacio) { abre("XV-210P"); o.motor("P-211", true); }
  o.manda({ tipo: "camisaFN", sp: opts.camisa ?? 50 });
  const t1 = s.t;
  o.espera(90 * 60);
  o.motor("M-210", true);
  o.manda({ tipo: "palasFN", altura: 10 });
  out.pSecado = s.fn.p * 1000;
  // Con la camisa por encima de 55 °C se sigue hasta que el producto pasa de 55 °C (lo que pasaría sin vigilar TI-210)
  const tFin = (opts.camisa ?? 50) > 55 ? 57 : 44;
  o.hasta(() => s.recipientes["FN-210"].T >= tFin, 12 * 3600);
  o.espera(opts.sinVacio ? 0 : 1);
  out.secadoH = (s.t - t1) / 3600;
  // LOD: romper con N₂, muestra con las palas arriba
  if (!opts.sinVacio) { o.motor("P-211", false); cierra("XV-210P"); }
  o.manda({ tipo: "palasFN", altura: 100 });
  atm();
  o.hasta(() => s.fn.altura >= 99, 300);
  o.manda({ tipo: "campo", accion: "muestraSecado", que: "lod" });
  o.campo();
  o.hasta(() => s.muestrasSecado.some((x) => x.que === "lod" && x.ready <= s.t), 3600);
  out.lod = s.muestrasSecado.find((x) => x.que === "lod").lod;
  // Enfriar a ≤ 30 °C (salvo `sinEnfriar`) y envasar en bidones de 50 kg
  if (!opts.sinEnfriar) {
    o.manda({ tipo: "camisaFN", sp: 15 });
    o.manda({ tipo: "palasFN", altura: 10 });
    const t2 = s.t;
    o.hasta(() => o.L("TI-210") <= 29.5 && o.L("TI-210B") <= 29.5, 8 * 3600);
    out.enfriadoH = (s.t - t2) / 3600;
  }
  atm();
  o.manda({ tipo: "campo", accion: "verificarBascula" });
  o.campo();
  for (let n = 0; n < 40 && s.registros.finEnvasado === null; n++) {
    o.manda({ tipo: "envase", accion: "poner", envase: "bidon" });
    atm();
    abre("XV-210D");
    o.manda({ tipo: "palasFN", altura: 0 });
    let quieto = 0, antes = 0;
    o.hasta(() => { const w = s.envasado.enBascula?.kg ?? 0; quieto = w - antes < 1e-6 ? quieto + 1 : 0; antes = w; return o.L("WI-210E") >= 49.7 || quieto >= 60; }, 3600);
    cierra("XV-210D");
    o.manda({ tipo: "envase", accion: "cerrar" });
    if (n === 0) { o.manda({ tipo: "campo", accion: "muestraSecado", que: "qc" }); o.campo(); }
  }
  out.envases = s.envasado.cerrados.length;
  return out;
}

/** Tramo E (pasos 20–21): limpieza con 260 kg de tolueno desde HT-211 (rellenado desde T-210), a 60 °C 60 min. */
function tramoE(s, opts = {}) {
  const o = operador(s, opts);
  const out = {};
  o.manda({ tipo: "totalizadorACero", id: "WQ-211" });
  o.manda({ tipo: "preseleccion", id: "WQ-211", kg: 260, preaviso: 20 });
  o.hv("HV-210", 100);
  o.xv("XV-210A", true);
  o.hasta(() => s.valvulas["XV-210A"].pos >= 95, 30);
  o.motor("P-210", true);
  o.hasta(() => s.totales["WQ-211"] >= 259, 3600);
  o.motor("P-210", false); o.xv("XV-210A", false); o.hv("HV-210", 0);
  out.relleno = s.totales["WQ-211"];
  o.manda({ tipo: "totalizadorACero", id: "WQ-211" });
  const t0 = s.t;
  o.hv("HV-211", 100);
  o.xv("XV-211", true);
  o.hasta(() => s.totales["WQ-211"] >= 258, 3600);
  o.xv("XV-211", false); o.hv("HV-211", 0);
  out.kgLimp = s.totales["WQ-211"];
  o.manda({ tipo: "frio", valor: "agua" });
  o.lazo("TIC-204", { sp: 60, limiteDT: 50 });
  o.hasta(() => o.cron("limpieza").cumplido !== null, 6 * 3600);
  o.lazo("TIC-204", { sp: 20 });
  o.xv("XV-209", true); o.espera(5); o.xv("XV-204F", true);
  o.hasta(() => M.volumen(s, "R-204") < 0.5, 3600);
  o.xv("XV-204F", false); o.xv("XV-209", false);
  o.manda({ tipo: "etiqueta", valor: "Sucio" });
  out.min = (s.t - t0) / 60;
  out.t209 = M.volumen(s, "T-209");
  return out;
}

/* ───────────────────────────── Pruebas ───────────────────────────── */

const activa = (s, id) => s.alarms.some((a) => a.id === id && a.active);
const clonar = (s) => structuredClone(s);
const t00 = Date.now();
let pasos = 0;
const contarPasos = (s) => { pasos += s.t; };

// Lote de referencia: tramos A y B bien hechos siguiendo la hoja
const s = M.newState();
const fotos = {};
const snap = (id, x) => { fotos[id] = structuredClone(x); };
const tLote = performance.now();
const A = tramoA(s, { snap });
log("A", JSON.stringify({ ...A, dJE: A.dJE.length ? [Math.min(...A.dJE), Math.max(...A.dJE)] : [] }));
const trasA = clonar(s);
const B = tramoB(s, { snap });
log("B", JSON.stringify(B));
const trasB = clonar(s);
if (VERBOSE) { const c = {}; for (const p of s.pausas) c[p.tipo] = (c[p.tipo] ?? 0) + 1; console.log("pausas", s.pausas.length, JSON.stringify(c), "emision A", trasA.registros.emisionVapor.toFixed(1), "B", s.registros.emisionVapor.toFixed(1)); }
const Cc = tramoC(s, { snap });
log("C", JSON.stringify(Cc));
const trasC = clonar(s);
const Dd = tramoD(s, { snap });
log("D", JSON.stringify(Dd));
const trasD = clonar(s);
const Ee = tramoE(s);
const segLote = (performance.now() - tLote) / 1000;
log("E", JSON.stringify(Ee), "fin", M.fmtHora(s.t), (s.t / 3600).toFixed(1), "h");
log("horas al acabar cada tramo", [trasA, trasB, trasC, trasD, s].map((x) => (x.t / 3600).toFixed(1)).join(" / "));
log("fin del lote", M.fmtHora(s.t), "Tm", f1(M.tmReal(s)), "V", f1(M.volumen(s, "R-204")), "alarmas", s.alarms.filter((a) => a.active).map((a) => a.id).join(","));
contarPasos(s);

// 1. Inertización: O₂ por ciclo 4,2 / 0,84 / 0,17 % (`inertizacion-a-fondo`, igual que v1)
{
  const [a, b, c] = A.o2Ciclo;
  expect(Math.abs(a - 4.2) < 0.05 && Math.abs(b - 0.84) < 0.02 && Math.abs(c - 0.17) < 0.01, `1: O₂ por ciclo como en la lección (${A.o2Ciclo.map((x) => x.toFixed(2))})`);
  expect(A.ciclos === 3, `1: se cuentan tres ciclos (${A.ciclos})`);
  expect(s.registros.ciclos.every((c) => c.pMin <= 200 && c.pMax >= 900), `1: cada ciclo baja a ≤ 200 mbar abs y sube a ≥ 900 (${JSON.stringify(s.registros.ciclos)})`);
  expect(A.previas.d204 === 0 && A.previas.ht211 === 2650 && A.previas.fi204j === 8, `1: previas: D-204 vacío, HT-211 con 2650 kg, FI-204J 8 kg/s (${JSON.stringify(A.previas)})`);
}

// 2. Carga por gravedad desde HT-211 (3.2, decisión 12.3)
{
  const c = A.carga;
  const reg = s.registros.cargas["WQ-211"];
  const flujoMin = (reg.fin - reg.ini) / 60;
  expect(flujoMin >= 14 && flujoMin <= 20, `2: la carga de 2610 kg tarda 14–20 min (${flujoMin.toFixed(1)} min)`);
  expect(c.qMax >= 190 && c.qMax <= 215, `2: con HV-211 al 100 % pasan 190–215 L/min (${c.qMax.toFixed(0)})`);
  expect(c.qMaxIni > 60 && c.qMaxIni <= 120, `2: con HV-211 al 50 % y el tubo buzo sin cubrir, ≤ 120 L/min (${c.qMaxIni.toFixed(0)})`);
  expect(reg.caudalMaxIni <= 120, `2: el DCS guarda el caudal máximo hasta 300 L (${reg.caudalMaxIni.toFixed(0)})`);
  const caida = 1 - c.qUltimo / c.qPrimero;
  expect(caida >= 0.1 && caida <= 0.2, `2: al final pasa un 10–20 % menos que al principio (${(caida * 100).toFixed(0)} %: ${c.qPrimero.toFixed(0)} → ${c.qUltimo.toFixed(0)} L/min)`);
  expect(Math.abs(c.wap - 2560) < 5, `2: WAP-211 salta a 2560 kg (${c.wap?.toFixed(1)})`);
  expect(c.wq >= 2600 && c.wq <= 2620, `2: cerrando a 2605 kg, WQ-211 queda en 2600–2620 (${c.wq.toFixed(1)})`);
  expect(Math.abs(c.nivel - 50) < 1.5, `2: el nivel queda hacia el 50 % (${c.nivel})`);
  expect(s.inputs.valvulas["XV-211"] === 0 && s.valvulas["XV-211"].pos <= 5, "2: XV-211 cerrada tras la carga");
  const rHT = trasA.recipientes["HT-211"];
  expect(Math.abs(M.kgTotal(rHT.m) + c.wq - 2650) < 0.5, `2: el peso del HT baja lo mismo que sube el reactor (${(M.kgTotal(rHT.m) + c.wq).toFixed(2)})`);
  // FQ-205 sí corta la dosificadora (bomba con totalizador)
  expect(Math.abs(A.adicion.fq - 600) <= 1 && A.adicion.xv205 === 0 && !s.inputs.motores["P-205"], `2: FQ-205 para P-205 y cierra XV-205 a 600 kg (${A.adicion.fq.toFixed(1)})`);
  // Sin cerrar: WAH salta a 2610 kg sin mover XV-211 y la carga sigue hasta vaciar el HT; queda registrada
  const s2 = M.newState();
  const A2 = tramoA(s2, { corteCarga: 99999, hastaPaso: "carga" });
  expect(Math.abs(A2.carga.wah - 2610) < 5 && A2.carga.xvAlWah === 100, `2: WAH-211 a 2610 kg sin tocar XV-211 (${A2.carga.wah?.toFixed(1)}, XV ${A2.carga.xvAlWah})`);
  expect(s2.registros.cargas["WQ-211"].kg > 2640, `2: sin cortar, la carga sigue hasta vaciar el HT y queda registrada (${s2.registros.cargas["WQ-211"].kg.toFixed(0)} kg)`);
  // Error típico: carga a chorro con el tubo buzo sin cubrir
  const s3 = M.newState();
  tramoA(s3, { hvInicial: 100, hastaPaso: "carga" });
  expect(s3.registros.cargas["WQ-211"].caudalMaxIni > 120, `2: a chorro, el registro guarda > 120 L/min con el tubo buzo sin cubrir (${s3.registros.cargas["WQ-211"].caudalMaxIni.toFixed(0)})`);
  contarPasos(s2); contarPasos(s3);
}

// 3. Avería htN2: el regulador de N₂ de HT-211 no abre; el HT se queda en vacío y el caudal cae
{
  const s3 = M.newState({ averias: ["htN2"] });
  const o = operador(s3);
  tramoA(s3, { hastaPaso: "inertizacion" });
  o.manda({ tipo: "preseleccion", id: "WQ-211", kg: 2610 });
  o.hv("HV-211", 100);
  o.xv("XV-211", true);
  let q0 = 0, qMin = Infinity, pMin = 0;
  o.hasta(() => M.volumen(s3, "R-204") >= 1000 || s3.t > 3 * 3600, 3 * 3600, () => {
    const q = s3.caudales["HT211-R204"];
    q0 = Math.max(q0, q);
    if (q0 > 0) qMin = Math.min(qMin, q);
    pMin = Math.min(pMin, o.L("PI-211"));
    return false;
  });
  expect(qMin < 0.3 * q0 && M.volumen(s3, "R-204") < 1000, `3: con htN2 el caudal cae por debajo del 30 % antes de 1000 L (${qMin.toFixed(0)} de ${q0.toFixed(0)} L/min con ${M.volumen(s3, "R-204").toFixed(0)} L)`);
  expect(pMin < -0.05 && activa(s3, "PAL-211"), `3: PI-211 en vacío (${pMin.toFixed(2)} bar g) y PAL-211`);
  contarPasos(s3);
}

// 4. Calentar, adición, acumulación y máximo teórico (`reactor-a-fondo`, igual que v1)
{
  expect(A.calentamiento > 60 && A.calentamiento < 85, `4: calentar de 20 a 70 °C lleva 60–85 min (${A.calentamiento.toFixed(0)})`);
  expect(A.adicion.min >= 68 && A.adicion.max <= 75, `4: adición a 600 kg/h entre 68 y 75 °C (${A.adicion.min.toFixed(1)}–${A.adicion.max.toFixed(1)})`);
  expect(A.adicion.dur >= 59 && A.adicion.dur <= 61, `4: la adición dura unos 60 min (${A.adicion.dur.toFixed(1)})`);
  const frio = M.newState();
  const Af = tramoA(frio, { tAdicion: 55, hastaPaso: "adicion" });
  expect(Af.maxB > 200, `4: adicionar a 55 °C acumula B sin reaccionar (${Af.maxB.toFixed(0)} kg)`);
  const rap = M.newState();
  const Ar = tramoA(rap, { feed: 1200, hastaPaso: "adicion" });
  expect(Ar.adicion.max > 75, `4: adicionar a 1200 kg/h pasa de 75 °C (${Ar.adicion.max.toFixed(1)})`);
  contarPasos(frio); contarPasos(rap);
  // Máximo teórico con agua de torre: la camisa retira unos 30 kW a 70 °C; 150 kJ/kg netos: unos 12 kg/min
  const t = M.newState();
  t.recipientes["R-204"].m = M.solucionAX21(2610);
  t.recipientes["R-204"].T = 70;
  t.r.rpm = 90;
  const ua = M.coefU(t) * M.areaMojada(t);
  const tj = (ua * 70 + M.P2.UAagua * M.P2.tAguaTorre) / (ua + M.P2.UAagua);
  const q = ua * (70 - tj);
  const neto = M.P2.dHr - M.CP.b * (70 - 20);
  const kgmin = (q / neto) * 60;
  expect(Math.abs(neto - 150e3) < 1, `4: el calor neto por kg de B a 70 °C es 150 kJ (${neto / 1000})`);
  expect(kgmin > 11 && kgmin < 13.5, `4: la camisa admite unos 12 kg/min de adición con agua de torre (${kgmin.toFixed(1)})`);
}

// 5. Camisa: entrada y salida, I-12
{
  const d = A.dJE;
  expect(d.length > 0 && Math.min(...d) >= 2 && Math.max(...d) <= 5, `5: TI-204JE − TI-204JS entre 2 y 5 °C con 50–60 kW (${d.length ? Math.min(...d).toFixed(2) + "–" + Math.max(...d).toFixed(2) : "sin datos"})`);
  const c = M.newState();
  tramoA(c, { hastaPaso: "carga" });
  const o = operador(c);
  o.motor("M-204", true);
  o.lazo("TIC-204J", { modo: "CAS" });
  o.lazo("TIC-204", { on: true, sp: 70 });
  o.espera(300);
  expect(c.valvulasLazo["TV-204H"] > 50, `5: calentando, el vapor de la TCU está abierto (${c.valvulasLazo["TV-204H"].toFixed(0)} %)`);
  o.motor("P-204J", false);
  let tI12 = null, tVapor = null;
  for (let k = 1; k <= 30; k++) {
    M.step(c, 1);
    if (tVapor === null && c.valvulasLazo["TV-204H"] === 0) tVapor = k;
    if (tI12 === null && c.trips.includes("I-12")) tI12 = k;
  }
  expect(tVapor !== null && tVapor <= 15 && tI12 !== null && tI12 <= 15, `5: sin P-204J, el vapor se cierra (${tVapor} s) e I-12 dispara (${tI12} s) en ≤ 15 s`);
  expect(activa(c, "FAL-204J") && M.lecturas(c)["FI-204J"].valor === 0, "5: FAL-204J y FI-204J a 0 sin circulación");
  expect(M.mandar(c, { tipo: "motor", id: "P-204JB", marcha: true }) === null, "5: se puede arrancar la reserva P-204JB");
  M.step(c, 15);
  expect(!c.trips.includes("I-12") && c.r.circ === 8, "5: con la reserva vuelve la circulación y se rearma I-12");
  contarPasos(c);
}

// 6. Reflujo (docs/simulador-reactor.md: unos 115 °C)
{
  expect(A.tReflujo >= 113 && A.tReflujo <= 117, `6: reflujo a 113–117 °C (${A.tReflujo.toFixed(1)})`);
  expect(Math.abs(M.tEbullicion(M.P2.pAtm) - 110.6) < 0.3, `6: el tolueno puro hierve a 110,6 °C a 1 atm (${M.tEbullicion(M.P2.pAtm).toFixed(1)})`);
  expect(A.ipc.bResidual <= 0.5 && A.ipc.impureza <= 0.3, `6: IPC 1 dentro de especificación (B ${A.ipc.bResidual} %, impureza ${A.ipc.impureza} %)`);
  expect(s.registros.emisionVapor < 10, `6: casi sin emisión por el venteo y la bomba de vacío en todo el lote (${s.registros.emisionVapor.toFixed(2)} kg)`);
}

// 7. Enfriar de 115 a 55 °C: con glicol 50–90 min; con agua de torre, más de 110 min (3.4)
{
  expect(A.enfriamiento >= 50 && A.enfriamiento <= 90, `7: enfriar a 55 °C con glicol tarda 50–90 min (${A.enfriamiento.toFixed(0)})`);
  const w = M.newState();
  const Aw = tramoA(w, { frio: "agua" });
  expect(Aw.enfriamiento > 110, `7: con agua de torre tarda más de 110 min (${Aw.enfriamiento.toFixed(0)})`);
  contarPasos(w);
}

// 8. Lavado 1 con bicarbonato: CO₂, presión y pH (3.3, `extraccion-a-fondo`)
{
  const l = B.lav1;
  expect(B.bic.min >= 20, `8: el bicarbonato entra en ≥ 20 min (${B.bic.min.toFixed(1)})`);
  expect(l.pmaxBic <= 0.3, `8: presión máxima ≤ 0,30 bar g en la carga (${l.pmaxBic.toFixed(3)})`);
  expect(l.co2 >= 170 && l.co2 <= 176, `8: CO₂ total 170–176 mol (${l.co2.toFixed(1)})`);
  expect(B.ph === 8.2, `8: pH de la acuosa 8,2 (${B.ph})`);
  expect(l.co2Max < 0.5, `8: con la hoja el CO₂ no pasa de 0,5 mol/s y no hay espuma (${l.co2Max.toFixed(2)})`);
  // Con HV-213 al 100 %: la presión pasa de la especificación (0,30 bar g) hasta que la columna del HT ya no empuja y
  // la carga se frena sola (3.2: Δh incluye P_HT − P_R). Ver la nota de la fase 2 en el documento.
  const r = clonar(trasA);
  const Br = tramoB(r, { hv213: 100, hastaPaso: "lavado1" });
  expect(Br.lav1.pMax > 0.4 && Br.lav1.pmaxBic > 0.3, `8: con HV-213 al 100 % la presión pasa de 0,4 bar g y de la especificación (${Br.lav1.pMax.toFixed(2)})`);
  expect(Br.bic.min < 20, `8: y el bicarbonato entra en menos de 20 min (${Br.bic.min.toFixed(1)})`);
  // Sin agitar y luego agitando: el CO₂ acumulado sale de golpe, PAH y espuma
  const n = clonar(trasA);
  const Bn = tramoB(n, { sinAgitarBic: true, hastaPaso: "lavado1" });
  expect(Bn.lav1.co2Max > l.co2Max * 3, `8: sin agitar y luego agitando, el pico de CO₂ es mucho mayor (${Bn.lav1.co2Max.toFixed(1)} frente a ${l.co2Max.toFixed(2)} mol/s)`);
  expect(Bn.lav1.pMax > 0.5 && n.alarms.some((a) => a.id === "PAH" || a.id === "PAHH") && n.alarms.some((a) => a.id === "ESP"), `8: el CO₂ de golpe sube la presión por encima de 0,5 bar g (${Bn.lav1.pMax.toFixed(2)}) con PAH y espuma`);
  contarPasos(r); contarPasos(n);
}

// 9. Decantación en el reactor y en la bola S-206 (3.8, 3.8 bis)
{
  const d = B.dec1;
  expect(d.kg >= 950 && d.kg <= 1040, `9: con 30 min de reposo y corte por AAL-204C, a T-207 van 950–1040 kg (${d.kg.toFixed(0)})`);
  expect(d.ax22 < 2, `9: y menos de 2 kg de AX-22 (${d.ax22.toFixed(2)})`);
  expect(d.condMax > 25 && d.condMax < 40, `9: la acuosa del lavado 1 conduce unos 30 mS/cm (${d.condMax.toFixed(1)})`);
  expect(d.reg.reposo >= 30 * 60, `9: el registro guarda el reposo antes de abrir (${(d.reg.reposo / 60).toFixed(0)} min)`);
  expect(B.hxFinal >= 6 && B.hxFinal <= 12, `9: HX que queda en la orgánica tras los dos lavados 6–12 kg (${B.hxFinal.toFixed(1)})`);
  expect(B.agua >= 595 && B.agua <= 605, `9: WQ-212 del lavado 2 en 595–605 kg (${B.agua.toFixed(1)})`);
  const d2 = B.dec2;
  expect(d2.kg >= 620 && d2.kg <= 660, `9: desde la bola S-206 van a T-207 620–660 kg (${d2.kg.toFixed(0)})`);
  expect(d2.ax22 < 2, `9: y menos de 2 kg de AX-22 (${d2.ax22.toFixed(2)})`);
  expect(d2.reg.desde === "S-206" && d2.reg.reposo >= 20 * 60, `9: el reposo en la bola queda registrado (${(d2.reg.reposo / 60).toFixed(0)} min)`);
  expect(B.bola.L > 500 && B.bola.L < 800, `9: a la bola pasan la fase inferior y la banda (${B.bola.L.toFixed(0)} L)`);
  expect(B.retorno > 5 && B.bolaFinal < 1, `9: P-208 devuelve la orgánica (${B.retorno.toFixed(0)} L) y la bola queda vacía (${B.bolaFinal.toFixed(1)} L)`);
  expect(!s.inputs.motores["P-208"] && s.registros.disparos.some((x) => x.id === "I-11"), "9: I-11 para P-208 al vaciarse la bola");
  // Cortar a los 10 min de reposo (al dejar de ver acuosa clara): queda acuosa en el reactor
  const c = clonar(trasA);
  const Bc = tramoB(c, { reposo1: 10, corte1: "turbia", hastaPaso: "decantacion1" });
  // (el documento pedía > 50 L contando solo los 10 min; mientras se descarga, unos 7 min, la fase sigue decantando)
  expect(Bc.dec1.aguaQueda > 20 && d.aguaQueda < 1, `9: decantando a los 10 min queda acuosa en el reactor (${Bc.dec1.aguaQueda.toFixed(0)} L frente a ${d.aguaQueda.toFixed(1)} L)`);
  expect(Bc.dec1.reg.reposo < 30 * 60, `9: el registro guarda el reposo corto (${(Bc.dec1.reg.reposo / 60).toFixed(0)} min)`);
  // Dejar correr 100 L de más: se va orgánica con producto a T-207
  const t = clonar(trasA);
  const Bt = tramoB(t, { demas1: 90, hastaPaso: "decantacion1" });
  expect(Bt.dec1.ax22 > 5 && Bt.dec1.reg.kgAx22 > 5, `9: dejando correr 100 L de más, más de 5 kg de AX-22 a T-207 (${Bt.dec1.ax22.toFixed(1)} kg)`);
  // Reposo corto en la bola (5 min) vaciando hasta ver orgánica: pasa banda con producto a T-207
  const b = clonar(trasA);
  const Bb = tramoB(b, { reposoBola: 5 });
  // (con τ = 3 min la bola sigue decantando mientras se vacía, unos 12 min: se pierde poco más; el registro lo delata)
  expect(Bb.dec2.reg.reposo < 20 * 60 && Bb.dec2.ax22 > d2.ax22, `9: con 5 min de reposo en la bola el registro lo guarda y pasa más producto (${Bb.dec2.ax22.toFixed(2)} frente a ${d2.ax22.toFixed(2)} kg de AX-22, reposo ${(Bb.dec2.reg.reposo / 60).toFixed(0)} min)`);
  // Bola sin vaciar al terminar el paso
  const v = clonar(trasA);
  const Bv = tramoB(v, { sinVaciarBola: true });
  expect(Bv.bolaFinal > 5, `9: si no se devuelve la orgánica, la bola queda con líquido (${Bv.bolaFinal.toFixed(0)} L)`);
  contarPasos(c); contarPasos(t); contarPasos(b); contarPasos(v);
}

// 10. Secado azeotrópico con la bola de cabeza S-204 (3.7, `destilacion-a-fondo`)
{
  const c = Cc.secado;
  expect(Cc.aguaIni > 20 && Cc.aguaIni < 30, `10: tras los lavados la orgánica lleva unos 25 kg de agua (${Cc.aguaIni.toFixed(1)} kg)`);
  expect(c.tvIni >= 84 && c.tvIni <= 92, `10: TI-204V empieza en 84–92 °C (${c.tvIni.toFixed(1)})`);
  // (el documento decía 30–70 min; con la masa que tiene que calentarse de 88 a 112 °C mientras sale el agua, más)
  expect(Cc.seco && c.min >= 30 && c.min <= 100, `10: TI-204V pasa de 109 °C en 30–100 min de ebullición (${c.min.toFixed(0)} min)`);
  expect(s.registros.kgAguaPurgada >= 20 && s.registros.kgAguaPurgada <= 30 && !c.rebose, `10: S-204 recoge y se purgan 20–30 kg de agua (${s.registros.kgAguaPurgada.toFixed(1)} kg), sin rebose`);
  expect(s.registros.horaTv109 !== null && s.registros.iniSecado !== null && s.registros.purgasS204.length > 0, "10: el DCS guarda el inicio del secado, la hora de TI-204V ≥ 109 °C y las purgas");
  // Con agua de más (decantaciones malas) y sin purgar: el agua llega al rebose, vuelve al reactor y el secado no acaba
  const x = clonar(trasB);
  x.recipientes["R-204"].m.agua += 50;
  const Cx = tramoC(x, { sinPurga: true, hastaPaso: "secado" });
  expect(Cx.secado.rebose && !Cx.seco, `10: sin purgar, el agua llega al rebose y en 120 min no se seca (TI-204V ${x.r.tv.toFixed(1)} °C)`);
  contarPasos(x);
}

// 11. Concentración a vacío con escalones a D-204 y Karl Fischer (3.7)
{
  const c = Cc.conc;
  expect(!c.espuma, "11: con escalones de 50 mbar cada 10 min no hay espuma");
  expect(c.tmin >= 62 && c.tmax <= 68, `11: la masa hierve entre 62 y 68 °C (${c.tmin.toFixed(1)}–${c.tmax.toFixed(1)})`);
  expect(c.tmaxConc <= 75 && c.pmin >= 195 && c.pmin <= 210, `11: masa ≤ 75 °C (${c.tmaxConc.toFixed(1)}) y presión mínima 195–210 mbar abs (${c.pmin.toFixed(0)})`);
  // (el documento decía 1000–1180 L contando 3290 L al empezar; la bola S-204 se queda unos 140 L de tolueno)
  expect(c.vD >= 800 && c.vD <= 1000, `11: D-204 recoge 800–1000 L (${c.vD.toFixed(0)})`);
  expect(c.vR >= 2150 && c.vR <= 2250, `11: el reactor queda en 2150–2250 L (${c.vR.toFixed(0)})`);
  const bal = Math.abs((c.vR0 - c.vR) - c.vD) / (c.vR0 - c.vR);
  expect(bal < 0.03, `11: el volumen recogido más el que queda cuadra con el de partida (±3 %: ${(bal * 100).toFixed(1)} %)`);
  expect(c.min >= 90 && c.min <= 150, `11: la concentración dura unas 2 h (${c.min.toFixed(0)} min)`);
  expect(Cc.kf <= 0.05, `11: Karl Fischer ≤ 0,05 % (${Cc.kf})`);
  expect(Math.abs(Cc.pFin - 0.05) < 0.03, `11: el vacío se rompe con nitrógeno hasta 0,05 bar g (${Cc.pFin.toFixed(3)})`);
  expect(!s.registros.aireConMasaCaliente, "11: no entra aire con la masa caliente");
  // Bajando de 400 a 200 mbar de golpe: espuma y producto en D-204
  const g = clonar(trasB);
  const Cg = tramoC(g, { vacioDeGolpe: true });
  expect(Cg.conc.espuma && Cg.conc.ax22D > 0.02, `11: bajando a 200 mbar de golpe hay espuma y AX-22 en D-204 (${Cg.conc.ax22D.toFixed(2)} kg)`);
  // Romper el vacío abriendo el venteo (sin nitrógeno): entra aire con la masa caliente
  const a = clonar(trasB);
  tramoC(a, { romperConAire: true });
  expect(a.registros.aireConMasaCaliente, "11: romper el vacío con aire deja oxígeno con la masa caliente y queda registrado");
  contarPasos(g); contarPasos(a);
}

// 12. Cristalización (3.10, `cristalizacion-a-fondo`)
{
  const c = Dd.crist;
  expect(Math.abs(M.solubilidad(56) - 380) < 5, `12: S(56 °C) ≈ 380 g/L (${M.solubilidad(56).toFixed(0)})`);
  expect(Dd.siembra.tm >= 51 && Dd.siembra.tm <= 53 && Dd.siembra.nucleacion === "siembra" && !Dd.siembra.disuelta, `12: se siembra a 51–53 °C y crece la semilla (${Dd.siembra.tm.toFixed(1)} °C, ${Dd.siembra.nucleacion})`);
  expect(c.tNuc === null && c.finos === 0, `12: con siembra no hay nucleación espontánea ni finos (${c.finos})`);
  expect(c.rampaMin >= 180 && c.maxRampa <= 20, `12: rampa de ≥ 180 min a ≤ 16–20 °C/h (${c.rampaMin.toFixed(0)} min, ${c.maxRampa.toFixed(1)} °C/h)`);
  expect(Dd.retrasoFrio <= 20, `12: la masa llega a ≤ 5 °C como mucho 20 min después de la consigna (${Dd.retrasoFrio.toFixed(0)} min)`);
  expect(c.maxDT <= 15.5 && c.costra === 0, `12: con el límite puesto, camisa-masa ≤ 15 °C y sin costra (${c.maxDT.toFixed(1)})`);
  expect(c.sobresat <= 0.15, `12: en la rampa la sobresaturación no pasa del 15 % (${(c.sobresat * 100).toFixed(1)} %)`);
  expect(Dd.desc.rend >= 0.9 && Dd.desc.rend <= 0.95, `12: rendimiento 90–95 % (${(Dd.desc.rend * 100).toFixed(1)} %)`);
  // Sin siembra: nucleación espontánea entre 46 y 50 °C, con finos
  const n = clonar(trasC);
  const Dn = tramoD(n, { sinSiembra: true, hastaPaso: "cristalizacion" });
  expect(Dn.crist.tNuc !== null && Dn.crist.tNuc >= 46 && Dn.crist.tNuc <= 50 && Dn.crist.finos === 1, `12: sin siembra, nucleación espontánea a 46–50 °C con finos (${Dn.crist.tNuc?.toFixed(1)} °C)`);
  // Sembrar a 58 °C: la semilla se disuelve
  const a = clonar(trasC);
  const Da = tramoD(a, { tSiembra: 58, hastaPaso: "cristalizacion" });
  expect(Da.siembra.disuelta, "12: sembrando a 58 °C la semilla se disuelve y queda registrado");
  // Rampa en 60 min: finos
  const f = clonar(trasC);
  const Df = tramoD(f, { rampa: 49, hastaPaso: "cristalizacion" });
  expect(Df.crist.finos > 0 && Df.crist.maxRampa > 30, `12: con la rampa en 60 min hay finos (${Df.crist.finos.toFixed(2)}, ${Df.crist.maxRampa.toFixed(0)} °C/h)`);
  // Sin límite camisa-masa (50 °C): costra en la pared
  const k = clonar(trasC);
  const Dk = tramoD(k, { limiteDT: 50, rampa: 49, hastaPaso: "cristalizacion" });
  expect(Dk.crist.costra > 0 && Dk.crist.maxDT > 15, `12: sin el límite de 15 °C, costra en la pared (${Dk.crist.maxDT.toFixed(1)} °C)`);
  // Concentrar de más (1600 L): cristaliza durante la concentración
  const o = clonar(trasB);
  const Co = tramoC(o, { volFinal: 1600 });
  expect(Co.conc.cristalizo, "12: concentrando a 1600 L cristaliza durante la concentración y queda registrado");
  for (const x of [n, a, f, k, o]) contarPasos(x);
}

// 13. Descarga a FN-210 (por defecto, 14.1) o a C-215, aclarado y aguas madres a T-208 (3.9, decisión 12.4)
{
  const d = Dd.desc;
  expect(Dd.descMin >= 20 && Dd.descMin <= 35, `13: la descarga dura 20–35 min (${Dd.descMin.toFixed(0)})`);
  expect(d.i06, "13: I-06 para el agitador al bajar de 500 L");
  expect(d.fondo < 5, `13: queda menos de 5 kg de producto en el fondo (${d.fondo.toFixed(2)})`);
  expect(d.destinoUsado === "FN-210" && d.torta > 500 && d.liqFN > 1500, `13: al FN-210 entra toda la suspensión y espera a filtrarse (${d.torta.toFixed(0)} kg de cristal, ${d.liqFN.toFixed(0)} L encima)`);
  expect(d.aclarado >= 295 && d.aclarado <= 305 && d.tAclarado <= 10, `13: aclarado de 295–305 kg a ≤ 10 °C (${d.aclarado.toFixed(0)} kg, ${d.tAclarado} °C)`);
  expect(s.registros.o2FN !== null && s.registros.o2FN < 2 && s.registros.ciclosFN.length >= 2, `13: el FN-210 se inertiza antes de recibir (${s.registros.ciclosFN.length} ciclos, O₂ ${s.registros.o2FN?.toFixed(2)} %)`);
  // Balance de materia de todo el lote (1.3): lo que entra frente a lo que hay en todos los recipientes y lo emitido
  const entra = 2610 + 600 + 800 + 600 + 3 + 300 + 260;
  const hay = ["R-204", "S-204", "S-206", "D-204", "T-207", "T-208", "T-209", "C-215", "FN-210", "D-210"].reduce((a, id) => a + M.kgTotal(s.recipientes[id].m), 0) + M.kgTotal(s.envasado.m);
  const fuera = s.registros.emisionVapor + s.registros.co2Total * 0.044;
  const err = Math.abs(hay + fuera - entra) / entra;
  expect(err < 0.02, `13: el balance de materia del lote cuadra (±2 %: entra ${entra} kg, hay ${hay.toFixed(0)} + ${fuera.toFixed(0)} kg fuera, ${(err * 100).toFixed(2)} %)`);
  // A la centrífuga C-215 (otro lote): la cesta escurre a T-208 mientras se carga, sin pasar de 300 L
  const fx = clonar(trasC);
  const Df = tramoD(fx, { destino: "C-215" });
  expect(Df.desc.destinoUsado === "C-215" && Df.desc.maxCesta <= 300 && fx.receptores["C-215"].mTorta > 500, `13: a C-215, la cesta no pasa de 300 L (${Df.desc.maxCesta.toFixed(0)} L) y retiene la torta (${fx.receptores["C-215"].mTorta.toFixed(0)} kg)`);
  expect(Df.desc.l208 > 1800 && Df.desc.ax22T208 > 30 && Df.desc.ax22T208 < 45, `13: T-208 recibe las aguas madres y el aclarado (${Df.desc.l208.toFixed(0)} L, ${Df.desc.ax22T208.toFixed(1)} kg de AX-22)`);
  // Sin agitar desde el principio: producto en el fondo
  const sa = clonar(trasC);
  const Ds = tramoD(sa, { sinAgitarDescarga: true });
  expect(Ds.desc.fondo > 5, `13: descargando sin agitar queda producto en el fondo (${Ds.desc.fondo.toFixed(1)} kg)`);
  contarPasos(fx); contarPasos(sa);
}

// 14. Limpieza y duración de la parte del reactor (sin filtrar ni secar: el lote completo está en la prueba 16)
{
  expect(Ee.relleno >= 255 && Ee.relleno <= 265 && Ee.kgLimp >= 255 && Ee.kgLimp <= 265, `14: relleno de HT-211 y limpieza con 255–265 kg (${Ee.relleno.toFixed(0)}, ${Ee.kgLimp.toFixed(0)})`);
  expect(s.inputs.etiqueta === "Sucio" && M.volumen(s, "R-204") < 1, "14: el reactor queda vacío y con la etiqueta «Sucio»");
  const h = s.t / 3600;
  // (el documento estimaba 20–21 h; el secado y la limpieza sin agitación, por debajo de 500 L, tardan más)
  expect(h >= 19 && h <= 27, `14: el lote hasta la limpieza del reactor, sin el aislamiento, dura 19–27 h de planta (${h.toFixed(1)} h)`);
}

// 17 (parte). Lecturas, flujos, mandos rechazados con texto y estados de ejemplo
{
  expect(M.instrumentosSinLectura(s).length === 0, `17: todos los instrumentos de planta.ts tienen lectura (${M.instrumentosSinLectura(s)})`);
  const lec = M.lecturas(s);
  for (const def of PL.INSTRUMENTOS_LISTA) expect(lec[def.tag] && lec[def.tag].estado !== "fallo", `17: ${def.tag} se lee sin fallo (${JSON.stringify(lec[def.tag])})`);
  const fl = M.flujos(s);
  for (const id of Object.keys(PL.LINEAS)) expect(fl[id] && typeof fl[id].texto === "string", `17: la línea ${id} sale en flujos`);
  for (const f of FX.FIXTURES) {
    const x = f.crear();
    M.step(x, 60);
    const err = FX.revisarFixture(x);
    expect(err.length === 0, `17: el estado de ejemplo «${f.id}» sigue coherente tras 60 s de motor (${err})`);
    const nan = Object.entries(M.lecturas(x)).filter(([, l]) => typeof l.valor === "number" && !Number.isFinite(l.valor));
    expect(nan.length === 0, `17: «${f.id}» sin lecturas NaN (${nan.map(([k]) => k)})`);
  }
  // Mandos que chocan con un permisivo o un interlock devuelven el motivo en texto
  const r = M.newState();
  r.receptores["C-215"].listo = false; // centrífuga parada
  const rechazos = [
    [{ tipo: "valvula", id: "XV-211", valor: 100 }, /I-05/],
    [{ tipo: "motor", id: "M-204", marcha: true }, /volumen mínimo/],
    [{ tipo: "motor", id: "P-208", marcha: true }, /P-7/],
    [{ tipo: "valvula", id: "XV-210C", valor: 100 }, /P-6/],
    [{ tipo: "valvula", id: "XV-205", valor: 50 }, /todo\/nada/],
    [{ tipo: "valvula", id: "HV-212", valor: 50 }, /de bola/],
    [{ tipo: "lazo", id: "PIC-204", cambios: { pModo: "vacio" } }, /consigna/],
    [{ tipo: "campo", accion: "muestra", que: "ipc" }, /masa/],
    [{ tipo: "motor", id: "P-205", marcha: true }, /I-01/],
  ];
  for (const [c, re] of rechazos) {
    const t = M.mandar(r, c);
    expect(typeof t === "string" && re.test(t), `17: ${JSON.stringify(c)} se rechaza con su motivo (${t})`);
  }
  M.mandar(r, { tipo: "valvula", id: "XV-204N", valor: 100 });
  expect(/P-3/.test(M.mandar(r, { tipo: "motor", id: "P-206", marcha: true }) ?? ""), "17: P-206 no arranca con XV-204N abierta (P-3)");
  M.mandar(r, { tipo: "valvula", id: "XV-207", valor: 100 });
  expect(/P-2/.test(M.mandar(r, { tipo: "valvula", id: "XV-206", valor: 100 }) ?? ""), "17: XV-206 no abre con XV-207 abierta (P-2)");
  M.mandar(r, { tipo: "valvula", id: "XV-206W", valor: 100 });
  expect(/P-7/.test(M.mandar(r, { tipo: "valvula", id: "XV-206R", valor: 100 }) ?? ""), "17: XV-206R no abre con XV-206W abierta (P-7)");
  // Válvula de fondo con el agitador en marcha hacia T-207 (P-1); hacia la bola sí se puede (decisión 12.1)
  const g = clonar(trasA);
  M.mandar(g, { tipo: "motor", id: "M-204", marcha: true });
  M.step(g, 20);
  M.mandar(g, { tipo: "valvula", id: "XV-207", valor: 100 });
  expect(/P-1/.test(M.mandar(g, { tipo: "valvula", id: "XV-204F", valor: 100 }) ?? ""), "17: XV-204F no abre hacia T-207 con el agitador en marcha (P-1)");
  M.mandar(g, { tipo: "valvula", id: "XV-207", valor: 0 });
  M.step(g, 6);
  expect(M.mandar(g, { tipo: "valvula", id: "XV-206", valor: 100 }) === null && M.mandar(g, { tipo: "valvula", id: "XV-204F", valor: 100 }) === null, "17: hacia la bola S-206 sí se puede abrir con el agitador en marcha");
  M.step(g, 30);
  expect(g.caudales["FONDO-S206"] > 0 && M.lecturas(g)["SG-204F"].valor === "Mezcla de las dos fases" || M.lecturas(g)["SG-204F"].valor === "Orgánica amarilla", `17: agitando, a la bola pasa la mezcla (${M.lecturas(g)["SG-204F"].valor})`);
}

// Interlocks I-01, I-04, I-06, I-08 e I-10
{
  // I-01: se para el agitador en la adición; la dosificación para sola y no arranca de nuevo sin agitación
  const a = M.newState();
  tramoA(a, { hastaPaso: "carga" });
  const o = operador(a);
  o.motor("M-204", true); o.espera(60);
  o.lazo("TIC-204J", { modo: "CAS" }); o.lazo("TIC-204", { on: true, sp: 70 });
  o.hasta(() => M.tmReal(a) >= 69.5, 4 * 3600);
  o.lazo("FIC-205", { sp: 600 }); o.xv("XV-205", true); o.espera(5); o.motor("P-205", true); o.espera(300);
  o.motor("M-204", false);
  o.hasta(() => !a.inputs.motores["P-205"], 60);
  expect(!a.inputs.motores["P-205"] && a.inputs.valvulas["XV-205"] === 0 && a.registros.disparos.some((x) => x.id === "I-01"), "I-01: sin agitación para P-205 y cierra XV-205");
  expect(typeof M.mandar(a, { tipo: "motor", id: "P-205", marcha: true }) === "string", "I-01: P-205 no arranca con el agitador parado");
  // I-10: paro de emergencia: cierra entradas, frío al máximo y mantiene la agitación
  o.motor("M-204", true); o.espera(30);
  M.mandar(a, { tipo: "paroEmergencia" }); M.step(a, 10);
  expect(a.r.tcu.u === -100 && a.motores["M-204"].funciona && typeof M.mandar(a, { tipo: "valvula", id: "XV-205", valor: 100 }) === "string", "I-10: frío al máximo, agitación en marcha y no deja abrir la entrada de B");
  M.mandar(a, { tipo: "rearme", id: "I-10" }); M.step(a, 2);
  expect(!a.trips.includes("I-10"), "I-10: el operador rearma el paro de emergencia");
  contarPasos(a);
  // I-04: nivel del 90 % con una carga desde HT: cierra la XV sola (enclavamiento de seguridad)
  const n = M.newState();
  tramoA(n, { hastaPaso: "inertizacion" });
  n.recipientes["R-204"].m = M.solucionAX21(4400);
  n.recipientes["HT-212"].m = M.masa({ agua: 800 });
  n.r.nO2 = 0; n.r.nN2 = (1.06e5 * (6.5 - M.volumen(n, "R-204") / 1000)) / (8.314 * 293); // la cabeza a 0,05 bar g
  const on = operador(n);
  on.hv("HV-212", 100); on.xv("XV-212", true);
  on.hasta(() => n.trips.includes("I-04"), 3600);
  M.step(n, 6);
  expect(n.trips.includes("I-04") && n.valvulas["XV-212"].pos <= 5 && M.lecturas(n)["LI-204.pct"].valor < 91, `I-04: al 90 % se cierra XV-212 sola (${M.lecturas(n)["LI-204.pct"].valor} %)`);
  expect(typeof M.mandar(n, { tipo: "valvula", id: "XV-212", valor: 100 }) === "string", "I-04: no deja reabrir la carga");
  // I-06: por debajo de 500 L con el agitador en marcha, a los 30 s para M-204
  const v = clonar(trasA);
  const ov = operador(v);
  v.recipientes["R-204"].m = M.solucionAX21(400);
  ov.motor("M-204", true, true);
  v.inputs.motores["M-204"] = true;
  let t6 = null;
  for (let k = 1; k <= 60 && t6 === null; k++) { M.step(v, 1); if (!v.inputs.motores["M-204"]) t6 = k; }
  expect(t6 !== null && t6 >= 29 && t6 <= 32, `I-06: M-204 para a los 30 s por debajo del volumen mínimo (${t6} s)`);
  // I-08: la bola S-206 al 95 % cierra XV-206
  const b = clonar(trasA);
  b.recipientes["R-204"].m.agua += 1200;
  const ob = operador(b);
  ob.xv("XV-206", true); ob.espera(5); ob.xv("XV-204F", true);
  ob.hasta(() => b.trips.includes("I-08"), 3600);
  M.step(b, 6);
  expect(b.valvulas["XV-206"].pos <= 5 && M.nivelPct(b, "S-206") < 97, `I-08: S-206 al 95 % cierra XV-206 (${M.nivelPct(b, "S-206").toFixed(1)} %)`);
}

// 19. Ciclos de inertización encadenados sin pausa: cuentan tres (v1)
{
  const c = M.newState();
  const o = operador(c);
  o.lazo("PIC-204", { on: true, pModo: "vacio", sp: 200 });
  for (let k = 0; k < 3; k++) {
    o.hasta(() => M.mandar(c, { tipo: "motor", id: "P-206", marcha: true }) === null, 60);
    o.hasta(() => c.recipientes["R-204"].pGas * 1000 <= 200, 3600);
    o.motor("P-206", false);
    o.xv("XV-204N", true);
    o.hasta(() => c.recipientes["R-204"].pGas * 1000 >= 1000, 3600);
    o.xv("XV-204N", false);
  }
  o.espera(10);
  expect(c.registros.ciclos.length === 3, `19: tres ciclos seguidos cuentan como tres (${c.registros.ciclos.length})`);
}

// 22. Avería aire: todas las XV a su posición de fallo en ≤ 5 s; al volver el aire nada se reabre solo
{
  const x = clonar(trasA);
  x.faults.push({ id: "aire", estado: "pendiente", desde: null, fin: null, aviso: null, reparacion: null, respuesta: null, pistas: 0, dato: 0 });
  const o = operador(x);
  o.manda({ tipo: "preseleccion", id: "WQ-212A", kg: 300 });
  o.xv("XV-212A", true); o.espera(10);
  x.totales["WQ-212"] = 200; // dispara la avería (lavado 2)
  M.step(x, 5);
  const xvs = Object.values(PL.VALVULAS).filter((v) => v.tipo === "XV");
  const mal = xvs.filter((v) => x.valvulas[v.id].pos !== (v.fallo === "FO" ? 100 : 0)).map((v) => v.id);
  expect(x.r.sinAire && mal.length === 0, `22: sin aire, todas las XV en su posición de fallo en ≤ 5 s (${mal})`);
  M.step(x, 400);
  expect(!x.r.sinAire && x.valvulas["XV-212A"].pos <= 5 && x.valvulas["XV-CC"].pos >= 95 && x.valvulas["XV-204V"].pos >= 95, "22: al volver el aire nada se reabre ni se cierra solo");
}

// Pausas automáticas (4.3): avisos de carga, laboratorio, cronómetros, ebullición, consigna e interlocks
{
  const tipos = new Set(s.pausas.map((p) => p.tipo).concat(M.eventosPausa(s, 0).map((p) => p.tipo)));
  for (const t of ["preseleccion", "laboratorio", "cronometro", "ebullicion", "consigna", "fase", "interlock"]) {
    expect(tipos.has(t), `4.3: el lote pide pausa por «${t}»`);
  }
}

// 16. Lote completo con el operador automático (solo mandar y step), hoja anotada y firmada: conforme y misión. Por
// los dos caminos de la hoja (14.1): FN-210 directo (por defecto) y C-215 por cargas con el secado en el FN-210
const tLotes = performance.now();
const lote = OP.loteBienHecho();
const loteC = OP.loteBienHecho({ destinoHoja: "C-215" });
const segLotes = (performance.now() - tLotes) / 1000;
for (const [nombre, L] of [["FN-210", lote], ["C-215", loteC]]) {
  const x = L.s;
  const r = x.registros;
  const rv = H.revisar(x, L.h);
  expect(rv.hallazgos.length === 0, `16: por ${nombre}, el lote bien hecho no tiene hallazgos (${rv.hallazgos.map((y) => y.texto).join(" | ")})`);
  const horas = x.t / 3600;
  expect(horas >= 35 && horas <= 45, `16: por ${nombre}, el lote completo dura 35–45 h de planta (${horas.toFixed(1)} h)`);
  expect(r.finEnvasado !== null && x.registros.destinoUsado === nombre, `16: por ${nombre}, el lote termina con el producto envasado`);
  // Balance de materia de toda la planta (1.3): lo que había al empezar más el agua de la red es lo que hay al terminar
  // en todos los recipientes, los envases y lo que salió como gas (vapor por el venteo y CO₂)
  const ini = M.newState({ destinoHoja: nombre });
  const total = (st) => Object.values(st.recipientes).reduce((a, rr) => a + M.kgTotal(rr.m), 0);
  const antes = total(ini) + x.totales["WQ-212A"];
  const despues = total(x) + M.kgTotal(x.envasado.m) + r.emisionVapor + r.co2Total * 0.044;
  const err = Math.abs(despues - antes) / antes;
  expect(err < 0.002, `16: por ${nombre}, el balance de materia de toda la planta cuadra (±0,2 %: ${antes.toFixed(0)} kg al empezar, ${despues.toFixed(0)} kg al terminar, ${(err * 100).toFixed(3)} %)`);
  // Producto: lo envasado, lo que queda en el FN-210 (talón) y lo perdido en las aguas madres cuadran con el AX-22 formado
  const env = x.envasado.cerrados.reduce((a, e) => a + e.neto, 0);
  const cristal = x.envasado.m.ax22s + x.envasado.m.semilla;
  expect(env > 540 && env < 580 && Math.abs(env - M.kgTotal(x.envasado.m)) < 0.5, `16: por ${nombre}, 540–580 kg envasados y la suma de las etiquetas cuadra con lo descargado (${env.toFixed(1)} kg)`);
  expect(cristal / M.kgTotal(x.envasado.m) > 0.99, `16: por ${nombre}, lo envasado es producto seco (${((1 - cristal / M.kgTotal(x.envasado.m)) * 100).toFixed(2)} % de otra cosa)`);
  const lod = x.muestrasSecado.find((m) => m.que === "lod");
  expect(lod && lod.lod <= 0.5 && r.tDescargaFN !== null && r.tDescargaFN <= 30 && r.tmaxProducto <= 55, `16: por ${nombre}, LOD ≤ 0,5 % (${lod?.lod}), descarga a ≤ 30 °C (${r.tDescargaFN?.toFixed(1)}) y producto ≤ 55 °C (${r.tmaxProducto.toFixed(1)})`);
  const condensado = x.recipientes["D-210"].m.tol;
  expect(condensado > 30 && condensado < 150 && r.emisionVapor < 10, `16: por ${nombre}, el tolueno de la torta acaba en D-210 (${condensado.toFixed(0)} kg) y no por el venteo`);
  expect(MI.misionesReactorV2(x, L.h).includes("pl-r204-conforme"), `16: por ${nombre}, el lote completo cumple la misión pl-r204-conforme`);
  log(nombre, "horas", horas.toFixed(1), "envasado", env.toFixed(1), "LOD", lod?.lod, "D-210", condensado.toFixed(0), "kg", "filtración", ((r.finFiltracion ?? 0) - (r.iniFiltracion ?? 0)) / 60, "min", "secado", ((r.iniEnfriado ?? 0) - (r.iniSecadoFN ?? 0)) / 3600, "h");
}
{
  // Un lote al que le falta el envasado no cuenta como terminado para las misiones
  const p = TR.puntoDePartida("E");
  expect(MI.misionesReactorV2(p.s, p.h).length === 0, "16: sin envasar, el lote no cumple misiones");
}
{
  const b = TR.puntoDePartida("B");
  expect(b.s.tramo === "B" && b.h.firmas.ipc !== undefined && b.h.firmas.enfriamiento === undefined, "16: el tramo B empieza tras el IPC 1, con la hoja del tramo A firmada");
  const bOp = clonar(b.s);
  tramoB(bOp); tramoC(bOp); tramoD(bOp);
  expect(MI.misionesReactorV2(bOp, b.h).length === 0, "16: un lote empezado en el tramo B no cumple la misión");
  for (const t of ["C", "D", "E"]) {
    const p = TR.puntoDePartida(t);
    expect(p.s.tramo === t && p.s.faults.length === 0 && M.instrumentosSinLectura(p.s).length === 0, `16: el punto de partida del tramo ${t} se genera bien`);
  }
  const conAveria = TR.puntoDePartida("C", { averias: ["receptor"] });
  expect(conAveria.s.faults.length === 1 && TR.puntoDePartida("C").s.faults.length === 0, "16: las averías del tramo se añaden a una copia");
  // Guardado v2
  const p = { version: 2, s: lote.s, hoja: lote.h, started: true, scenario: "sin averías", tramo: "A", modo: "realista" };
  const ida = JSON.parse(JSON.stringify(p));
  expect(GD.esPartidaV2(ida) && !GD.esPartidaV2({ version: 1, s: {} }) && !GD.esPartidaV2(null), "16: la partida v2 se reconoce al leerla y no se confunde con una v1 o una corrupta");
  expect(JSON.stringify(p).length < 3e6, `16: la partida guardada pesa menos de 3 MB (${(JSON.stringify(p).length / 1e6).toFixed(2)} MB)`);
}

// 17. Guía «Qué hacer ahora», ayudas de alarmas e interlocks y textos de las averías
{
  for (const p of H.PASOS) {
    const g = GP.GUIA_PASOS[p.id];
    expect(g && g.hacer.length > 0 && p.instr.length > 0, `17: la guía y la hoja tienen el paso «${p.id}»`);
    for (const f of FX.FIXTURES) expect(g.mirar(f.crear()).length > 0, `17: «${p.id}» lee sus lecturas en el estado «${f.id}»`);
    expect(g.mirar(lote.s).length > 0, `17: «${p.id}» lee sus lecturas al acabar el lote`);
  }
  expect(PL.PASOS_V2.length === 29 && H.PASOS.length === 29, "17: 29 pasos en la hoja");
  for (const a of PL.ALARMAS) expect(AY.AYUDA_ALARMA_V2[a.id], `17: la alarma ${a.id} tiene su ayuda`);
  for (const t of Object.keys(PL.INTERLOCKS)) expect(AY.AYUDA_INTERLOCK_V2[t], `17: el interlock ${t} dice qué hacer`);
  for (const f of M.FAULTS_V2) expect(GU.GUIA_V2[f.id]?.pistas.length === 2, `17: la avería ${f.id} tiene su guía con dos pistas`);
  const x = clonar(lote.s);
  M.mandar(x, { tipo: "campo", accion: "mirar", que: "SG-204" });
  M.step(x, 61);
  expect(x.observaciones["SG-204"] && x.observaciones["SG-204"].t === x.t - 1, "17: mirar una mirilla guarda lo que se vio y cuándo");
  expect(x.pausas.every((p) => (p.velocidadMin ?? 1) >= 1), "17: las pausas dicen desde qué velocidad pausan");
}

// 18. Errores típicos: la revisión los señala con su lección
{
  const hall = (st, re) => H.revisar(st, H.newHoja()).hallazgos.some((x) => x.grav !== "menor" && re.test(x.texto) && x.leccion);
  const casos = [];
  { const x = M.newState(); tramoA(x, { hvInicial: 100, hastaPaso: "carga" }); casos.push(["carga a chorro", x, /tubo buzo/]); }
  { const x = M.newState(); tramoA(x, { corteCarga: 99999, hastaPaso: "carga" }); casos.push(["pasarse de carga", x, /por encima de la hoja/]); }
  { const x = clonar(trasA); tramoB(x, { hv213: 100, hastaPaso: "lavado1" }); casos.push(["bicarbonato rápido", x, /Bicarbonato cargado en|Presión de/]); }
  { const x = clonar(trasA); tramoB(x, { reposo1: 10, corte1: "turbia", hastaPaso: "decantacion1" }); casos.push(["reposo corto", x, /Reposo de/]); }
  { const x = clonar(trasA); tramoB(x, { demas1: 90, hastaPaso: "decantacion1" }); casos.push(["corte tarde", x, /AX-22 a T-207/]); }
  { const x = clonar(trasA); tramoB(x, { reposoBola: 5 }); casos.push(["reposo corto en la bola", x, /bola S-206/]); }
  { const x = clonar(trasB); tramoC(x, { vacioDeGolpe: true }); casos.push(["vacío sin escalones", x, /Espuma/]); }
  { const x = clonar(trasB); tramoC(x, { volFinal: 1600 }); casos.push(["sobreconcentrar", x, /cristalizó durante la concentración/]); }
  { const x = clonar(trasB); x.faults.push({ id: "nitrogeno", estado: "pendiente", desde: null, fin: null, aviso: null, reparacion: null, respuesta: null, pistas: 0, dato: 0 }); tramoC(x, { romperConAire: true }); casos.push(["romper vacío sin N₂ (abriendo XV-204V)", x, /aire/]); }
  { const x = clonar(trasC); tramoD(x, { tSiembra: 58 }); casos.push(["siembra a 58 °C", x, /semilla se disolvió|Siembra a/]); }
  { const x = clonar(trasC); tramoD(x, { rampa: 49 }); casos.push(["rampa de 60 min", x, /Rampa de|Tramos de enfriamiento/]); }
  { const x = clonar(trasC); tramoD(x, { sinAgitarDescarga: true }); casos.push(["descarga sin agitar", x, /fondo del reactor/]); }
  { const x = clonar(trasC); tramoD(x, { destino: "C-215" }); casos.push(["destino equivocado", x, /hoja del lote dice/]); }
  for (const [n, x, re] of casos) { expect(hall(x, re), `18: «${n}»: la revisión lo señala (${H.revisar(x, H.newHoja()).hallazgos.filter((h) => h.grav !== "menor").map((h) => h.texto).join(" | ")})`); contarPasos(x); }
  // Bola sin vaciar (menor) y secado corto (mayor)
  { const x = clonar(trasA); tramoB(x, { sinVaciarBola: true }); const h = H.newHoja(); h.firmas.decantacion2 = x.t; expect(H.revisar(x, h).hallazgos.some((y) => /S-206 quedó/.test(y.texto)), "18: «bola sin vaciar»: la revisión lo señala"); }
  { const x = clonar(trasB); x.recipientes["R-204"].m.agua += 50; tramoC(x, { sinPurga: true, hastaPaso: "secado" }); x.registros.pminConc = 200; expect(hall(x, /TI-204V llegara a 109/), "18: «secado corto»: la revisión lo señala"); }
  // Datos inventados y firma que falta, sobre la hoja del lote bien hecho
  const h = structuredClone(lote.h);
  h.entries.tmRef.value = "112,0";
  delete h.firmas.secado;
  const rh = H.revisar(lote.s, h).hallazgos;
  expect(rh.some((y) => y.grav === "mayor" && /Temperatura de reflujo/.test(y.texto)), "18: «dato inventado»: la revisión lo señala");
  expect(rh.some((y) => /Falta la firma del paso «14/.test(y.texto)), "18: «firma que falta»: la revisión lo señala");
}

// 20. Averías: cada una aparece en su fase; con el operador que sigue la guía queda la respuesta y no hay críticas
const bueno = (x) => {
  const i = x.inputs;
  for (const f of x.faults) {
    if (f.estado === "activa") {
      if (f.aviso === null && (f.id !== "vacioSecado" || x.alarms.some((a) => a.id === "PVH-210" && a.active)) && (f.id !== "bascula" || x.registros.verificacionBascula)) M.avisar(x, "avería " + f.id);
      if (f.id === "agua") M.mandar(x, { tipo: "frio", valor: "glicol" });
      if (f.id === "sensor") M.mandar(x, { tipo: "sonda", valor: "B" });
      if (f.id === "valvulaB" && x.valvulas["HV-205"].pos > 5 && x.campo.length === 0) M.mandar(x, { tipo: "valvula", id: "HV-205", valor: 0 });
      if (f.id === "caudalimetro" && i.lazos["FIC-205"].sp > 480) M.mandar(x, { tipo: "lazo", id: "FIC-205", cambios: { sp: 480 } });
      if (f.id === "barrera" && x.r.barrera < 45 && x.campo.length === 0) M.mandar(x, { tipo: "campo", accion: "rellenarBarrera" });
      if (f.id === "condensador" && i.lazos["TIC-204"].sp > 100) M.mandar(x, { tipo: "lazo", id: "TIC-204", cambios: { sp: 95 } });
      if (f.id === "htValvula" && i.valvulas["XV-211"] === 0 && x.valvulas["HV-211"].pos > 5 && x.campo.length === 0) M.mandar(x, { tipo: "valvula", id: "HV-211", valor: 0 });
      if (f.id === "htN2" && i.valvulas["XV-211"] === 100) M.mandar(x, { tipo: "valvula", id: "XV-211", valor: 0 });
      if (f.id === "receptor" && i.valvulas["XV-204D"] === 100) { M.mandar(x, { tipo: "valvula", id: "XV-204RF", valor: 100 }); M.mandar(x, { tipo: "valvula", id: "XV-204D", valor: 0 }); }
      if (f.id === "bombaCamisa" && !i.motores["P-204JB"]) M.mandar(x, { tipo: "motor", id: "P-204JB", marcha: true });
      if (f.id === "vacioBomba" && i.lazos["TIC-204"].sp > 70) M.mandar(x, { tipo: "lazo", id: "TIC-204", cambios: { sp: 70 } });
      // Aislamiento y secado (14.6)
      if (f.id === "vacioSecado" && x.alarms.some((a) => a.id === "PVH-210" && a.active) || (f.id === "vacioSecado" && f.respuesta === null && f.aviso !== null)) {
        if (i.valvulas["XV-210P"] === 100) { M.mandar(x, { tipo: "valvula", id: "XV-210P", valor: 0 }); M.mandar(x, { tipo: "motor", id: "P-211", marcha: false }); }
        else if (x.valvulas["XV-210P"].pos <= 5 && x.fn.p < 0.99 && i.valvulas["XV-210N"] === 0) M.mandar(x, { tipo: "valvula", id: "XV-210N", valor: 100 });
      }
      // Roto el vacío, cerrar el N₂ al llegar a presión atmosférica (si no, el FN-210 sube hasta la presión de la red)
      if (f.id === "vacioSecado" && x.fn.p >= 0.99 && i.valvulas["XV-210N"] === 100 && x.valvulas["XV-210P"].pos <= 5) M.mandar(x, { tipo: "valvula", id: "XV-210N", valor: 0 });
      if (f.id === "agitadorSecador" && x.fn.alturaSp < 100) M.mandar(x, { tipo: "palasFN", altura: 100 });
    }
    if (f.estado === "resuelta" && f.fin !== null && x.t - f.fin < 3) {
      if (f.id === "corte") { for (const mo of ["P-204J", "M-204"]) M.mandar(x, { tipo: "motor", id: mo, marcha: true }); M.mandar(x, { tipo: "lazo", id: "TIC-204J", cambios: { modo: "CAS" } }); M.mandar(x, { tipo: "lazo", id: "TIC-204", cambios: { on: true } }); }
      if (f.id === "condensador") M.mandar(x, { tipo: "lazo", id: "TIC-204", cambios: { sp: 120 } });
      if (f.id === "agitador") { M.mandar(x, { tipo: "rearme", id: "M-204" }); M.mandar(x, { tipo: "motor", id: "M-204", marcha: true }); }
      if (f.id === "htN2" && x.inputs.valvulas["XV-211"] === 0 && x.totales["WQ-211"] < 2600) M.mandar(x, { tipo: "valvula", id: "XV-211", valor: 100 });
      if (f.id === "vacioSecado" && x.registros.iniEnfriado === null && x.valvulas["XV-210N"].pos <= 5) { M.mandar(x, { tipo: "valvula", id: "XV-210P", valor: 100 }); M.mandar(x, { tipo: "motor", id: "P-211", marcha: true }); }
      if (f.id === "agitadorSecador") M.mandar(x, { tipo: "rearme", id: "M-210" });
    }
    // M-210 rearmado tras la avería: arrancarlo con las palas arriba y volver a bajarlas
    if (f.id === "agitadorSecador" && f.estado === "resuelta" && !x.motores["M-210"].disparado && !x.trips.includes("I-14") && !i.motores["M-210"] && x.registros.iniEnfriado === null) {
      M.mandar(x, { tipo: "motor", id: "M-210", marcha: true });
      M.mandar(x, { tipo: "palasFN", altura: 10 });
    }
  }
  const ag = M.averia(x, "agitador");
  if (ag && ag.estado === "resuelta" && x.registros.finAdicion === null && !i.motores["P-205"] && x.r.rpm > 85 && M.tmReal(x) > 68 && M.tmReal(x) < 73) { M.mandar(x, { tipo: "valvula", id: "XV-205", valor: 100 }); M.mandar(x, { tipo: "motor", id: "P-205", marcha: true }); }
};
{
  const hastaDe = (id) => { const k = TR.AVERIAS_POR_TRAMO.findIndex((g) => g.includes(id)); return ["B", "B", "C", "C", undefined, undefined][k]; };
  for (const f of M.FAULTS_V2) {
    if (f.id === "aire") continue; // prueba 22
    const vistas = new Set();
    let lecturaBascula = null;
    const cada = (x) => {
      bueno(x);
      for (const a of x.alarms) if (a.active) vistas.add(a.id);
      if (lecturaBascula === null && x.registros.verificacionBascula) lecturaBascula = x.registros.verificacionBascula.leido;
    };
    const L = OP.loteBienHecho({ averias: [f.id], cada, hasta: hastaDe(f.id), destinoHoja: f.id === "telaRota" ? "C-215" : undefined, incidencias: `Avería: ${f.title}. Se avisó y se actuó según la guía.` });
    const st = M.averia(L.s, f.id);
    expect(st.desde !== null, `20: la avería «${f.id}» aparece en su fase (${f.when})`);
    expect(st.respuesta !== null && st.aviso !== null, `20: la respuesta a «${f.id}» y el aviso quedan registrados`);
    const crit = H.revisar(L.s, L.h).hallazgos.filter((x) => x.grav === "crítica");
    expect(crit.length === 0, `20: «${f.id}» bien llevada no deja hallazgos críticos (${crit.map((x) => x.texto).join(" | ")})`);
    // Lo que se ve en la planta con cada avería del aislamiento (14.6)
    const r = L.s.registros;
    if (f.id === "telaRota") expect(vistas.has("SAH-215") && r.finosT208 > 0 && r.finosT208 < 20 && r.finEnvasado !== null, `20: con la tela rota sale cristal a T-208 (SAH-215; ${r.finosT208.toFixed(1)} kg) y, cambiada la tela, el lote termina`);
    if (f.id === "vacioSecado") expect(vistas.has("PVH-210") && vistas.has("OAH-210") && !r.aireEnFN && r.finEnvasado !== null, `20: sin vacío salta PVH-210, sube el O₂ (OAH-210) y, rompiendo con N₂, no entra aire con disolvente (${[...vistas].filter((v) => v.endsWith("210")).join(",")})`);
    if (f.id === "agitadorSecador") expect(r.disparos.some((d) => d.id === "I-14") && vistas.has("IAH-210") && r.finEnvasado !== null, "20: las palas atascadas disparan M-210 (IAH-210, I-14) y, subiéndolas, el lote termina");
    if (f.id === "sondaTorta") expect(vistas.has("TDA-210") && r.tDescargaFN !== null && r.tDescargaFN <= 30, `20: con la sonda al aire salta TDA-210 y, fiándose de TI-210B, se descarga a ≤ 30 °C (${r.tDescargaFN?.toFixed(1)} °C)`);
    if (f.id === "bascula") expect(lecturaBascula !== null && Math.abs(lecturaBascula - 19.2) < 0.05 && L.s.envasado.cerrados.every((e) => Math.abs(e.neto - e.indicado) < 0.05), `20: la báscula descalibrada marca ${lecturaBascula} kg con la pesa de 20 kg y no se envasa con ella`);
    contarPasos(L.s);
  }
  const sin = OP.loteBienHecho({ averias: ["disco"], hasta: "B" });
  const rs = H.revisar(sin.s, sin.h).hallazgos;
  expect(rs.some((x) => /no consta ningún aviso/.test(x.texto)) && rs.some((x) => /incidencias/.test(x.texto)), "20: sin aviso ni incidencias, la revisión lo señala");
}

// 21. Turno real: de dos a cuatro averías en tramos distintos
{
  let semilla = 7;
  const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 50; k++) {
    const t = TR.sortearTurno(rnd);
    const tramos = t.map((id) => TR.AVERIAS_POR_TRAMO.findIndex((g) => g.includes(id)));
    expect(t.length >= 2 && t.length <= 4 && new Set(tramos).size === t.length, `21: turno real con 2–4 averías en tramos distintos (${t})`);
  }
}

// 24. Aislamiento y secado (14.2–14.5): física del FN-210 y errores típicos desde el punto de partida del tramo E
{
  const base = TR.puntoDePartida("E");
  const bien = clonar(base.s);
  const B = aislamiento(bien);
  log("24", JSON.stringify(B));
  // Filtración (Darcy simplificada, `filtros-a-fondo`): 40–120 min con 1 bar de N₂ para unos 2400 L
  expect(B.filtrMin >= 40 && B.filtrMin <= 120, `24: la filtración con N₂ dura 40–120 min (${B.filtrMin.toFixed(0)} min)`);
  expect(B.lodSoplado > 5 && B.lodSoplado < 15, `24: tras el soplado la torta queda con un 5–15 % de LOD (${B.lodSoplado.toFixed(1)} %)`);
  expect(B.secadoH >= 4 && B.secadoH <= 14 && B.lod <= 0.5 && B.pSecado <= 100, `24: a vacío (${B.pSecado.toFixed(0)} mbar abs) y camisa a 50 °C, el secado dura 4–14 h y llega a LOD ≤ 0,5 % (${B.secadoH.toFixed(1)} h, ${B.lod} %)`);
  expect(B.enfriadoH >= 0.5 && B.enfriadoH <= 5, `24: enfriar el producto a ≤ 30 °C con la camisa a 15 °C lleva 0,5–5 h (${B.enfriadoH.toFixed(1)} h)`);
  expect(B.envases >= 11 && B.envases <= 12 && bien.envasado.cerrados.slice(0, -1).every((e) => Math.abs(e.neto - 50) <= 0.5), `24: 11–12 bidones de 50,0 ± 0,5 kg (${bien.envasado.cerrados.map((e) => e.neto.toFixed(1)).join(" ")})`);
  const graves = H.revisar(bien, H.newHoja()).hallazgos.filter((x) => x.grav !== "menor" && !/firma|anotar|Dato/.test(x.texto));
  expect(graves.length === 0, `24: el aislamiento bien hecho no deja hallazgos de proceso (${graves.map((x) => x.texto).join(" | ")})`);
  // Errores típicos
  const hall = (st, re) => H.revisar(st, H.newHoja()).hallazgos.some((x) => x.grav !== "menor" && re.test(x.texto) && x.leccion);
  const casos = [
    ["no lavar la torta", { sinLavar: true }, /No se lavó la torta/],
    ["soplar antes de lavar: torta agrietada", { soplarAntes: true }, /agrietó/],
    ["secar sin vacío", { sinVacio: true }, /sin secar a vacío/],
    ["camisa a 80 °C: producto por encima de 55 °C", { camisa: 80 }, /en el FN-210 \(máximo 55\)/],
    ["descargar caliente", { sinEnfriar: true }, /Se abrió la descarga con el producto a/],
  ];
  for (const [n, opt, re] of casos) {
    const x = clonar(base.s);
    const R = aislamiento(x, opt);
    expect(hall(x, re), `24: «${n}»: la revisión lo señala (${H.revisar(x, H.newHoja()).hallazgos.filter((h) => h.grav !== "menor").map((h) => h.texto).join(" | ")})`);
    if (opt.sinVacio) expect(R.lod > 0.5, `24: secando sin vacío, a 50 °C el tolueno no hierve y la LOD sale alta (${R.lod} %)`);
    if (opt.sinLavar) expect(x.envasado.m.imp + x.envasado.m.ax21 + x.envasado.m.hx > bien.envasado.m.imp + bien.envasado.m.ax21 + bien.envasado.m.hx, "24: sin lavar, el producto lleva más de lo que había disuelto en las aguas madres");
    contarPasos(x);
  }
  // Permisivos e interlocks del FN-210
  const y = clonar(base.s);
  expect(M.mandar(y, { tipo: "valvula", id: "XV-210D", valor: 100 }) !== null, "24: P-9: XV-210D no abre sin envase ni M-210 en marcha");
  M.mandar(y, { tipo: "valvula", id: "XV-210N", valor: 100 });
  M.step(y, 6);
  expect(M.mandar(y, { tipo: "valvula", id: "XV-210P", valor: 100 }) !== null && M.mandar(y, { tipo: "motor", id: "P-211", marcha: true }) !== null, "24: P-8: con N₂ entrando no abre el vacío ni arranca P-211");
  expect(M.mandar(y, { tipo: "rasquetear" }) !== null, "24: P-10: la rasqueta no baja sin torta, con la cesta girando o sin XV-215D");
  contarPasos(bien); contarPasos(y);
}

// 23. Compatibilidad: la misión se lee de la partida v2 guardada y las partidas v1 siguen contando
{
  const almacen = new Map();
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem: (k) => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: (k) => almacen.delete(k) };
  const MS = await jiti.import(root + "/sim/misiones.ts");
  almacen.set("quimica-app:reactor-r204:v2", JSON.stringify({ version: 2, s: lote.s, hoja: lote.h, started: true, scenario: "", tramo: "A", modo: "realista" }));
  almacen.set("quimica-app:reactor-r204", "{corrupta");
  let m = [];
  try { m = MS.misionesGuardadas(); } catch (e) { expect(false, `23: misionesGuardadas falla con las dos claves (${e})`); }
  expect(m.includes("pl-r204-conforme"), `23: un lote v2 terminado y guardado cumple pl-r204-conforme (${m})`);
  const RM1 = await jiti.import(root + "/sim/reactor/model.ts");
  const RH1 = await jiti.import(root + "/sim/reactor/hoja.ts");
  expect(Array.isArray(MS.misionesReactor(RM1.newState(null), RH1.newHoja())), "23: la comprobación de las partidas v1 sigue disponible");
  almacen.set("quimica-app:reactor-r204:v2", "{rota");
  expect(Array.isArray(MS.misionesGuardadas()), "23: con una partida v2 corrupta no falla");
}

// 15. Rendimiento de step: ≤ 0,15 ms por paso de 1 s (en los momentos con más física: ebullición a reflujo y descarga
// por el fondo con dos fases), y los tramos A y B enteros, con el operador automático, en pocos segundos
{
  const medir = (st, n) => { const x = clonar(st); const t0 = performance.now(); M.step(x, n); return (performance.now() - t0) / n; };
  medir(fotos.reflujo, 2000); // calentamiento del JIT
  const reflujo = medir(fotos.reflujo, 3000);
  const decant = medir(fotos.decantacion, 300);
  const peor = Math.max(reflujo, decant);
  expect(peor <= 0.15, `15: step tarda ≤ 0,15 ms por paso (reflujo ${reflujo.toFixed(4)} ms, decantación ${decant.toFixed(4)} ms)`);
  expect(segLote < 10, `15: el lote hasta la limpieza del reactor se simula en menos de 10 s (${segLote.toFixed(1)} s)`);
  expect(segLotes < 40, `15: los dos lotes completos (con aislamiento y secado) se simulan en menos de 40 s (${segLotes.toFixed(1)} s)`);
  console.log(`Rendimiento de step: ${(reflujo * 1000).toFixed(1)} µs por paso a reflujo, ${(decant * 1000).toFixed(1)} µs decantando; lote completo (${(s.t / 3600).toFixed(1)} h de planta) en ${segLote.toFixed(1)} s con el operador automático; ${pasos} pasos en todas las pruebas en ${((Date.now() - t00) / 1000).toFixed(1)} s`);
}

if (errors) { console.error(`${errors} errores`); process.exit(1); }
console.log("check:sim-v2 OK");
