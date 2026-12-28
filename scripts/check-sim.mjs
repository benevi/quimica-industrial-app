// Comprobaciones del simulador de planta sin navegador. Uso: npm run check:sim
// El simulador de planta es la planta de vidrio (R-501, src/sim/vidrio; su motor se prueba en check:sim-vidrio). Aquí:
// la auditoría de hojas, los reactores anteriores (/simulador/reactor-v1 y el R-204 v2 en /simulador/r204, para
// partidas viejas), los botones «Practicar» de las lecciones y las misiones de planta de certificaciones.
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
const root = fileURLToPath(new URL("../src", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
let errors = 0;
const expect = (cond, msg) => { if (!cond) { console.error("ERROR", msg); errors++; } };
const cat = new Set(JSON.parse(readFileSync(root + "/content/catalog.generated.json", "utf8")).map((l) => l.slug));

// 8d. Las lecciones que enlaza la auditoría de hojas existen en el catálogo
{
  const A = await jiti.import(root + "/sim/audit.ts");
  for (const c of A.AUDIT_CASES) for (const e of c.errors) {
    const l = A.auditLesson(e);
    expect(l && cat.has(l.slug), `8d: el error ${c.id}/${e.line} enlaza a una lección que no existe: ${l?.slug}`);
  }
  for (const k of Object.keys(A.AUDIT_CATEGORIES)) expect(cat.has(A.AUDIT_CATEGORIES[k].lesson.slug), `8d: la categoría ${k} enlaza a una lección que no existe`);
}

// ───────── Reactor R-204: modelo físico, hoja y revisión ─────────
const RM = await jiti.import(root + "/sim/reactor/model.ts");
const RH = await jiti.import(root + "/sim/reactor/hoja.ts");

/** Lleva el lote del R-204 como pide la hoja. `opts` cambia la temperatura o el caudal de adición. */
function reactorLote(opts = {}) {
  const fault = opts.fault ?? null;
  const s = RM.newState(fault);
  const h = RH.newHoja();
  const i = s.inputs;
  const run = (sec, cond) => { for (let k = 0; k < sec; k++) { RM.step(s, 1); if (opts.onStep) opts.onStep(s); if (cond && cond()) return true; } return false; };
  const note = (id, v) => RH.anotar(h, s, id, String(v).replace(".", ","));
  const firma = (p) => { h.firmas[p] = s.t; };
  const o2Ciclo = [];
  note("estado", "Limpio"); note("fondo", "Cerrada"); note("pdisco", "0"); note("barrera", RM.fmt(s.barrera, 0)); note("n2", "4,0"); firma("previas");
  for (let c = 0; c < 3; c++) {
    i.vacio = true; run(3600, () => RM.pAbs(s) < 0.2); i.vacio = false;
    i.xvN2 = true; run(3600, () => RM.pAbs(s) >= 1.0); i.xvN2 = false; run(2);
    o2Ciclo.push(RM.o2(s));
  }
  s.ciclos.forEach((c, k) => note("ciclo" + (k + 1), c.pMin));
  note("o2", RM.fmt(RM.o2(s), 2)); i.picOn = true; firma("inertizacion");
  i.carga = true; run(7200, () => s.solCargada >= 2610); i.carga = false;
  note("cargado", Math.round(s.solCargada)); note("nivelCarga", RM.fmt(RM.nivel(s), 1)); firma("carga");
  i.agitOn = true; run(60); note("rpm", Math.round(s.rpm)); firma("agitacion");
  const t0 = s.t;
  const tAd = opts.tAdicion ?? 70;
  i.ticMasaOn = true; i.jMode = "CAS"; i.tMasaSp = tAd;
  run(4 * 3600, () => s.tm >= tAd - 0.5);
  const calentamiento = (s.t - t0) / 60;
  note("horaCal", RM.fmtHora(s.t)); run(600); run(3 * 3600, () => s.tm >= 68 && s.tm <= 74); note("tmCal", RM.fmt(RM.tmLeida(s), 1)); firma("calentamiento");
  i.feedSp = opts.feed ?? 600; i.dosif = true;
  let maxB = 0;
  run(5 * 3600, () => { maxB = Math.max(maxB, s.mB); if (opts.onAdicion) opts.onAdicion(s); return s.bAlimentado >= 600; });
  i.dosif = false;
  if (s.inicioAdicion !== null) note("iniAd", RM.fmtHora(s.inicioAdicion));
  if (s.finAdicion !== null) note("finAd", RM.fmtHora(s.finAdicion));
  note("kgB", RM.fmt(s.bIndicado, 1)); note("tminAd", RM.fmt(s.minTmAdicion ?? 0, 1)); note("tmaxAd", RM.fmt(s.maxTmAdicion ?? 0, 1)); firma("adicion");
  i.tMasaSp = 125;
  run(4 * 3600, () => s.inicioReflujo !== null);
  if (s.inicioReflujo !== null) note("iniRef", RM.fmtHora(s.inicioReflujo));
  note("tmRef", RM.fmt(RM.tmLeida(s), 1));
  run(5 * 3600, () => s.tiempoReflujo >= 7200);
  note("finRef", RM.fmtHora(s.t));
  firma("reflujo");
  RM.tomarMuestra(s); note("horaIpc", RM.fmtHora(s.t));
  i.tMasaSp = 25; i.medio = "glicol";
  run(1800);
  const m = s.samples.at(-1);
  note("bRes", RM.fmt(m.bResidual, 2)); note("imp", RM.fmt(m.impureza, 2)); firma("ipc");
  run(12 * 3600, () => s.tm <= 26);
  note("tmFin", RM.fmt(RM.tmLeida(s), 1)); firma("enfriamiento");
  i.fondo = true; run(7200, () => RM.volLiquido(s) < 0.5); i.agitOn = false; run(7200, () => RM.mLiquido(s) < 5); i.fondo = false;
  note("kgDesc", Math.round(s.mDescargado)); note("estadoFin", "Sucio"); firma("descarga");
  if (opts.incidencias) note("incidencias", opts.incidencias);
  RM.ackAlarm(s);
  firma("cierre");
  RM.ackAlarm(s);
  return { s, h, o2Ciclo, calentamiento, maxB, r: RH.revisar(s, h) };
}

{
  const L = reactorLote();
  const [a, b, c] = L.o2Ciclo;
  expect(Math.abs(a - 4.2) < 0.05 && Math.abs(b - 0.84) < 0.02 && Math.abs(c - 0.17) < 0.01, `9: oxígeno por ciclo como en la lección (${L.o2Ciclo.map((x) => x.toFixed(2))})`);
  expect(L.calentamiento > 60 && L.calentamiento < 85, `9: calentar de 20 a 70 °C lleva unos 74 min como en la lección (${L.calentamiento.toFixed(0)} min)`);
  expect(L.s.maxTmAdicion <= 75 && L.s.minTmAdicion >= 68, `9: la cascada mantiene la masa entre 68 y 75 °C en la adición (${L.s.minTmAdicion.toFixed(1)}–${L.s.maxTmAdicion.toFixed(1)})`);
  const tb = RM.tEbullicion(RM.P.pAtm);
  expect(Math.abs(tb - 110.6) < 0.3, `9: el tolueno hierve a unos 110,6 °C a 1 atm (${tb.toFixed(1)})`);
  expect(L.s.tm < 30 && L.s.mDescargado > 3150, `9: el lote se enfría y se descarga entero (${L.s.mDescargado.toFixed(0)} kg)`);
  const graves = L.r.hallazgos.filter((x) => x.grav !== "menor");
  expect(graves.length === 0, `9: un lote bien hecho no tiene hallazgos graves (${graves.map((x) => x.texto).join(" | ")})`);
}
{
  // Máximo teórico de adición con la camisa a 70 °C: unos 30 kW entre 150 kJ/kg netos, unos 12 kg/min
  const s = RM.newState();
  s.mSol = 2610; s.tm = 70; s.rpm = 90;
  const ua = RM.coefU(s) * RM.areaMojada(s);
  const tj = (ua * 70 + RM.P.UAfrio * RM.P.tAguaTorre) / (ua + RM.P.UAfrio);
  const q = ua * (70 - tj);
  const neto = RM.P.dHr - RM.P.cpB * (70 - RM.P.tFeed);
  const kgmin = (q / neto) * 60;
  expect(Math.abs(neto - 150e3) < 1, `10: el calor neto por kg de B a 70 °C es 150 kJ (${neto / 1000})`);
  expect(kgmin > 11 && kgmin < 13.5, `10: la camisa admite unos 12 kg/min de adición (${kgmin.toFixed(1)})`);
}
{
  const frio = reactorLote({ tAdicion: 55 });
  expect(frio.maxB > 200, `11: adicionar a 55 °C acumula B sin reaccionar (${frio.maxB.toFixed(0)} kg)`);
  expect(frio.r.hallazgos.some((x) => x.texto.includes("acumulación")), "11: la revisión señala la temperatura baja en la adición");
  const rapido = reactorLote({ feed: 1200 });
  expect(rapido.s.maxTmAdicion > 75, `11: adicionar al doble de caudal pasa de 75 °C (${rapido.s.maxTmAdicion.toFixed(1)})`);
  expect(rapido.r.hallazgos.some((x) => x.texto.includes("menos de los 60")), "11: la revisión señala la adición demasiado rápida");
}
{
  // Avería: se pierde el agua de la camisa. El operador para la adición al ver la alarma y avisa.
  let avisado = false;
  const L = reactorLote({
    fault: "agua",
    incidencias: "Pérdida de agua de refrigeración durante la adición: se paró la adición y se avisó.",
    onAdicion: (s) => {
      if (s.alarms.some((a) => a.id === "CWL" && a.active) && !avisado) { s.inputs.dosif = false; RM.avisar(s, "sin agua de torre en la TCU"); avisado = true; }
      if (avisado && !RM.activa(s, "agua") && !s.inputs.dosif && s.tm < 73 && s.finAdicion === null) s.inputs.dosif = true;
    },
  });
  expect(avisado && RM.averia(L.s, "agua").aviso !== null, "12: la avería de agua dispara su alarma y se puede avisar");
  expect(L.s.maxTmAdicion < 80 && L.s.finAdicion !== null, `12: parando la adición a tiempo no se llega a 80 °C y se termina tras la reparación (${L.s.maxTmAdicion.toFixed(1)}, ${L.s.bAlimentado.toFixed(0)} kg)`);
  expect(!L.r.hallazgos.some((x) => x.texto.includes("no consta ningún aviso")), "12: el aviso queda registrado en la revisión");
  const sinAviso = reactorLote({ fault: "agua" });
  expect(sinAviso.r.hallazgos.some((x) => x.texto.includes("no consta ningún aviso")), "12: sin aviso, la revisión lo señala");
  expect(sinAviso.r.hallazgos.some((x) => x.texto.includes("no se hizo lo que pedía")), "12: sin respuesta, la revisión lo señala");
}
{
  // Avería: fuga en el vacío. No se llega a 200 mbar abs y el interlock I-05 no deja cargar.
  const s = RM.newState("vacio");
  for (let c = 0; c < 3; c++) {
    s.inputs.vacio = true; for (let k = 0; k < 900; k++) RM.step(s, 1); s.inputs.vacio = false;
    s.inputs.xvN2 = true; for (let k = 0; k < 900 && RM.pAbs(s) < 1; k++) RM.step(s, 1); s.inputs.xvN2 = false; RM.step(s, 2);
  }
  expect(s.ciclos.every((c) => c.pMin > 400), `13: con fuga el vacío no baja de 400 mbar abs (${s.ciclos.map((c) => c.pMin)})`);
  expect(RM.o2(s) > 2 && RM.puedeCargar(s) !== null, `13: con ${RM.o2(s).toFixed(1)} % de O₂ el interlock no deja cargar`);
}
{
  // Ciclos de inertización encadenados sin pausa (cerrar N₂ y abrir vacío a la vez): se cuentan los tres
  const s = RM.newState();
  for (let c = 0; c < 3; c++) {
    s.inputs.vacio = true; for (let k = 0; k < 3600 && RM.pAbs(s) > 0.2; k++) RM.step(s, 1); s.inputs.vacio = false;
    s.inputs.xvN2 = true; for (let k = 0; k < 3600 && RM.pAbs(s) < 1; k++) RM.step(s, 1); s.inputs.xvN2 = false;
  }
  RM.step(s, 1);
  expect(s.ciclos.length === 3, `13: tres ciclos seguidos sin pausa cuentan como tres (${s.ciclos.length})`);
  // La guía paso a paso cubre cada paso de la hoja y sus lecturas se calculan sin errores
  const PG = await jiti.import(root + "/sim/reactor/pasos.ts");
  for (const p of RH.PASOS) {
    const g = PG.GUIA_PASOS[p.id];
    expect(g && g.hacer.length > 0 && g.mirar(s).length > 0, `13: la guía tiene el paso «${p.id}»`);
  }
  const AY = await jiti.import(root + "/sim/reactor/ayudas.ts");
  for (const a of RM.ALARMS) expect(AY.AYUDA_ALARMA[a.id], `13: la alarma ${a.id} tiene su explicación`);
  for (const t of Object.keys(RM.INTERLOCKS)) expect(AY.AYUDA_INTERLOCK[t], `13: el interlock ${t} dice qué hacer`);
}


{
  // Un operador que reacciona como dice la guía resuelve cada avería sin hallazgos críticos
  const bueno = (s) => {
    const i = s.inputs;
    for (const f of s.faults) {
      if (f.estado === "activa") {
        if (f.aviso === null) RM.avisar(s, "avería " + f.id);
        if (f.id === "agua") i.medio = "glicol";
        if (f.id === "sensor") i.sondaB = true;
        if (f.id === "valvulaB") i.aislaB = true;
        if (f.id === "caudalimetro" && i.feedSp > 480) i.feedSp = 480;
        if (f.id === "barrera") RM.rellenarBarrera(s);
        if (f.id === "agitador") i.dosif = false;
        if (f.id === "condensador") { i.ticMasaOn = false; i.jMode = "MAN"; i.jOut = 0; }
      }
      if (f.estado === "resuelta" && f.fin !== null && s.t - f.fin < 5) {
        if (f.id === "condensador" || f.id === "corte") { i.ticMasaOn = true; i.jMode = "CAS"; }
        if (f.id === "corte" || f.id === "agitador") i.agitOn = true;

      }
    }
    if (RM.activa(s, "caudalimetro") && s.bAlimentado >= 600) i.dosif = false;
    // Tras el disparo del agitador: reanudar la adición solo con agitación estable y la masa en su intervalo
    const ag = RM.averia(s, "agitador");
    if (ag && ag.estado === "resuelta" && s.finAdicion === null && !i.dosif && s.rpm > 85 && s.tm > 68 && s.tm < 73) i.dosif = true;
  };
  const aparecidas = [];
  for (const f of RM.FAULTS) {
    const L = reactorLote({ fault: f.id, onStep: bueno, incidencias: "Avería " + f.title + ": se avisó y se actuó según la guía." });
    const st = RM.averia(L.s, f.id);
    if (st.desde !== null) aparecidas.push(f.id);
    expect(st.desde !== null, `14: la avería «${f.id}» aparece en su fase`);
    expect(st.respuesta !== null, `14: la respuesta correcta a «${f.id}» queda registrada`);
    const crit = L.r.hallazgos.filter((x) => x.grav === "crítica");
    expect(crit.length === 0, `14: «${f.id}» bien llevada no deja hallazgos críticos (${crit.map((x) => x.texto).join(" | ")})`);
  }
  const sucia = reactorLote({ fault: "camisaSucia" });
  const limpia = reactorLote();
  expect(sucia.calentamiento > limpia.calentamiento, `14: con la camisa sucia calentar tarda más (${sucia.calentamiento.toFixed(0)} frente a ${limpia.calentamiento.toFixed(0)} min)`);
  expect(sucia.s.maxTmAdicion > limpia.s.maxTmAdicion + 1, `14: con la camisa sucia la masa sube más en la adición (${sucia.s.maxTmAdicion.toFixed(1)} frente a ${limpia.s.maxTmAdicion.toFixed(1)} °C)`);
  const corte = reactorLote({ fault: "corte", onStep: bueno });
  expect(corte.s.alarms.length >= 0 && RM.averia(corte.s, "corte").fin !== null, "14: tras el corte vuelve la corriente");
  const turno = RM.newState(["vacio", "agua", "corte"]);
  expect(turno.faults.length === 3, "14: el turno real admite varias averías a la vez");
}

// 15. Botones «Practicar» de las lecciones: el simulador de lote es uno solo (sin tramos ni incidencias en la dirección)
{
  const PR = await jiti.import(root + "/content/practica.ts");
  const rutas = ["/simulador", "/simulador/auditoria", "/fds"];
  for (const [slug, ps] of Object.entries(PR.practicas)) {
    expect(cat.has(slug), `15: la lección «${slug}» de los botones «Practicar» existe`);
    for (const p of ps) {
      expect(rutas.includes(p.href), `15: «${slug}» enlaza a una ruta que existe y sin parámetros (${p.href})`);
      expect(p.detalle.length > 20 && !/tramo/i.test(p.detalle + p.label), `15: «${slug}» dice en qué paso del lote se practica, sin tramos`);
    }
    const claves = ps.map((p) => p.href + p.label + p.detalle);
    expect(new Set(claves).size === claves.length, `15: «${slug}» repite un botón`);
  }
  // Las averías y los pasos que nombran los botones existen en el simulador de planta (planta de vidrio)
  const AV = await jiti.import(root + "/sim/vidrio/averias.ts");
  const PV = await jiti.import(root + "/sim/vidrio/pasos.ts");
  const titulos = new Set(AV.AVERIAS.map((a) => a.titulo));
  const pasos = new Map(PV.PASOS.map((p) => [p.n, p.titulo]));
  for (const [slug, ps] of Object.entries(PR.practicas)) for (const p of ps) {
    const m = /elige la avería «([^»]+)»/.exec(p.detalle);
    if (m) expect(titulos.has(m[1]), `15: «${slug}» nombra una avería que no existe en la planta de vidrio: ${m[1]}`);
    for (const x of p.detalle.matchAll(/[Pp]asos? (\d+) «([^»]+)»/g)) expect(pasos.get(Number(x[1])) === x[2], `15: «${slug}» nombra el paso ${x[1]} «${x[2]}», que en la hoja es «${pasos.get(Number(x[1]))}»`);
    for (const x of p.detalle.matchAll(/ y (\d+) «([^»]+)»|, (\d+) «([^»]+)»/g)) { const n = Number(x[1] ?? x[3]); const tt = x[2] ?? x[4]; expect(pasos.get(n) === tt, `15: «${slug}» nombra el paso ${n} «${tt}», que en la hoja es «${pasos.get(n)}»`); }
    expect(!/R-204|HT-2\d\d|glicol|FN-210|C-215|S-20[46]|D-204/.test(p.detalle + p.label), `15: «${slug}» describe el R-204 anterior: ${p.detalle}`);
  }
}

// 19. Misiones de certificaciones: cada simulador marca las suyas cuando se cumplen, y solo entonces
{
  const M = await jiti.import(root + "/sim/misiones.ts");
  const MP = await jiti.import(root + "/certs/misiones-planta.ts");
  const A = await jiti.import(root + "/sim/audit.ts");
  const ids = new Set(MP.MISIONES_PLANTA.map((m) => m.id));
  expect(ids.size === MP.MISIONES_PLANTA.length, "19: ids de misión repetidas");
  for (const m of MP.MISIONES_PLANTA) {
    expect(m.certs.every((c) => ["quie0108", "upv-gmp"].includes(c)), `19: ${m.id} apunta a una certificación que no existe`);
    expect(m.href === "/simulador" || m.href === "/simulador/auditoria", `19: ${m.id} enlaza a una ruta que no existe: ${m.href}`);
  }
  // Las ids de siempre siguen en la lista (se guardan en el estado de certificaciones), salvo la retirada
  for (const id of ["pl-lote-guiado", "pl-lote-liberable", "pl-lote-incidencias", "pl-lote-turno-duro", "pl-r204-conforme", "pl-r204-turno", "pl-nutsche"]) {
    expect(ids.has(id), `19: falta la misión ${id}`);
  }
  expect(!ids.has("pl-nutsche-relevo"), "19: la misión del relevo del Nutsche está retirada");

  // Simulador de planta: lote de la planta de vidrio (src/sim/vidrio/operador.ts) por los dos destinos
  const OV = await jiti.import(root + "/sim/vidrio/operador.ts");
  const NV = await jiti.import(root + "/sim/vidrio/motor.ts");
  const lotesV = {};
  for (const destino of ["FN-551", "C-552"]) {
    const { s, op } = OV.loteBueno({ destino });
    lotesV[destino] = s;
    expect(op.fallos.length === 0, `19: el lote bueno de vidrio (${destino}) va sin fallos (${op.fallos.slice(0, 3)})`);
    const mv = M.misionesLoteVidrio(s);
    expect(mv.every((x) => ids.has(x)), `19: el lote de vidrio marca misiones que no existen (${mv})`);
    for (const x of ["pl-lote-guiado", "pl-lote-liberable", "pl-r204-conforme", "pl-nutsche"]) expect(mv.includes(x), `19: un lote bueno de vidrio (${destino}) cumple ${x} (${mv})`);
    for (const x of ["pl-lote-incidencias", "pl-lote-turno-duro", "pl-r204-turno"]) expect(!mv.includes(x), `19: un lote de vidrio sin averías (${destino}) no cumple ${x} (${mv})`);
  }
  expect(M.misionesLoteVidrio(NV.nuevoLote({ destino: "FN-551" })).length === 0, "19: un lote de vidrio recién empezado no cumple nada");
  {
    const op = OV.crearOperador(NV.nuevoLote({ destino: "C-552" }));
    OV.correrHasta(op, "envasado");
    expect(M.misionesLoteVidrio(op.s).length === 0, "19: un lote de vidrio sin envasar ni cerrar la hoja no cumple nada");
  }
  // Averías de vidrio: se simulan sobre el lote terminado
  const conAveriasV = (n, avisa, responde) => {
    const s = structuredClone(lotesV["FN-551"]);
    s.averias = ["faltaVapor", "purgador", "agitadorParado", "fv511Pegada"].slice(0, n).map((id) => ({ id, estado: "resuelta", desde: 100, aviso: avisa ? 110 : null, respuesta: responde ? 120 : null, reparada: 300, dato: 0 }));
    return M.misionesLoteVidrio(s);
  };
  expect(conAveriasV(2, true, true).includes("pl-lote-incidencias") && conAveriasV(2, true, true).includes("pl-r204-turno"), "19: dos averías avisadas y respondidas cumplen «Incidencias» y «Turno real»");
  expect(!conAveriasV(2, false, false).includes("pl-lote-incidencias") && !conAveriasV(2, true, false).includes("pl-r204-turno"), "19: sin avisar o sin responder no se cumplen");
  expect(!conAveriasV(2, true, true).includes("pl-lote-turno-duro") && conAveriasV(4, true, true).includes("pl-lote-turno-duro"), "19: «Turno complicado» pide cuatro averías bien respondidas");
  {
    const s = structuredClone(lotesV["FN-551"]);
    s.registros.golpes = [{ t: 100, texto: "golpe" }];
    expect(!M.misionesLoteVidrio(s).includes("pl-r204-conforme"), "19: con un golpe de ariete no cuenta «Reactor vitrificado sin sustos»");
  }

  // Lote del R-204 v2 (/simulador/r204, partidas antiguas)
  const OP = await jiti.import(root + "/sim/reactor/v2/operador.ts");
  const H2 = await jiti.import(root + "/sim/reactor/v2/hoja.ts");
  const M2 = await jiti.import(root + "/sim/reactor/v2/model.ts");
  const lote = OP.loteBienHecho();
  const lm = M.misionesLoteR204(lote.s, lote.h);
  expect(lm.every((x) => ids.has(x)), `19: el lote marca misiones que no existen (${lm})`);
  expect(lm.includes("pl-lote-guiado") && lm.includes("pl-r204-conforme"), `19: un lote bien hecho cumple el primer lote y reactor conforme (${lm})`);
  expect(lm.includes("pl-lote-liberable") === (lote.s.modo === "realista"), `19: «un lote que calidad libera» solo en el modo realista (${lote.s.modo}: ${lm})`);
  expect(!lm.includes("pl-lote-incidencias") && !lm.includes("pl-lote-turno-duro") && !lm.includes("pl-r204-turno"), `19: sin averías no se cumplen las de incidencias (${lm})`);
  expect(lm.includes("pl-nutsche") === (lote.s.receptores["FN-210"].mTorta > 0), `19: el filtro-secador cuenta solo si el lote pasa por el FN-210 (${lm})`);
  const fn = OP.loteBienHecho({ destinoHoja: "FN-210" });
  expect(M.misionesLoteR204(fn.s, fn.h).includes("pl-nutsche"), `19: un lote bien hecho que pasa por el FN-210 cumple «Filtro-secador conforme» (${M.misionesLoteR204(fn.s, fn.h)})`);
  expect(M.misionesLoteR204(M2.newState(), H2.newHoja()).length === 0, "19: un lote sin terminar no cumple nada");
  // Averías: se simulan las marcas de las que salieron sobre el lote terminado
  const conAverias = (n, avisa, responde) => {
    const s = structuredClone(lote.s);
    s.faults = ["agua", "agitador", "sensor", "vacio"].slice(0, n).map((id) => ({ id, estado: "resuelta", desde: 100, fin: 200, aviso: avisa ? 110 : null, reparacion: 150, respuesta: responde ? 120 : null, pistas: 0, dato: 0 }));
    const h = structuredClone(lote.h);
    h.entries.incidencias = { ...(h.entries.incidencias ?? {}), value: "Averías del turno: se avisó y se actuó según el procedimiento." };
    return M.misionesLoteR204(s, h);
  };
  expect(conAverias(2, true, false).includes("pl-lote-incidencias"), "19: dos averías avisadas cumplen «Incidencias sin riesgos»");
  expect(!conAverias(2, false, false).includes("pl-lote-incidencias"), "19: sin avisar no se cumple «Incidencias sin riesgos»");
  expect(!conAverias(2, true, true).includes("pl-lote-turno-duro") && conAverias(4, true, true).includes("pl-lote-turno-duro"), "19: «Turno complicado» pide cuatro averías bien respondidas");
  expect(!conAverias(4, true, false).includes("pl-lote-turno-duro"), "19: «Turno complicado» no cuenta si alguna avería quedó sin respuesta");

  // Reactor anterior (partidas viejas)
  const L = reactorLote();
  const rm = M.misionesReactor(L.s, L.h);
  expect(rm.includes("pl-r204-conforme") && !rm.includes("pl-r204-turno"), `19: R-204 anterior conforme → ${rm} (${L.r.hallazgos.map((x) => x.texto)})`);
  expect(M.misionesReactor(RM.newState(null), RH.newHoja()).length === 0, "19: un R-204 anterior sin descargar no cumple nada");

  // Auditoría de hojas
  for (const c of A.AUDIT_CASES) {
    const res = A.gradeAudit(c, c.errors.map((e) => ({ line: e.line, cat: e.cat })));
    expect(M.misionesAuditoria({ [c.id]: { score: res.score, max: res.max } }).includes(`pl-auditoria-${c.id}`), `19: auditoría ${c.id} perfecta cumple su misión`);
    const sobra = c.lines.find((l) => !c.errors.some((e) => e.line === l.id));
    const res2 = A.gradeAudit(c, [...c.errors.map((e) => ({ line: e.line, cat: e.cat })), { line: sobra.id, cat: "spec" }]);
    expect(M.misionesAuditoria({ [c.id]: { score: res2.score, max: res2.max } }).length === 0, `19: auditoría ${c.id} con un falso positivo no cumple`);
    expect(ids.has(`pl-auditoria-${c.id}`), `19: falta la misión de la auditoría ${c.id}`);
  }

  // Las partidas guardadas en el navegador se leen sin fallar (y las del «Lote completo» y el Nutsche ya no cuentan)
  const almacen = new Map();
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem: (k) => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: (k) => almacen.delete(k) };
  almacen.set("quimica-app:simulador:v1", JSON.stringify({ version: 1, closed: true }));
  almacen.set("quimica-app:nutsche:v1", "{rota");
  almacen.set("quimica-app:reactor-r204:v2", JSON.stringify({ version: 2, s: lote.s, hoja: lote.h, started: true, scenario: "", tramo: "A", modo: lote.s.modo }));
  const g = M.misionesGuardadas();
  expect(g.includes("pl-lote-guiado") && g.includes("pl-r204-conforme"), `19: el lote guardado del R-204 v2 cuenta (${g})`);
  almacen.clear();
  almacen.set("quimica-app:planta-vidrio:v2", JSON.stringify({ version: 1, guardado: 0, s: lotesV["C-552"] }));
  const gv = M.misionesGuardadas();
  expect(gv.includes("pl-lote-liberable") && gv.includes("pl-nutsche"), `19: el lote guardado de la planta de vidrio cuenta (${gv})`);
}

// 20. Casos «¿Qué harías si…?» (src/content/casos-planta.ts): ids únicos, opciones con su explicación, la buena en
// rango, lecciones que existen y que la buena no sea casi siempre la opción más larga ni la más corta.
{
  const { casosPlanta } = await jiti.import(root + "/content/casos-planta.ts");
  const ids = new Set();
  let decisiones = 0, larga = 0, corta = 0;
  expect(casosPlanta.length >= 8, `20: hay al menos 8 casos (${casosPlanta.length})`);
  for (const c of casosPlanta) {
    expect(!ids.has(c.id), `20: id repetida ${c.id}`);
    ids.add(c.id);
    expect(c.planteamiento.length > 0 && c.recuerda.length > 0, `20: ${c.id} sin planteamiento o sin resumen`);
    expect(c.decisiones.length >= 2, `20: ${c.id} tiene menos de 2 decisiones`);
    for (const l of c.lecciones) expect(cat.has(l), `20: ${c.id} enlaza a una lección que no existe: ${l}`);
    const textos = [c.titulo, ...c.planteamiento, ...c.recuerda];
    for (const [i, d] of c.decisiones.entries()) {
      decisiones++;
      expect(d.opciones.length >= 2 && d.opciones.length <= 4, `20: ${c.id}/${i + 1} debe tener de 2 a 4 opciones`);
      expect(Number.isInteger(d.buena) && d.buena >= 0 && d.buena < d.opciones.length, `20: ${c.id}/${i + 1} buena fuera de rango`);
      for (const o of d.opciones) expect(o.texto.trim() && o.porque.trim(), `20: ${c.id}/${i + 1} opción sin texto o sin explicación`);
      const lens = d.opciones.map((o) => o.texto.length);
      if (lens[d.buena] === Math.max(...lens)) larga++;
      if (lens[d.buena] === Math.min(...lens)) corta++;
      textos.push(d.situacion, d.pregunta, ...d.opciones.flatMap((o) => [o.texto, o.porque]));
    }
    for (const t of textos) expect(!t.includes("→"), `20: ${c.id} usa la flecha «→»`);
  }
  expect(larga / decisiones <= 0.6, `20: la buena es la opción más larga en ${larga} de ${decisiones} decisiones (máximo 60 %)`);
  expect(corta / decisiones <= 0.6, `20: la buena es la opción más corta en ${corta} de ${decisiones} decisiones (máximo 60 %)`);
  console.log(`  Casos «¿Qué harías si…?»: ${casosPlanta.length} casos, ${decisiones} decisiones; la buena es la más larga en ${larga} y la más corta en ${corta}`);
}

console.log(errors ? `${errors} errores` : "Simulador de planta: auditoría, reactores anteriores, botones «Practicar» y misiones (planta de vidrio y R-204) OK");
process.exit(errors ? 1 : 0);
