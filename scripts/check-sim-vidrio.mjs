// Planta de vidrio (simulador v3): pruebas del motor (docs/plan/reactor-vidrio.md). Uso: npm run check:sim-vidrio [-v]
// Un operador automático (src/sim/vidrio/operador.ts) lleva el lote usando solo las acciones del operador, como haría la
// pantalla. Comprueba: lote bueno por los dos caminos (FN-551 y C-552) sin hallazgos críticos ni mayores y con el balance
// cerrado, los errores clásicos con su alarma y su hallazgo, las 12 averías (aparecen, se detectan y se resuelven),
// enclavamientos, la hoja (ALCOA+), el guardado, que el motor es determinista y puro, y su rendimiento.
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
const V = await jiti.import(root + "/sim/vidrio/index.ts");
const OP = await jiti.import(root + "/sim/vidrio/operador.ts");
const CA = await jiti.import(root + "/sim/vidrio/camisa.ts");

let errors = 0;
const expect = (cond, msg) => { if (!cond) { console.error("ERROR", msg); errors++; } };
const VERBOSE = process.argv.includes("-v");
const log = (...a) => { if (VERBOSE) console.log(...a); };
const t00 = Date.now();
const h = (t) => (t / 3600).toFixed(1);
const graves = (r) => r.hallazgos.filter((x) => x.grav !== "menor");
const vol0 = (s, id) => V.niveles(s)[id].litros < 0.5;
/** Lleva un lote bueno hasta media destilación a vacío (para mirar lecturas y medir el rendimiento). */
function destilando(op) {
  OP.correrHasta(op, "destilacion");
  const s = op.s;
  OP.empezarDestilacion(op);
  op.hasta(() => s.registros.destilado > 100, 3 * 3600, "media destilación");
}

/* ───────────────────────────── 1. Lote bueno por los dos caminos ───────────────────────────── */

const lotes = {};
for (const destino of ["FN-551", "C-552"]) {
  const t0 = Date.now();
  const s = V.nuevoLote({ destino });
  const op = OP.crearOperador(s);
  const dur = {};
  for (const p of V.PASO_IDS) {
    if (V.pasoActual(s) !== p) break;
    const ini = s.t;
    OP.GUION[p](op);
    dur[p] = (s.t - ini) / 60;
  }
  const seg = (Date.now() - t0) / 1000;
  lotes[destino] = { s, op, seg };
  const r = V.revisar(s);
  expect(op.fallos.length === 0, `1 ${destino}: el operador automático no tiene fallos (${op.fallos.slice(0, 3).join(" | ")})`);
  expect(V.pasoActual(s) === null, `1 ${destino}: los 18 pasos firmados (falta ${V.pasoActual(s)})`);
  expect(graves(r).length === 0, `1 ${destino}: sin hallazgos críticos ni mayores (${graves(r).map((x) => x.texto).join(" | ")})`);
  const cierre = V.cierreBalance(s);
  expect(Math.abs(cierre) <= 0.5, `1 ${destino}: balance de materia dentro de ±0,5 % (${cierre.toFixed(3)} %)`);
  const rend = (s.envasado.kg / V.TEORICO) * 100;
  expect(rend >= 88 && rend <= 98, `1 ${destino}: rendimiento entre 88 y 98 % (${rend.toFixed(1)} %)`);
  const sal = V.salicilicoProducto(s);
  expect(sal !== null && sal <= 0.05, `1 ${destino}: ácido salicílico libre en el producto ≤ 0,05 % (${sal?.toFixed(3)} %)`);
  expect(s.t / 3600 > 20 && s.t / 3600 < 36, `1 ${destino}: duración realista, unas 30 h de planta (${h(s.t)} h)`);
  const lod = s.registros.lodFinal;
  expect(lod !== null && lod <= 0.5, `1 ${destino}: LOD final ≤ 0,5 % (${lod})`);
  expect(s.registros.destinoUsado === destino, `1 ${destino}: la suspensión fue al destino de la hoja (${s.registros.destinoUsado})`);
  // Coherencia física con docs/simulador-vidrio.md
  const g = s.registros;
  expect(g.tPost >= 78 && g.tPost <= 85 && g.tiempoPost >= 3600, `1 ${destino}: postreacción de 1 h a 78–85 °C (${g.tPost?.toFixed(1)} °C, ${(g.tiempoPost / 60).toFixed(0)} min)`);
  const ipc = s.muestras.find((m) => m.que === "ipc");
  expect(ipc && ipc.valor <= 0.5, `1 ${destino}: IPC de ácido salicílico ≤ 0,5 % (${ipc?.valor})`);
  expect(g.tMaxAdicion >= 60 && g.tMaxAdicion <= 65 && g.tMinAdicion >= 59.5, `1 ${destino}: adición entre 60 y 65 °C (${g.tMinAdicion?.toFixed(1)}–${g.tMaxAdicion?.toFixed(1)})`);
  expect(g.litrosAguaTurbidez >= 15 && g.litrosAguaTurbidez <= 45, `1 ${destino}: primera turbidez con 15–45 L de agua (${g.litrosAguaTurbidez?.toFixed(0)})`);
  expect(g.anhidridoAlAgua > 25 && g.tMaxAgua <= 62 && g.siembra && g.siembra.T > g.tMaxAgua - 1, `1 ${destino}: la primera agua destruye el anhídrido que sobra (${g.anhidridoAlAgua?.toFixed(1)} kg) y calienta la masa antes de sembrar (máx. ${g.tMaxAgua?.toFixed(1)} °C)`);
  expect(g.destilado >= 290 && g.destilado <= 310, `1 ${destino}: destilado 290–310 L (${g.destilado.toFixed(0)})`);
  expect(g.pMinDest >= 120 && g.pMinDest <= 250 && g.tMaxDest <= 75, `1 ${destino}: destilación a vacío, 120–250 mbar y masa ≤ 75 °C (${g.pMinDest?.toFixed(0)} mbar, ${g.tMaxDest?.toFixed(1)} °C)`);
  expect(g.perdidaCondensador < 1, `1 ${destino}: el condensador lo recoge todo (${g.perdidaCondensador.toFixed(2)} kg perdidos)`);
  expect(!s.interno.finos, `1 ${destino}: sin nucleación espontánea ni finos (σ máx ${g.sobresaturacionMax.toFixed(3)})`);
  expect(g.rampaMax <= 10, `1 ${destino}: rampa de enfriamiento ≤ 10 °C/h (${g.rampaMax.toFixed(1)})`);
  expect(g.choqueSOP.length === 0 && g.golpes.length === 0 && g.estatica.length === 0, `1 ${destino}: sin choque térmico, golpes de ariete ni estática`);
  expect(g.aireConDisolvente === 0, `1 ${destino}: no entra aire con disolvente`);
  expect(Object.values(s.alarmas).every((a) => a.veces === 0), `1 ${destino}: ninguna alarma en el lote bueno (${Object.entries(s.alarmas).filter(([, a]) => a.veces).map(([k]) => k)})`);
  console.log(`Lote bueno a ${destino}: ${h(s.t)} h de planta (empieza 06:00), ${s.envasado.kg.toFixed(1)} kg en ${s.envasado.bidones.length} bidones, rendimiento ${rend.toFixed(1)} %, balance ${cierre.toFixed(3)} %, LOD ${lod?.toFixed(2)} %; simulado en ${seg.toFixed(1)} s`);
  console.log("  " + Object.entries(dur).map(([p, m]) => `${p} ${m >= 60 ? (m / 60).toFixed(1) + " h" : m.toFixed(0) + " min"}`).join(" · "));
  log(r.resumen.join("\n"));
}

/* ───────────────────────────── 2. Errores clásicos ───────────────────────────── */

const ESPERADO = {
  vaporSinEscalones: { alarma: "TSA-501", grav: "mayor", texto: /margen de choque térmico/ },
  bypassVapor: { alarma: "TSAHH-501", grav: "crítica", texto: /Choque térmico fuera de la gráfica/, disparo: "choque" },
  cargaFria: { alarma: "TSAHH-501", grav: "crítica", texto: /agua de HV-512 al reactor/, disparo: "choque" },
  aguaConVapor: { alarma: "JHA-501", grav: "mayor", texto: /Golpe de ariete/ },
  dosisRapida: { alarma: "TAHH-501", grav: "crítica", texto: /Fuga térmica/, disparo: "reaccion" },
  sinPostreaccion: { grav: "crítica", texto: /IPC fuera de especificación/ },
  aguaEnCaliente: { grav: "mayor", texto: /con la primera agua/ },
  sinPinza: { alarma: "ESD-501", grav: "mayor", texto: /pinza de tierra/ },
  sobrepresionEsfera: { alarma: "PSV-511", grav: "crítica", texto: /HV-511 llegó a/ },
};
for (const e of OP.ERRORES) {
  const { s, resultado } = OP.cometerError(e.id);
  if (e.id === "bocaConVacio") {
    expect(resultado && !resultado.ok && resultado.mensaje === V.ENCLAVAMIENTOS.boca, `2 ${e.id}: el enclavamiento no deja abrir la boca con vacío (${JSON.stringify(resultado)})`);
    expect(!s.boca, `2 ${e.id}: la boca sigue cerrada`);
    continue;
  }
  const x = ESPERADO[e.id];
  expect(!!x, `2 ${e.id}: hay resultado esperado`);
  if (!x) continue;
  if (x.alarma) expect(s.alarmas[x.alarma].veces > 0, `2 ${e.id}: salta ${x.alarma}`);
  if (e.id === "aguaEnCaliente") {
    const R = s.rec["R-501"].m;
    expect(R.salicilico + R.salicilicoS > 20, `2 ${e.id}: el AAS se hidroliza y vuelve a ácido salicílico (${(R.salicilico + R.salicilicoS).toFixed(1)} kg)`);
  }
  const r = V.revisar(s);
  expect(r.hallazgos.some((y) => y.grav === x.grav && x.texto.test(y.texto)), `2 ${e.id}: hallazgo ${x.grav} «${x.texto}» (${r.hallazgos.map((y) => y.grav + ": " + y.texto).slice(0, 4).join(" | ")})`);
  if (x.disparo) expect(s.disparo[x.disparo], `2 ${e.id}: dispara el enclavamiento ${x.disparo}`);
  if (x.disparo === "choque") expect(s.vidrioPendiente, `2 ${e.id}: el vidrio queda pendiente de inspección`);
  if (e.id === "vaporSinEscalones") expect(!s.disparo.choque, `2 ${e.id}: 3 bar g sobre la pared fría sale del margen de la SOP pero no de la gráfica`);
  log(`  ${e.id}: ${r.hallazgos.filter((y) => y.grav !== "menor").map((y) => y.texto).slice(0, 2).join(" | ")}`);
}

/* ───────────────────────────── 3. Enclavamientos y permisivos ───────────────────────────── */
{
  const s = V.nuevoLote();
  const op = OP.crearOperador(s);
  OP.correrHasta(op, "calentar");
  // Sin agitación el vapor no entra por PCV-501
  const x = V.clonar(s);
  V.actuarEn(x, { tipo: "agitador", marcha: false });
  V.avanzarEn(x, 30);
  V.actuarEn(x, { tipo: "valvula", id: "HV-505T", abrir: 100 });
  V.actuarEn(x, { tipo: "reguladora", id: "PCV-501", modo: "AUTO", consigna: 1 });
  V.actuarEn(x, { tipo: "valvula", id: "HV-505S", abrir: 100 });
  V.avanzarEn(x, 120);
  expect(CA.pVaporEntrada(x) === 0 && x.camisa.vaporKgs === 0, "3: sin agitación no entra vapor por PCV-501 (permisivo)");
  // Con vapor en la camisa no se abre la válvula de fondo
  V.actuarEn(x, { tipo: "agitador", marcha: true, rpm: 60 });
  V.avanzarEn(x, 60);
  const r = V.actuarEn(x, { tipo: "valvula", id: "HV-506", abrir: 100 });
  expect(!r.ok && r.mensaje === V.ENCLAVAMIENTOS.fondo, `3: la válvula de fondo no se abre con vapor en la camisa (${r.mensaje})`);
  // El agitador no arranca con menos de 600 L
  const y = V.nuevoLote();
  const ra = V.actuarEn(y, { tipo: "agitador", marcha: true });
  expect(!ra.ok && ra.mensaje === V.ENCLAVAMIENTOS.agitador, "3: el agitador no arranca con el reactor vacío");
  // La boca no se abre con presión
  const z = V.clonar(s);
  V.actuarEn(z, { tipo: "valvula", id: "HV-501N", abrir: 100 });
  V.avanzarEn(z, 120);
  expect(!V.actuarEn(z, { tipo: "boca", abrir: true }).ok, "3: la boca no se abre con presión en la cabeza");
}

/* ───────────────────────────── 4. Averías: aparecen, se detectan y se resuelven ───────────────────────────── */

const SINTOMA = {
  faltaVapor: (s) => s.alarmas["PAL-VAP"].veces > 0,
  vacioBomba: (s) => s.alarmas["PAL-531"].veces > 0,
  fugaN2: (s) => s.alarmas["PAL-N2"].veces > 0,
  sondaCongelada: (s) => s.alarmas["TDA-501"].veces > 0,
  agitadorParado: (s) => s.alarmas["SAL-501"].veces > 0,
  corte: (s) => s.alarmas["CORTE"].veces > 0,
  poroVidrio: (s) => s.etiqueta === "Fuera de servicio" && s.registros.inspeccionVidrio === "poro",
  laboratorio: (s) => { const m = s.muestras.find((x) => x.que === "ipc"); return !!m && m.listo - m.t === 7200; },
  purgador: (s) => s.registros.tiempoPost >= 3600,
  aguaCaliente: (s) => s.registros.hora30 !== null,
  fv511Pegada: (s) => s.registros.finAdicion !== null,
  sg523Empanado: (s) => s.registros.finDestilacion !== null,
  fondoTaponado: (s) => s.registros.finDescarga !== null,
  telaColmatada: (s) => s.registros.aguasMadres > 0,
  vibracionC552: (s) => s.cf.cargas >= 2,
  vacioFN: (s) => s.muestras.filter((m) => m.que === "lod").length >= 2,
};
const GRUPOS = [
  ["vacioBomba", "faltaVapor", "sondaCongelada", "sg523Empanado", "corte", "poroVidrio"],
  ["fugaN2", "purgador", "agitadorParado", "aguaCaliente", "laboratorio"],
  ["fv511Pegada"],
  ["fondoTaponado", "telaColmatada", "vacioFN"],
  ["vibracionC552"],
];
const aC552 = (grupo) => grupo.includes("corte") || grupo.includes("vibracionC552");
expect(GRUPOS.flat().length === V.AVERIAS.length && V.AVERIAS.every((a) => GRUPOS.flat().includes(a.id)), `4: las pruebas cubren las ${V.AVERIAS.length} averías`);
for (const grupo of GRUPOS) {
  const { s, op } = OP.loteBueno({ averias: grupo, destino: aC552(grupo) ? "C-552" : "FN-551" });
  const r = V.revisar(s);
  expect(op.fallos.length === 0, `4 ${grupo}: el lote termina (${op.fallos.slice(0, 2).join(" | ")})`);
  expect(!r.hallazgos.some((x) => x.grav === "crítica"), `4 ${grupo}: sin hallazgos críticos (${r.hallazgos.filter((x) => x.grav === "crítica").map((x) => x.texto)})`);
  for (const id of grupo) {
    const a = s.averias.find((x) => x.id === id);
    const i = V.infoAveria(id);
    expect(a.desde !== null, `4 ${id}: aparece en su momento (${i.cuando})`);
    expect(a.estado === "resuelta", `4 ${id}: queda resuelta (${a.estado})`);
    expect(a.respuesta !== null, `4 ${id}: se hizo lo que pedía (${i.clave})`);
    if (i.avisar) expect(a.aviso !== null && a.aviso - a.desde <= 60, `4 ${id}: se avisa en el momento`);
    expect(SINTOMA[id](s), `4 ${id}: se nota por su síntoma (${i.sintoma})`);
    expect(!r.hallazgos.some((x) => x.texto.startsWith(i.titulo)), `4 ${id}: la revisión no la marca como mal llevada`);
    log(`  ${id}: aparece ${h(a.desde)} h, respuesta ${h(a.respuesta)} h`);
  }
  log(`  grupo ${grupo}: ${h(s.t)} h; ${r.resumen[0]}`);
}

/* ───────────────────────────── 4b. Averías de la segunda mitad: efecto y respuesta mal hecha ───────────────────────────── */
{
  const P = V.PARAMETROS;
  const NU = await jiti.import(`${root}/sim/vidrio/nucleo.ts`);
  const AI = await jiti.import(`${root}/sim/vidrio/aislamiento.ts`);
  const hasta = (s, cond, max) => { for (let k = 0; k < max && !cond(); k++) V.avanzarEn(s, 1); return cond(); };
  const av = (s, id) => s.averias.find((a) => a.id === id);
  // Válvula de fondo taponada: con HV-506 abierta no baja el nivel; sin cerrarla ni avisar no se resuelve y QA lo marca
  {
    const s = V.nuevoLote({ averias: ["fondoTaponado"] });
    const op = OP.crearOperador(s, false);
    OP.correrHasta(op, "descarga");
    op.hacer({ tipo: "agitador", marcha: true, rpm: 40 });
    op.v("HV-551V", 100);
    op.v("HV-551", 100);
    op.v("HV-506", 100);
    expect(hasta(s, () => av(s, "fondoTaponado").estado === "activa", 1800), "4b fondoTaponado: aparece al empezar la descarga");
    const v0 = NU.vol(s, "R-501");
    V.avanzarEn(s, 300);
    expect(Math.abs(NU.vol(s, "R-501") - v0) < 1, `4b fondoTaponado: con HV-506 abierta el nivel no baja (${v0.toFixed(0)} y ${NU.vol(s, "R-501").toFixed(0)} L)`);
    V.actuarEn(s, { tipo: "avisar", a: "mantenimiento", texto: "fondo" });
    V.avanzarEn(s, 45 * 60);
    expect(av(s, "fondoTaponado").estado === "activa" && av(s, "fondoTaponado").respuesta === null, "4b fondoTaponado: con HV-506 abierta mantenimiento no la desatasca y no cuenta como respuesta");
    expect(V.revisar(s).hallazgos.some((h) => h.grav === "mayor" && h.area === "averias" && /^Válvula de fondo taponada: no se hizo/.test(h.texto)), "4b fondoTaponado: QA marca que no se cerró la válvula");
    V.actuarEn(s, { tipo: "valvula", id: "HV-506", abrir: 0 });
    V.avanzarEn(s, 120);
    expect(av(s, "fondoTaponado").estado === "resuelta" && av(s, "fondoTaponado").respuesta !== null, "4b fondoTaponado: cerrando HV-506 queda respondida y resuelta");
  }
  // Tela colmatada: el filtrado casi no corre; forzar la presión por encima de 1,5 bar g no cuenta como respuesta
  {
    const s = V.nuevoLote({ averias: ["telaColmatada"] });
    const op = OP.crearOperador(s, false);
    OP.correrHasta(op, "descarga");
    op.hacer({ tipo: "agitador", marcha: true, rpm: 40 });
    op.v("HV-551V", 100);
    op.v("HV-551F", 100);
    op.v("HV-551", 100);
    op.v("HV-506", 100);
    expect(hasta(s, () => av(s, "telaColmatada").estado === "activa", 1800), "4b telaColmatada: aparece al filtrar en el FN-551");
    hasta(s, () => NU.vol(s, "R-501") < 2, 3600);
    op.v("HV-551V", 0);
    op.v("HV-551N", 100);
    hasta(s, () => NU.pFN(s) - P.pAtm >= 1.0, 1800);
    op.v("HV-551N", 0);
    V.avanzarEn(s, 30);
    const q = s.fn.qFiltrado * 3600;
    expect(q > 0 && q < 0.15 * P.q0FN * 3600, `4b telaColmatada: a 1 bar g filtra muy despacio (${q.toFixed(0)} L/h)`);
    op.v("HV-551N", 100);
    hasta(s, () => NU.pFN(s) - P.pAtm >= 1.8, 1800);
    op.v("HV-551N", 0);
    V.actuarEn(s, { tipo: "avisar", a: "mantenimiento", texto: "tela" });
    V.avanzarEn(s, 60);
    expect(av(s, "telaColmatada").respuesta === null, "4b telaColmatada: subir el FN-551 a 1,8 bar g para forzarla no cuenta como respuesta");
  }
  // La centrífuga vibra: seguir a 800 rpm más de 5 min es no responder
  {
    const { s } = OP.loteBueno({ averias: ["vibracionC552"], destino: "C-552" }, false);
    const a = av(s, "vibracionC552");
    expect(a.desde !== null && a.respuesta === null, "4b vibracionC552: sin bajar la velocidad no hay respuesta");
    expect(V.revisar(s).hallazgos.some((h) => h.area === "averias" && /^La centrífuga vibra/.test(h.texto)), "4b vibracionC552: QA lo marca");
  }
  // Entra aire en el FN-551: el vacío se pierde, no se evapora y el producto se calienta; subir la camisa no vale
  {
    const s = V.nuevoLote({ averias: ["vacioFN"] });
    const op = OP.crearOperador(s, false);
    OP.correrHasta(op, "lavadoSecado");
    let p = 0;
    let lod = 0;
    let T0 = 0;
    const o = op.hasta;
    op.hasta = (c, m, q) => o.call(op, () => {
      const x = av(s, "vacioFN");
      if (x.estado === "activa" && !p) {
        V.avanzarEn(s, 600);
        p = NU.pFN(s) - P.pAtm;
        lod = AI.lodFN(s);
        T0 = s.rec["FN-551"].T;
        V.actuarEn(s, { tipo: "camisaFN", encendida: true, consigna: 70 });
        V.actuarEn(s, { tipo: "avisar", a: "mantenimiento", texto: "vacío" });
        V.avanzarEn(s, 60);
        return true;
      }
      return c();
    }, m, q);
    OP.GUION.lavadoSecado(op);
    expect(p > -0.75 && p < -0.4, `4b vacioFN: el vacío del FN-551 se pierde (${p.toFixed(2)} bar g)`);
    expect(lod > 1, `4b vacioFN: aparece con el producto aún húmedo (LOD ${lod.toFixed(2)} %)`);
    expect(av(s, "vacioFN").respuesta === null, "4b vacioFN: subir la camisa a 70 °C para compensar no cuenta como respuesta");
    expect(V.revisar(s).hallazgos.some((h) => h.area === "averias" && /^Entra aire en el FN-551: no se hizo/.test(h.texto)), "4b vacioFN: QA lo marca");
    expect(T0 > 0, "4b vacioFN: el producto sigue en el FN-551");
  }
}

/* ───────────────────────────── 5. Hoja de producción (ALCOA+) ───────────────────────────── */
{
  const s = V.nuevoLote();
  expect(!V.actuarEn(s, { tipo: "firmar", paso: "inertizacion" }).ok, "5: no se firma un paso antes que el anterior");
  expect(!V.actuarEn(s, { tipo: "firmar", paso: "previas" }).ok, "5: no se firma con casillas vacías");
  V.actuarEn(s, { tipo: "anotar", campo: "previas.d524", valor: "50" }); // inexacto: D-524 está vacío
  V.actuarEn(s, { tipo: "anotar", campo: "acetico.ini", valor: "07:30" }); // algo que aún no ha pasado
  const r = V.revisar(s);
  expect(r.hallazgos.some((x) => /Nivel de D-524.*planta marcaba/.test(x.texto)), "5: un dato que no es el que marcaba la planta da hallazgo");
  expect(r.hallazgos.some((x) => /aún no había pasado/.test(x.texto)), "5: anotar algo que no ha pasado da hallazgo");
  const { s: b } = lotes["FN-551"];
  expect(!V.actuarEn(V.clonar(b), { tipo: "anotar", campo: "acetico.litros", valor: "2000" }).ok, "5: un paso firmado no se reescribe");
}

/* ───────────────────────────── 6. Pantalla: lecturas, flujos y niveles ───────────────────────────── */
{
  const s = V.nuevoLote();
  const op = OP.crearOperador(s);
  destilando(op);
  const L = V.lecturas(s);
  for (const tag of ["TI-501", "TI-501J", "PI-501", "PI-501J", "LI-501", "AI-501", "SI-501", "FI-521", "LI-524", "PI-531", "LI-511", "LI-512", "PI-VAP", "TI-551"]) expect(L[tag] && typeof L[tag].unidad === "string", `6: lectura ${tag}`);
  expect(L["TI-501"].valor > 60 && L["TI-501"].valor < 75, `6: TI-501 destilando a vacío (${L["TI-501"].valor})`);
  expect(L["PI-501"].valor > -0.9 && L["PI-501"].valor < -0.71 && L["PI-501"].unidad === "bar g", `6: PI-501 a vacío en el manovacuómetro (${L["PI-501"].valor} ${L["PI-501"].unidad})`);
  const F = V.flujos(s);
  expect(["gotas", "chorro"].includes(F["SG523-D524"].aspecto), `6: SG-523 muestra el destilado (${F["SG523-D524"].aspecto}, ${F["SG523-D524"].caudal} L/h)`);
  expect(F["SG522-R501"].aspecto === "nada", "6: SG-522 sin reflujo destilando al receptor");
  const Nv = V.niveles(s);
  expect(Nv["R-501"].aspecto === "transparente" && Nv["R-501"].litros > 700, `6: reactor transparente destilando (${Nv["R-501"].aspecto})`);
  const ids = new Set(V.VALVULAS.map((v) => v.id));
  expect(Object.keys(s.valvulas).every((id) => ids.has(id)) && Object.keys(s.reguladoras).every((id) => ids.has(id)), "6: VALVULAS describe todas las válvulas del estado");
  expect(V.EQUIPOS.length >= 13, "6: EQUIPOS");
  for (const l of Object.keys(s.caudales)) expect(V.LINEAS.includes(l), `6: la línea ${l} está en LINEAS`);
  // Textos: sin flechas «→» y sin etiquetas en mayúsculas (docs/diseno.md)
  const textos = [...V.PASOS.flatMap((p) => [p.titulo, p.porQue, ...p.queHacer]), ...V.ALARMAS.flatMap((a) => [a.texto, a.queHacer]), ...V.AVERIAS.flatMap((a) => [a.titulo, a.sintoma, a.clave]), ...V.VALVULAS.map((v) => v.paraQue), ...V.EQUIPOS.map((e) => e.paraQue)];
  expect(textos.every((t) => !t.includes("→")), "6: sin flechas en los textos");
  expect(textos.every((t) => !/\b[A-ZÁÉÍÓÚÑ]{5,}\b/.test(t.replace(/\b(?:SOP|IPC|LOD|HPLC|ALCOA|ATEX)\b/g, ""))), "6: sin palabras en mayúsculas en los textos");
}

/* ───────────────────────────── 7. Determinismo y pureza ───────────────────────────── */
{
  const a = OP.loteBueno({ destino: "FN-551" }).s;
  expect(JSON.stringify(a) === JSON.stringify(lotes["FN-551"].s), "7: el mismo lote da exactamente lo mismo (determinista)");
  const s = V.nuevoLote();
  const op = OP.crearOperador(s);
  OP.correrHasta(op, "adicion");
  const antes = JSON.stringify(s);
  const x = V.avanzar(s, 600);
  expect(JSON.stringify(s) === antes, "7: avanzar no toca el estado que recibe");
  const { s: y, resultado } = V.actuar(s, { tipo: "agitador", marcha: true, rpm: 70 });
  expect(resultado.ok && JSON.stringify(s) === antes && y.agitador.consigna === 70, "7: actuar no toca el estado que recibe");
  let z = s;
  for (let i = 0; i < 6; i++) z = V.avanzar(z, 100);
  expect(JSON.stringify(z) === JSON.stringify(x), "7: avanzar 600 s de una vez o en 6 tramos da lo mismo (subpasos de 1 s)");
  expect(JSON.parse(JSON.stringify(s)).t === s.t && JSON.stringify(V.clonar(s)) === antes, "7: el estado es JSON puro");
}

/* ───────────────────────────── 7b. Agitador parado a mano en la adición ───────────────────────────── */
for (const pr of ["aas", "paracetamol"]) {
  const op = OP.crearOperador(V.nuevoLote({ producto: pr }));
  OP.correrHasta(op, "adicion");
  // Empieza la adición como el operador automático (camisa con agua, FV-511 en automático, HV-511F abierta)
  op.hacer({ tipo: "reguladora", id: "FV-511", modo: "AUTO", consigna: 600 });
  op.v("HV-511F", 100);
  op.hasta(() => op.s.registros.iniAdicion !== null && op.s.t - op.s.registros.iniAdicion > 600, 3 * 3600, "adición en marcha");
  let x = V.actuar(op.s, { tipo: "agitador", marcha: false }).s;
  const an0 = x.rec["R-501"].m.anhidrido;
  x = V.avanzar(x, 1800);
  const acumulado = x.rec["R-501"].m.anhidrido - an0;
  expect(x.alarmas["SAL-501"].veces > 0, `7b ${pr}: parar el agitador en la adición da SAL-501`);
  expect(x.reguladoras["FV-511"].pos === 0 && acumulado < 5, `7b ${pr}: el enclavamiento cierra FV-511 (pos ${x.reguladoras["FV-511"].pos} %, ${acumulado.toFixed(1)} kg de anhídrido más en 30 min)`);
  expect(x.registros.disparos.some((d) => d.id === "SAL-501"), `7b ${pr}: el enclavamiento queda registrado`);
  expect(V.revisar(x).hallazgos.some((h) => /paró el agitador/.test(h.texto)), `7b ${pr}: calidad lo recoge como hallazgo`);
}

/* ───────────────────────────── 8. Guardado ───────────────────────────── */
{
  const almacen = new Map();
  globalThis.localStorage = { getItem: (k) => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: (k) => almacen.delete(k) };
  expect(V.CLAVE_VIDRIO === "quimica-app:planta-vidrio:v2", "8: clave con el prefijo quimica-app: (v2: lote de AAS)");
  const s = lotes["C-552"].s;
  expect(V.guardarPartida(s), "8: se guarda");
  const p = V.leerPartida();
  expect(p && p.version === 1 && JSON.stringify(p.s) === JSON.stringify(s), "8: se lee igual que se guardó");
  almacen.set(V.CLAVE_VIDRIO, "{rota");
  expect(V.leerPartida() === null, "8: una partida corrupta no rompe nada");
  almacen.set(V.CLAVE_VIDRIO, JSON.stringify({ version: 2, s }));
  expect(V.leerPartida() === null, "8: una versión que no es la suya no se usa");
  V.borrarPartida();
  expect(V.leerPartida() === null, "8: se borra");
  globalThis.localStorage = { getItem: () => { throw new Error("bloqueado"); }, setItem: () => { throw new Error("lleno"); }, removeItem: () => { throw new Error("bloqueado"); } };
  expect(V.leerPartida() === null && V.guardarPartida(s) === false, "8: sin almacenamiento no falla");
  V.borrarPartida();
  delete globalThis.localStorage;
}

/* ───────────────────────────── 10. Lote de paracetamol (16 pasos) ───────────────────────────── */
{
  expect(V.PASOS_PCM.length === 16 && V.PASOS_PCM.every((p, i) => p.n === i + 1), "10: el lote de paracetamol tiene 16 pasos numerados");
  expect(!V.PASOS_PCM.some((p) => p.id === "destilacion" || p.id === "antidisolvente"), "10: sin destilación ni antidisolvente");
  expect(Math.abs(V.teorico({ producto: "paracetamol" }) - 277.0) < 0.1, `10: rendimiento teórico 277,0 kg (${V.teorico({ producto: "paracetamol" }).toFixed(2)})`);
  for (const destino of ["FN-551", "C-552"]) {
    const t0 = Date.now();
    const { s, op } = OP.loteBueno({ destino, producto: "paracetamol" });
    lotes[`paracetamol ${destino}`] = { s, op };
    const r = V.revisar(s);
    const g = s.registros;
    const rend = (s.envasado.kg / V.teorico(s)) * 100;
    expect(s.lote.startsWith("PCM-") && s.producto === "paracetamol", `10 ${destino}: lote PCM (${s.lote})`);
    expect(op.fallos.length === 0, `10 ${destino}: el operador automático no tiene fallos (${op.fallos.slice(0, 3).join(" | ")})`);
    expect(V.pasoActual(s) === null && Object.keys(s.hoja.firmas).length === 16, `10 ${destino}: los 16 pasos firmados`);
    expect(graves(r).length === 0, `10 ${destino}: sin hallazgos críticos ni mayores (${graves(r).map((x) => x.texto).join(" | ")})`);
    expect(Math.abs(V.cierreBalance(s)) <= 0.5, `10 ${destino}: balance dentro de ±0,5 % (${V.cierreBalance(s).toFixed(3)} %)`);
    expect(rend >= 85 && rend <= 96, `10 ${destino}: rendimiento entre 85 y 96 % (${rend.toFixed(1)} %)`);
    const imp = V.salicilicoProducto(s);
    expect(imp !== null && imp <= 0.005, `10 ${destino}: 4-aminofenol libre ≤ 50 ppm (${imp === null ? null : (imp * 1e4).toFixed(1)} ppm)`);
    expect(g.tMaxAdicion >= 55 && g.tMaxAdicion <= 60, `10 ${destino}: adición a 55–60 °C como máximo (${g.tMaxAdicion?.toFixed(1)})`);
    expect(g.tiempoPost >= 3600 && g.tPost <= 60, `10 ${destino}: mantenimiento de 1 h a 55–60 °C (${g.tPost?.toFixed(1)} °C)`);
    expect(s.interno.nucleoPcm === 1 && !s.interno.finos, `10 ${destino}: el paracetamol cristaliza solo en la adición, sin finos`);
    expect(g.destilado === 0 && g.siembra === null && vol0(s, "D-524"), `10 ${destino}: no destila ni se siembra`);
    expect(Object.values(s.alarmas).every((a) => a.veces === 0), `10 ${destino}: ninguna alarma (${Object.entries(s.alarmas).filter(([, a]) => a.veces).map(([k]) => k)})`);
    expect(g.estatica.length === 0 && g.choqueSOP.length === 0 && g.golpes.length === 0, `10 ${destino}: sin estática, choque térmico ni golpes`);
    console.log(`Lote de paracetamol a ${destino}: ${h(s.t)} h, ${s.envasado.kg.toFixed(1)} kg, rendimiento ${rend.toFixed(1)} %, 4-aminofenol ${(imp * 1e4).toFixed(1)} ppm, LOD ${g.lodFinal?.toFixed(2)} %; simulado en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  // Errores que tienen sentido en el lote de paracetamol
  const ESPERADO_PCM = {
    vaporSinEscalones: { alarma: "TSA-501", grav: "mayor", texto: /margen de choque térmico/ },
    bypassVapor: { alarma: "TSAHH-501", grav: "crítica", texto: /Choque térmico fuera de la gráfica/ },
    aguaConVapor: { alarma: "JHA-501", grav: "mayor", texto: /Golpe de ariete/ },
    dosisRapida: { grav: "mayor", texto: /Adición en|llegó a .* en la adición/ },
    sobrepresionEsfera: { alarma: "PSV-511", grav: "crítica", texto: /HV-511 llegó a/ },
  };
  for (const e of OP.ERRORES) {
    if (e.productos && !e.productos.includes("paracetamol")) continue;
    const { s, resultado } = OP.cometerError(e.id, { producto: "paracetamol" });
    if (e.id === "bocaConVacio") {
      expect(resultado && !resultado.ok, `10 ${e.id}: el enclavamiento no deja abrir la boca con vacío`);
      continue;
    }
    const x = ESPERADO_PCM[e.id];
    expect(!!x, `10 ${e.id}: hay resultado esperado en el lote de paracetamol`);
    if (!x) continue;
    if (x.alarma) expect(s.alarmas[x.alarma].veces > 0, `10 ${e.id}: salta ${x.alarma}`);
    const r = V.revisar(s);
    expect(r.hallazgos.some((y) => y.grav === x.grav && x.texto.test(y.texto)), `10 ${e.id}: hallazgo ${x.grav} «${x.texto}» (${r.hallazgos.map((y) => y.grav + ": " + y.texto).slice(0, 4).join(" | ")})`);
  }
  // Averías del lote (sin la de SG-523, que solo sale destilando)
  const ids = V.averiasDe("paracetamol").map((a) => a.id);
  expect(ids.length === V.AVERIAS.length - 1 && !ids.includes("sg523Empanado"), `10: el lote de paracetamol tiene ${V.AVERIAS.length - 1} averías posibles`);
  expect(!V.averiasDe("aas", "FN-551").some((a) => a.id === "vibracionC552") && !V.averiasDe("aas", "C-552").some((a) => a.id === "telaColmatada"), "10: la vibración solo sale con la centrífuga y la tela solo con el FN-551");
  expect(V.cuandoAveria("poroVidrio", "paracetamol").includes("paso 16") && V.cuandoAveria("corte", "paracetamol").includes("paso 11"), "10: las averías dicen el paso del lote de paracetamol");
  for (const grupo of [["vacioBomba", "faltaVapor", "sondaCongelada", "corte", "poroVidrio"], ["fugaN2", "purgador", "agitadorParado", "aguaCaliente", "laboratorio"], ["fv511Pegada"], ["fondoTaponado", "telaColmatada", "vacioFN"], ["vibracionC552", "fondoTaponado"]]) {
    const { s, op } = OP.loteBueno({ averias: grupo, destino: aC552(grupo) ? "C-552" : "FN-551", producto: "paracetamol" });
    const r = V.revisar(s);
    expect(op.fallos.length === 0, `10 ${grupo}: el lote termina (${op.fallos.slice(0, 2).join(" | ")})`);
    expect(!r.hallazgos.some((x) => x.grav === "crítica"), `10 ${grupo}: sin hallazgos críticos (${r.hallazgos.filter((x) => x.grav === "crítica").map((x) => x.texto)})`);
    for (const id of grupo) {
      const a = s.averias.find((y) => y.id === id);
      expect(a && a.desde !== null && a.estado === "resuelta" && a.respuesta !== null, `10 ${id}: aparece, se responde y se resuelve (${a?.estado})`);
    }
  }
  // Una partida guardada antes del paracetamol (sin producto ni componentes nuevos) se lee como AAS
  const viejo = JSON.parse(V.serializar(lotes["FN-551"].s));
  delete viejo.s.producto;
  for (const r of Object.values(viejo.s.rec)) for (const c of ["aminofenolS", "aminofenol", "pcm", "pcmS"]) delete r.m[c];
  const p = V.deserializar(JSON.stringify(viejo));
  expect(p && p.s.producto === "aas" && p.s.rec["R-501"].m.pcmS === 0 && Number.isFinite(V.lecturas(p.s)["LI-501"].valor), "10: una partida anterior se lee como lote de AAS");
}

/* ───────────────────────────── 11. Cada pieza por separado (los dos lotes) ───────────────────────────── */
// Cada mando que da la pantalla (todas las válvulas, las tres reguladoras, la bomba, el agitador, la centrífuga, el
// filtro-secador, el palé, el PPV y el resto de acciones) se prueba solo: que la acepta en un estado con sentido y
// cambia lo que debe, o que la rechaza con el mensaje del enclavamiento que toca.
{
  const L = (s, tag) => V.lecturas(s)[tag].valor;
  const A = (s, a) => V.actuarEn(s, a);
  const P = V.PARAMETROS;
  let piezas = 0;
  const pieza = (cond, msg) => { piezas++; expect(cond, msg); };
  const rechazo = (r, texto, msg) => pieza(!r.ok && (texto instanceof RegExp ? texto.test(r.mensaje ?? "") : r.mensaje === texto), `${msg} (${JSON.stringify(r)})`);
  for (const pr of ["aas", "paracetamol"]) {
    const n = (m) => `11 ${pr}: ${m}`;
    const f = V.nuevoLote({ producto: pr });
    const prod = V.producto(f);
    const tipos = new Set();
    const A2 = (s, a) => { tipos.add(a.tipo); return A(s, a); };

    // Válvulas manuales: abren, se quedan a medias y cierran a 20 %/s
    const ids = Object.keys(f.valvulas);
    const manuales = V.VALVULAS.filter((v) => v.tipo === "manual").map((v) => v.id);
    pieza(ids.length === 40 && manuales.length === ids.length && manuales.every((id) => ids.includes(id)), n(`las 40 válvulas manuales del estado son las de VALVULAS (${ids.length})`));
    for (const id of ids) {
      const x = V.clonar(f);
      const r = A2(x, { tipo: "valvula", id, abrir: 100 });
      V.avanzarEn(x, 6);
      const abierta = x.valvulas[id].pos;
      A2(x, { tipo: "valvula", id, abrir: 50 });
      V.avanzarEn(x, 3);
      const media = x.valvulas[id].pos;
      A2(x, { tipo: "valvula", id, abrir: 0 });
      V.avanzarEn(x, 3);
      pieza(r.ok && abierta === 100 && media === 50 && x.valvulas[id].pos === 0, n(`${id} abre (${abierta} %), se queda al 50 % (${media} %) y cierra (${x.valvulas[id].pos} %)`));
    }
    pieza(!A2(V.clonar(f), { tipo: "valvula", id: "HV-999", abrir: 100 }).ok, n("una válvula que no existe se rechaza"));

    // Lo que hace cada línea de servicio
    const con = (acciones, seg) => { const x = V.clonar(f); for (const a of acciones) A2(x, a); V.avanzarEn(x, seg); return x; };
    const va = (id, abrir = 100) => ({ tipo: "valvula", id, abrir });
    const bomba = { tipo: "bombaVacio", marcha: true };
    let x = con([bomba, va("HV-531")], 300);
    pieza(x.bombaVacio && L(x, "PI-501") < -0.7 && L(x, "PI-531") < -0.7, n(`P-531 con HV-531 hace vacío en el reactor (PI-501 ${L(x, "PI-501")}, PI-531 ${L(x, "PI-531")} bar g)`));
    rechazo(A2(x, { tipo: "boca", abrir: true }), V.ENCLAVAMIENTOS.boca, n("con vacío la boca no se abre"));
    A2(x, { tipo: "bombaVacio", marcha: false });
    pieza(!x.bombaVacio, n("P-531 se para"));
    for (const [v, tag] of [["HV-511P", "PI-511"], ["HV-512P", "PI-512"], ["HV-551P", "PI-551"]]) {
      x = con([bomba, va(v)], 300);
      pieza(L(x, tag) < -0.9, n(`P-531 con ${v} hace vacío (${tag} ${L(x, tag)} bar g)`));
    }
    x = con([va("HV-501N")], 120);
    pieza(L(x, "PI-501") > 0.02, n(`HV-501N mete N₂ en la cabeza (PI-501 ${L(x, "PI-501")} bar g)`));
    rechazo(A2(x, { tipo: "boca", abrir: true }), V.ENCLAVAMIENTOS.boca, n("con presión la boca no se abre"));
    A2(x, va("HV-501N", 0));
    A2(x, va("HV-532"));
    V.avanzarEn(x, 120);
    pieza(Math.abs(L(x, "PI-501")) < 0.02 && A2(x, { tipo: "boca", abrir: true }).ok, n(`HV-532 ventea hasta la atmósfera y la boca se abre (PI-501 ${L(x, "PI-501")})`));
    x = con([va("HV-551N")], 60);
    pieza(L(x, "PI-551") > 0.3, n(`HV-551N presuriza el FN-551 (PI-551 ${L(x, "PI-551")} bar g)`));
    x = con([va("HV-521")], 10);
    pieza(L(x, "FI-521") > 5, n(`HV-521 manda agua de torre al condensador (FI-521 ${L(x, "FI-521")} m³/h)`));
    x = con([va("HV-505W"), va("HV-505R"), va("HV-505E"), { tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 100 }], 600);
    pieza(x.reguladoras["TV-501"].pos === 100 && L(x, "LI-505J") > 500, n(`TV-501 en manual al 100 % llena la camisa de agua de torre (${L(x, "LI-505J")} L)`));

    // Reguladoras: modo, salida en manual (10 %/s), consigna con su tope y rampa de TV-501
    for (const id of ["PCV-501", "TV-501", "FV-511"]) {
      x = V.clonar(f);
      const r = A2(x, { tipo: "reguladora", id, modo: "MAN", salida: 40 });
      V.avanzarEn(x, 5);
      // FV-511 está enclavada con la agitación: con el reactor vacío y el agitador parado no abre
      const esperado = id === "FV-511" ? 0 : 40;
      pieza(r.ok && x.reguladoras[id].modo === "MAN" && x.reguladoras[id].pos === esperado, n(id === "FV-511" ? `FV-511 en manual al 40 % no abre sin agitación (${x.reguladoras[id].pos} %)` : `${id} en manual va al 40 % (${x.reguladoras[id].pos} %)`));
      A2(x, { tipo: "reguladora", id, modo: "AUTO" });
      const tope = id === "PCV-501" ? P.pcvMax : id === "TV-501" ? 120 : 2000;
      A2(x, { tipo: "reguladora", id, consigna: 99999 });
      pieza(x.reguladoras[id].modo === "AUTO" && x.reguladoras[id].consigna === tope, n(`${id} en automático, consigna con tope ${tope} (${x.reguladoras[id].consigna})`));
      A2(x, { tipo: "reguladora", id, modo: "MAN" });
      pieza(x.reguladoras[id].salida === x.reguladoras[id].pos, n(`${id}: al pasar a manual se queda donde estaba`));
    }
    pieza(!A2(V.clonar(f), { tipo: "reguladora", id: "XV-1", modo: "MAN" }).ok, n("una reguladora que no existe se rechaza"));
    x = V.clonar(f);
    A2(x, { tipo: "reguladora", id: "TV-501", modo: "AUTO", consigna: 50 });
    A2(x, { tipo: "reguladora", id: "TV-501", rampa: 10 });
    const ca0 = x.reguladoras["TV-501"].consignaActiva;
    V.avanzarEn(x, 360);
    pieza(Math.abs(ca0 - L(x, "TI-501")) < 1.5 && Math.abs(x.reguladoras["TV-501"].consignaActiva - (ca0 + 1)) < 0.01, n(`la rampa de TV-501 sale de la masa y sube 10 °C/h (${ca0.toFixed(1)} a ${x.reguladoras["TV-501"].consignaActiva.toFixed(2)} °C)`));

    // Agitador: no arranca con el reactor vacío (y no cambia la consigna)
    x = V.clonar(f);
    rechazo(A2(x, { tipo: "agitador", marcha: true, rpm: 60 }), V.ENCLAVAMIENTOS.agitador, n("el agitador no arranca con el reactor vacío"));
    pieza(!x.agitador.marcha && x.agitador.consigna === f.agitador.consigna, n("el rechazo no cambia la consigna del agitador"));

    // Boca, palé y semilla
    x = V.clonar(f);
    rechazo(A2(x, { tipo: "cargarSaco" }), "Abre primero la boca de carga.", n("sin boca no se carga un saco"));
    rechazo(A2(x, { tipo: "sembrar", kg: 1.5 }), /se echa por la boca de carga/, n("sin boca no se siembra"));
    pieza(A2(x, { tipo: "boca", abrir: true }).ok && L(x, "XI-BOCA") === "abierta", n("la boca se abre a presión atmosférica"));
    const w0 = L(x, "WI-501");
    pieza(A2(x, { tipo: "cargarSaco" }).ok, n("se empieza a cargar un saco"));
    rechazo(A2(x, { tipo: "cargarSaco" }), /Espera a terminar el saco/, n("no se carga otro saco a la vez"));
    V.avanzarEn(x, P.cargaSaco + 1);
    pieza(x.registros.sacos === 1 && Math.abs(L(x, "WI-501") - w0 - prod.mp.saco) < 1.01, n(`el saco cae al reactor en ${P.cargaSaco} s (${L(x, "WI-501")} kg)`));
    for (let k = 1; k < prod.mp.sacos; k++) { A2(x, { tipo: "cargarSaco" }); V.avanzarEn(x, P.cargaSaco + 1); }
    pieza(x.registros.sacos === prod.mp.sacos && Math.abs(x.registros.entradaSalicilico - prod.mp.saco * prod.mp.sacos) < 1e-9, n(`el palé entero: ${prod.mp.sacos} sacos de ${prod.mp.saco} kg`));
    rechazo(A2(x, { tipo: "cargarSaco" }), /Ya no quedan sacos/, n("con el palé vacío no hay más sacos"));
    if (pr === "aas") {
      const s0 = x.rec["R-501"].m.aasS;
      pieza(A2(x, { tipo: "sembrar", kg: 1.5 }).ok && Math.abs(x.rec["R-501"].m.aasS - s0 - 1.5) < 1e-9 && x.registros.entradaSemilla === 1.5, n("la semilla entra por la boca"));
    }
    pieza(A2(x, { tipo: "boca", abrir: false }).ok && L(x, "XI-BOCA") === "cerrada", n("la boca se cierra"));

    // Pinzas, PPV y contador FQ-503
    x = V.clonar(f);
    for (const id of ["ibc", "anhidrido"]) {
      A2(x, { tipo: "pinza", id, conectada: true });
      const on = x.pinzas[id];
      A2(x, { tipo: "pinza", id, conectada: false });
      pieza(on && !x.pinzas[id], n(`pinza de tierra ${id}: se conecta y se quita`));
    }
    if (prod.liquido.recipiente !== null) {
      A2(x, va("HV-503"));
      V.avanzarEn(x, 1);
      rechazo(A2(x, { tipo: "cambiarIBC" }), /Cierra HV-503/, n("con HV-503 abierta no se cambia el PPV"));
      A2(x, va("HV-503", 0));
      V.avanzarEn(x, 6);
      x.ibcLitros = 3;
      pieza(A2(x, { tipo: "cambiarIBC" }).ok, n("se cambia el PPV"));
      rechazo(A2(x, va("HV-503")), /Estás cambiando el PPV/, n("mientras se cambia el PPV no se abre HV-503"));
      rechazo(A2(x, { tipo: "cambiarIBC" }), /Ya estás cambiando/, n("no se cambian dos PPV a la vez"));
      V.avanzarEn(x, P.cambioIBC + 1);
      pieza(x.ibcLitros === P.ibc && x.ibcUsados === f.ibcUsados + 1 && L(x, "LI-PPV") === P.ibc, n(`el PPV nuevo está lleno en ${P.cambioIBC} s (${x.ibcLitros} L)`));
    } else {
      rechazo(A2(x, { tipo: "cambiarIBC" }), /no hay PPV que cambiar/, n("sin PPV (agua de la red) no se cambia nada"));
      pieza(x.ibcLitros === f.ibcLitros && !x.tareas.length, n("el agua de la red sigue sin límite"));
    }
    x.fq503 = 12;
    pieza(A2(x, { tipo: "ponerACeroFQ503" }).ok && L(x, "FQ-503") === 0, n("FQ-503 se pone a cero"));

    // Muestras con el equipo vacío
    rechazo(A2(V.clonar(f), { tipo: "muestra", que: "ipc" }), "No hay masa en el reactor.", n("sin masa no hay IPC"));
    rechazo(A2(V.clonar(f), { tipo: "muestra", que: "lod" }), "No hay torta en el FN-551.", n("sin torta no hay LOD"));

    // Sonda, etiqueta, inspección, avisos, rearme y reconocer
    x = V.clonar(f);
    A2(x, { tipo: "sonda", usar: "B" });
    pieza(x.sonda === "B" && L(x, "TI-501") === L(x, "TI-501B"), n("TI-501 pasa a la sonda B"));
    A2(x, { tipo: "sonda", usar: "A" });
    pieza(x.sonda === "A", n("y vuelve a la A"));
    for (const e of ["En uso", "Sucio", "Fuera de servicio", "Limpio"]) { A2(x, { tipo: "etiqueta", valor: e }); pieza(x.etiqueta === e, n(`etiqueta «${e}»`)); }
    pieza(A2(x, { tipo: "inspeccionarVidrio" }).ok && x.interno.inspeccionInicial === x.t && /vidrio/.test(x.eventos.at(-1).texto), n("se inspecciona el vidrio"));
    pieza(A2(x, { tipo: "avisar", a: "mantenimiento" }).ok && /mantenimiento/.test(x.eventos.at(-1).texto), n("se avisa a mantenimiento"));
    pieza(A2(x, { tipo: "avisar", a: "jefe" }).ok && /jefe de turno/.test(x.eventos.at(-1).texto), n("se avisa al jefe de turno"));
    pieza(A2(x, { tipo: "rearmar" }).ok && !x.disparo.choque && !x.disparo.reaccion, n("rearmar sin disparo no cambia nada"));
    x.alarmas["PAL-N2"].activa = true;
    pieza(A2(x, { tipo: "reconocer" }).ok && x.alarmas["PAL-N2"].reconocida, n("se reconocen las alarmas"));

    // Centrífuga y rasqueta
    x = V.clonar(f);
    pieza(A2(x, { tipo: "centrifuga", rpm: 800 }).ok, n("la centrífuga arranca"));
    V.avanzarEn(x, 81);
    pieza(L(x, "SI-552") === 800, n(`C-552 llega a 800 rpm en 80 s (${L(x, "SI-552")})`));
    rechazo(A2(x, { tipo: "rasquetear" }), /solo entra con la cesta a 100 rpm/, n("la rasqueta no entra a 800 rpm"));
    A2(x, { tipo: "centrifuga", rpm: 100 });
    V.avanzarEn(x, 71);
    pieza(L(x, "SI-552") === 100, n(`C-552 baja a 100 rpm (${L(x, "SI-552")})`));
    rechazo(A2(x, { tipo: "rasquetear" }), "No hay torta en la cesta.", n("sin torta no se rasquetea"));
    A2(x, { tipo: "centrifuga", rpm: 0 });
    V.avanzarEn(x, 11);
    pieza(L(x, "SI-552") === 0, n("C-552 se para"));

    // Filtro-secador: palas, camisa y envasado
    x = V.clonar(f);
    rechazo(A2(x, { tipo: "envasarBidon" }), /HV-551D/, n("sin HV-551D abierta no se envasa"));
    A2(x, va("HV-551D"));
    V.avanzarEn(x, 6);
    rechazo(A2(x, { tipo: "envasarBidon" }), /palas tienen que girar/, n("sin palas no se envasa"));
    A2(x, { tipo: "palasFN", giro: true, abajo: true });
    pieza(x.fn.palas && x.fn.palasAbajo, n("las palas giran abajo"));
    rechazo(A2(x, { tipo: "envasarBidon" }), /No queda producto/, n("sin producto no se envasa"));
    A2(x, { tipo: "palasFN", giro: true, abajo: false });
    pieza(x.fn.palas && !x.fn.palasAbajo, n("las palas giran arriba"));
    A2(x, { tipo: "palasFN", giro: false, abajo: false });
    pieza(!x.fn.palas, n("las palas se paran"));
    const tj0 = L(x, "TI-551J");
    A2(x, { tipo: "camisaFN", encendida: true, consigna: 60 });
    V.avanzarEn(x, 1800);
    pieza(x.fn.camisaOn && x.fn.consignaCamisa === 60 && L(x, "TI-551J") > tj0 + 15, n(`la camisa del FN-551 calienta hacia 60 °C (${tj0} a ${L(x, "TI-551J")} °C)`));
    A2(x, { tipo: "camisaFN", encendida: false });
    pieza(!x.fn.camisaOn, n("la camisa del FN-551 se apaga"));

    // Con el reactor cargado (paso «calentar»): agitador, vapor y enclavamiento de la válvula de fondo
    const op = OP.crearOperador(V.nuevoLote({ producto: pr }));
    OP.correrHasta(op, "calentar");
    const c = op.s;
    x = V.clonar(c);
    pieza(A2(x, { tipo: "agitador", marcha: true, rpm: 60 }).ok, n("con el reactor cargado el agitador arranca"));
    V.avanzarEn(x, 3);
    pieza(L(x, "SI-501") === 60 && L(x, "JI-501") > 0, n(`M-501 llega a 60 rpm (${L(x, "SI-501")} rpm, ${L(x, "JI-501")} kW)`));
    A2(x, { tipo: "agitador", marcha: false });
    V.avanzarEn(x, 3);
    pieza(L(x, "SI-501") === 0, n("M-501 se para"));
    // Enclavamiento de la dosificación: FV-511 solo abre con el agitador girando
    x = V.clonar(c);
    A2(x, { tipo: "agitador", marcha: true, rpm: 60 });
    A2(x, { tipo: "reguladora", id: "FV-511", modo: "MAN", salida: 40 });
    V.avanzarEn(x, 8);
    pieza(x.reguladoras["FV-511"].pos === 40, n(`con el agitador girando FV-511 en manual va al 40 % (${x.reguladoras["FV-511"].pos} %)`));
    A2(x, { tipo: "agitador", marcha: false });
    V.avanzarEn(x, 8);
    pieza(x.reguladoras["FV-511"].pos === 0, n(`al parar el agitador FV-511 se cierra sola (${x.reguladoras["FV-511"].pos} %)`));
    x = V.clonar(c);
    A2(x, va("HV-505T"));
    A2(x, { tipo: "reguladora", id: "PCV-501", modo: "AUTO", consigna: 1 });
    A2(x, va("HV-505S"));
    V.avanzarEn(x, 300);
    pieza(Math.abs(L(x, "PI-501J") - 1) < 0.3 && L(x, "TI-501J") > 90, n(`PCV-501 a 1 bar g calienta la camisa con vapor (PI-501J ${L(x, "PI-501J")} bar g, TI-501J ${L(x, "TI-501J")} °C)`));
    rechazo(A2(x, va("HV-506")), V.ENCLAVAMIENTOS.fondo, n("con vapor en la camisa la válvula de fondo no se abre"));
    x = V.clonar(c);
    pieza(A2(x, { tipo: "muestra", que: "ipc" }).ok && x.muestras.length === 1 && x.registros.salidaMuestras > 0, n("con masa se toma la muestra de IPC"));

    // Anotar, firmar y verificar, y lo que solo se ve en el lote entero
    const fin = lotes[pr === "aas" ? "C-552" : "paracetamol C-552"].s;
    const finFN = lotes[pr === "aas" ? "FN-551" : "paracetamol FN-551"].s;
    pieza(fin.cf.cargas > 0 && fin.registros.destinoUsado === "C-552", n(`la rasqueta pasa la torta de C-552 al FN-551 en el lote entero (${fin.cf.cargas} cargas)`));
    for (const s of [fin, finFN]) pieza(s.envasado.bidones.length > 0 && s.muestras.some((m) => m.que === "lod") && Object.keys(s.hoja.firmas).length === V.pasosDe(s).length, n(`lote entero a ${s.registros.destinoUsado}: envasado, LOD y hoja firmada`));
    pieza(Object.keys(finFN.hoja.verificaciones).length > 0, n("el segundo operador verifica los pasos que lo piden"));
    for (const t of ["anotar", "firmar", "verificar"]) tipos.add(t);
    // Cobertura: todas las acciones del motor tienen su prueba
    const TODAS = ["valvula", "reguladora", "agitador", "bombaVacio", "pinza", "boca", "cargarSaco", "cambiarIBC", "ponerACeroFQ503", "sembrar", "muestra", "sonda", "centrifuga", "rasquetear", "palasFN", "camisaFN", "envasarBidon", "inspeccionarVidrio", "etiqueta", "avisar", "rearmar", "reconocer", "anotar", "firmar", "verificar"];
    pieza(TODAS.every((t) => tipos.has(t)), n(`todas las acciones probadas (faltan ${TODAS.filter((t) => !tipos.has(t))})`));
  }
  // Con el reloj de la pantalla parado (fallo «no abre las válvulas»: se quedaban «abriendo…»), la pantalla deja correr
  // el tiempo justo lo que tarda lo que se ha mandado (src/components/sim/planta/useLote.ts).
  const UL = await jiti.import(root + "/components/sim/planta/useLote.ts");
  for (const pr of ["aas", "paracetamol"]) {
    const n = (m) => `11 ${pr} reloj parado: ${m}`;
    const x = V.nuevoLote({ producto: pr });
    const t0 = x.t;
    A(x, { tipo: "valvula", id: "HV-531", abrir: 100 });
    UL.completarMovimiento(x);
    pieza(x.valvulas["HV-531"].pos === 100 && !UL.hayMovimiento(x) && x.t - t0 === 5, n(`HV-531 se abre del todo en 5 s de planta (${x.valvulas["HV-531"].pos} %, ${x.t - t0} s)`));
    A(x, { tipo: "valvula", id: "HV-531", abrir: 0 });
    A(x, { tipo: "valvula", id: "HV-501N", abrir: 50 });
    UL.completarMovimiento(x);
    pieza(x.valvulas["HV-531"].pos === 0 && x.valvulas["HV-501N"].pos === 50, n("dos válvulas a la vez llegan a su sitio"));
    A(x, { tipo: "valvula", id: "HV-501N", abrir: 0 });
    A(x, { tipo: "valvula", id: "HV-532", abrir: 100 });
    UL.completarMovimiento(x);
    V.avanzarEn(x, 120);
    A(x, { tipo: "boca", abrir: true });
    A(x, { tipo: "cargarSaco" });
    UL.completarMovimiento(x);
    pieza(x.registros.sacos === 1 && !x.tareas.length, n("el saco se termina de cargar"));
    A(x, { tipo: "centrifuga", rpm: 800 });
    UL.completarMovimiento(x);
    pieza(x.cf.rpm === 800, n(`la centrífuga llega a 800 rpm (${x.cf.rpm})`));
    A(x, { tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 60 });
    UL.completarMovimiento(x);
    pieza(x.reguladoras["TV-501"].pos === 60, n(`TV-501 llega al 60 % (${x.reguladoras["TV-501"].pos})`));
    // Una reguladora forzada por un enclavamiento no deja el reloj corriendo para siempre
    A(x, { tipo: "reguladora", id: "TV-501", salida: 0 });
    UL.completarMovimiento(x);
    x.disparo.choque = true;
    const t1 = x.t;
    A(x, { tipo: "reguladora", id: "PCV-501", modo: "MAN", salida: 50 });
    UL.completarMovimiento(x);
    pieza(x.t - t1 < 5, n(`con PCV-501 forzada cerrada el reloj no sigue corriendo (${x.t - t1} s)`));
  }
  // Ningún contador enseña ni guarda un número de relleno (el lote de paracetamol guardaba 1.000.000 L en un PPV que no usa)
  {
    const x = V.nuevoLote({ producto: "paracetamol" });
    pieza(x.ibcLitros === 0, `paracetamol: el PPV no se usa y queda a 0 L (${x.ibcLitros})`);
    pieza(!("LI-PPV" in V.lecturas(x)), "paracetamol: no hay lectura LI-PPV");
    for (const l of Object.values(V.lecturas(x))) if (typeof l.valor === "number") pieza(Math.abs(l.valor) < 1e5, `paracetamol: ${l.tag} con un valor creíble (${l.valor})`);
  }
  console.log(`Piezas por separado: ${piezas} comprobaciones en los dos lotes (40 válvulas, 3 reguladoras, bomba, agitador, centrífuga, filtro-secador, palé, PPV y las 25 acciones)`);
}

/* ───────────────────────────── 12. Nota del lote y lote de referencia ───────────────────────────── */
{
  for (const [clave, L] of [["aas/FN-551", lotes["FN-551"]], ["aas/C-552", lotes["C-552"]], ["paracetamol/FN-551", lotes["paracetamol FN-551"]], ["paracetamol/C-552", lotes["paracetamol C-552"]]]) {
    const ref = V.REFERENCIA[clave];
    const s = L.s;
    const t = V.tiempos(s);
    const malos = t.filter((x) => x.referencia === null || x.tuyo === null || Math.abs(x.tuyo - x.referencia) > 3);
    expect(malos.length === 0 && Math.abs(s.t / 3600 - ref.horas) < 0.15 && Math.abs(s.envasado.kg - ref.kg) < 1, `12 ${clave}: REFERENCIA de nota.ts cuadra con el lote bueno (${malos.map((x) => `${x.paso} ${x.tuyo}/${x.referencia}`).join(", ") || `${(s.t / 3600).toFixed(1)} h, ${s.envasado.kg.toFixed(1)} kg`}); si cambió el motor, pon los números nuevos`);
    const n = V.notaLote(s);
    expect(n.apto && n.total >= 9 && n.areas.length === 3, `12 ${clave}: el lote bueno saca más de 9 (${n.total}, ${n.calificacion})`);
    expect(n.aciertos.length >= 6, `12 ${clave}: el lote bueno tiene sus aciertos (${n.aciertos.length})`);
  }
  // Un error de libro baja la nota en su área; uno crítico suspende
  const r1 = OP.cometerError("vaporSinEscalones");
  const n1 = V.notaLote(r1.s);
  expect(n1.areas.find((a) => a.area === "seguridad").nota < 10, `12 vapor sin escalones: baja la nota de seguridad (${JSON.stringify(n1.areas.map((a) => a.nota))})`);
  const crit = OP.ERRORES.map((e) => e.id).filter((id) => ESPERADO[id]?.grav === "crítica")[0];
  if (crit) {
    const n2 = V.notaLote(OP.cometerError(crit).s);
    expect(!n2.apto && n2.total <= 4 && n2.calificacion === "Suspenso", `12 ${crit}: un hallazgo crítico suspende (${n2.total})`);
  }
  // Con averías respondidas, el área de averías cuenta y queda en 10
  const conAv = OP.loteBueno({ averias: ["faltaVapor"] }).s;
  const n3 = V.notaLote(conAv);
  const av = n3.areas.find((a) => a.area === "averias");
  expect(av && av.nota === 10 && n3.aciertos.some((x) => /Falta de vapor/.test(x)), `12 falta de vapor respondida: área de averías con 10 y en los aciertos (${av?.nota})`);
}

/* ───────────────────────────── 13. Prácticas cortas ───────────────────────────── */
{
  const PR = await jiti.import(`${root}/sim/vidrio/practicas.ts`);
  const catalogo = (await import("node:fs")).existsSync(`${root}/content/catalog.generated.json`) ? JSON.parse((await import("node:fs")).readFileSync(`${root}/content/catalog.generated.json`, "utf8")) : [];
  const ids = new Set();
  for (const p of PR.PRACTICAS) {
    expect(!ids.has(p.id), `13 ${p.id}: id único`);
    ids.add(p.id);
    const pasos = V.pasosDe(p.producto).map((x) => x.id);
    expect(pasos.includes(p.desde) && pasos.includes(p.hasta) && pasos.indexOf(p.desde) <= pasos.indexOf(p.hasta), `13 ${p.id}: desde y hasta son pasos de su lote, en orden`);
    expect(!catalogo.length || catalogo.some((l) => l.slug === p.leccion), `13 ${p.id}: la lección ${p.leccion} existe`);
    for (const a of p.averias ?? []) expect(V.averiasDe(p.producto).some((x) => x.id === a), `13 ${p.id}: la avería ${a} existe en su lote`);
    let s;
    try {
      s = PR.practicaLista(p);
    } catch (e) {
      expect(false, `13 ${p.id}: el turno anterior prepara la práctica (${e.message})`);
      continue;
    }
    expect(V.pasoActual(s) === p.desde && s.practica?.id === p.id, `13 ${p.id}: empieza en su paso (${V.pasoActual(s)})`);
    expect(!PR.practicaTerminada(s), `13 ${p.id}: no está terminada al empezar`);
    // La termina el operador automático: debe salir terminada y con buena nota (sin hallazgos de pasos que no tocaban)
    const op = OP.crearOperador(s);
    for (let k = 0; k < 10 && !PR.practicaTerminada(s); k++) OP.GUION[V.pasoActual(s)](op);
    const n = V.notaLote(s);
    const crit = V.revisar(s).hallazgos.filter((h) => h.grav !== "menor" && !(p.averias?.length && /incidencias/.test(h.texto)));
    expect(PR.practicaTerminada(s) && op.fallos.length === 0, `13 ${p.id}: se termina al firmar «${p.hasta}» (${op.fallos.slice(0, 2).join(" | ")})`);
    expect(p.averias?.length ? n.total >= 7 : crit.length === 0 && n.total >= 9, `13 ${p.id}: bien hecha saca buena nota (${n.total}; ${crit.map((h) => h.texto).join(" | ")})`);
    const ts = V.tiempos(s).filter((x) => x.tuyo !== null && x.tuyoDesde);
    expect(ts.length >= 1 && ts.every((x) => pasos.indexOf(x.paso) >= pasos.indexOf(p.desde)), `13 ${p.id}: la tabla de tiempos solo trae los pasos de la práctica`);
  }
}

/* ───────────────────────────── 9. Rendimiento ───────────────────────────── */
{
  const s = V.nuevoLote();
  const op = OP.crearOperador(s);
  destilando(op);
  const medir = (n) => { const x = V.clonar(s); const t0 = performance.now(); V.avanzarEn(x, n); return (performance.now() - t0) / n; };
  medir(3000); // calentamiento del JIT
  const porPaso = medir(6000);
  const t0 = performance.now();
  let x = s;
  for (let i = 0; i < 60; i++) x = V.avanzar(x, 300);
  const porSegundoReal = (performance.now() - t0) / 60;
  const seg = Math.max(lotes["FN-551"].seg, lotes["C-552"].seg);
  expect(porPaso <= 0.15, `9: un paso de 1 s tarda ≤ 0,15 ms destilando (${(porPaso * 1000).toFixed(1)} µs)`);
  expect(porSegundoReal <= 50, `9: a ×300 cada segundo real cuesta ≤ 50 ms (${porSegundoReal.toFixed(1)} ms)`);
  expect(seg < 30, `9: un lote completo con el operador se simula en menos de 30 s (${seg.toFixed(1)} s)`);
  console.log(`Rendimiento: ${(porPaso * 1000).toFixed(1)} µs por paso de 1 s destilando; ×300 cuesta ${porSegundoReal.toFixed(1)} ms por segundo real; lote completo con el operador en ${seg.toFixed(1)} s; todas las pruebas en ${((Date.now() - t00) / 1000).toFixed(1)} s`);
}

if (errors) { console.error(`${errors} errores`); process.exit(1); }
console.log("check:sim-vidrio OK");
