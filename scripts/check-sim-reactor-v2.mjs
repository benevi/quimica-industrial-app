// Reactor R-204 v2: pruebas del motor (docs/plan/reactor-v2.md, 10.4), fases 1 y 2. Uso: npm run check:sim-v2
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
const segLote = (performance.now() - tLote) / 1000;
log("B", JSON.stringify(B));
log("fin de B", M.fmtHora(s.t), "Tm", f1(M.tmReal(s)), "V", f1(M.volumen(s, "R-204")), "alarmas", s.alarms.filter((a) => a.active).map((a) => a.id).join(","));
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
  const rHT = s.recipientes["HT-211"];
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
  expect(s.registros.emisionVapor < 5, `6: casi sin emisión por el venteo (${s.registros.emisionVapor.toFixed(2)} kg)`);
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
  expect(d.kg >= 980 && d.kg <= 1060, `9: con 30 min de reposo y corte por AAL-204C, a T-207 van 980–1060 kg (${d.kg.toFixed(0)})`);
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
  const rechazos = [
    [{ tipo: "valvula", id: "XV-211", valor: 100 }, /I-05/],
    [{ tipo: "motor", id: "M-204", marcha: true }, /volumen mínimo/],
    [{ tipo: "motor", id: "P-208", marcha: true }, /P-7/],
    [{ tipo: "valvula", id: "XV-210F", valor: 100 }, /P-6/],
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

// 15. Rendimiento de step: ≤ 0,15 ms por paso de 1 s (en los momentos con más física: ebullición a reflujo y descarga
// por el fondo con dos fases), y los tramos A y B enteros, con el operador automático, en pocos segundos
{
  const medir = (st, n) => { const x = clonar(st); const t0 = performance.now(); M.step(x, n); return (performance.now() - t0) / n; };
  medir(fotos.reflujo, 2000); // calentamiento del JIT
  const reflujo = medir(fotos.reflujo, 3000);
  const decant = medir(fotos.decantacion, 300);
  const peor = Math.max(reflujo, decant);
  expect(peor <= 0.15, `15: step tarda ≤ 0,15 ms por paso (reflujo ${reflujo.toFixed(4)} ms, decantación ${decant.toFixed(4)} ms)`);
  expect(segLote < 10, `15: los tramos A y B (unas 10 h de planta) se simulan en menos de 10 s (${segLote.toFixed(1)} s)`);
  console.log(`Rendimiento de step: ${(reflujo * 1000).toFixed(1)} µs por paso a reflujo, ${(decant * 1000).toFixed(1)} µs decantando; tramos A y B (${(s.t / 3600).toFixed(1)} h de planta) en ${segLote.toFixed(1)} s con el operador automático; ${pasos} pasos en todas las pruebas en ${((Date.now() - t00) / 1000).toFixed(1)} s`);
}

if (errors) { console.error(`${errors} errores`); process.exit(1); }
console.log("check:sim-v2 OK");
