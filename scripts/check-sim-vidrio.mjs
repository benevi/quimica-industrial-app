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
};
const GRUPOS = [
  ["vacioBomba", "faltaVapor", "sondaCongelada", "sg523Empanado", "corte", "poroVidrio"],
  ["fugaN2", "purgador", "agitadorParado", "aguaCaliente", "laboratorio"],
  ["fv511Pegada"],
];
expect(GRUPOS.flat().length === V.AVERIAS.length && V.AVERIAS.every((a) => GRUPOS.flat().includes(a.id)), "4: las pruebas cubren las 12 averías");
for (const grupo of GRUPOS) {
  const { s, op } = OP.loteBueno({ averias: grupo, destino: grupo.includes("corte") ? "C-552" : "FN-551" });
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
  expect(ids.length === 11 && !ids.includes("sg523Empanado"), "10: el lote de paracetamol tiene 11 averías posibles");
  expect(V.cuandoAveria("poroVidrio", "paracetamol").includes("paso 16") && V.cuandoAveria("corte", "paracetamol").includes("paso 11"), "10: las averías dicen el paso del lote de paracetamol");
  for (const grupo of [["vacioBomba", "faltaVapor", "sondaCongelada", "corte", "poroVidrio"], ["fugaN2", "purgador", "agitadorParado", "aguaCaliente", "laboratorio"], ["fv511Pegada"]]) {
    const { s, op } = OP.loteBueno({ averias: grupo, destino: grupo.includes("corte") ? "C-552" : "FN-551", producto: "paracetamol" });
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
