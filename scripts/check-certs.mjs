// Comprueba bancos, supuestos, sorteo de simulacros. Uso: npm run check:certs
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
const pool = await jiti.import(root + "/certs/pool.ts");
const draw = await jiti.import(root + "/certs/draw.ts");
const prep = await jiti.import(root + "/certs/prep.ts");
const { cases } = await jiti.import(root + "/certs/casos.ts");
const { quie0108 } = await jiti.import(root + "/certs/bancos/quie0108.ts");
const { gmp } = await jiti.import(root + "/certs/bancos/gmp.ts");
const { sap } = await jiti.import(root + "/certs/bancos/sap.ts");
let errors = 0;
const err = (m) => { console.error("ERROR", m); errors++; };
// 1) preguntas bien formadas y respuesta numérica en la explicación
const fmtEs = (n) => [String(n).replace(".", ","), n.toLocaleString("es-ES"), n.toLocaleString("es-ES", {useGrouping: true})];
function checkQ(q, where) {
  if (q.kind === "choice") {
    if (!(q.answer >= 0 && q.answer < q.options.length)) err(`${where}: índice fuera de rango`);
    if (new Set(q.options).size !== q.options.length) err(`${where}: opciones repetidas`);
  } else {
    const forms = fmtEs(q.answer);
    if (!forms.some((f) => q.explain.includes(f))) err(`${where}: ${q.answer} no aparece en "${q.explain}"`);
  }
}
let nBank = 0;
for (const [k, qs] of Object.entries({ ...quie0108, ...gmp, ...sap })) qs.forEach((q, i) => { nBank++; checkQ(q, `bank:${k}:${i}`); });
let nCase = 0;
for (const c of cases) c.questions.forEach((q, i) => { nCase++; checkQ(q, `case:${c.id}:${i}`); });
// 1b) que la respuesta correcta no se adivine por ser la más larga (auditoría de diciembre de 2026: en GMP lo era en el 96 %)
for (const [nombre, banco] of Object.entries({ quie0108, gmp, sap })) {
  let tot = 0, larga = 0;
  for (const [k, qs] of Object.entries(banco)) qs.forEach((q, i) => {
    if (q.kind !== "choice") return;
    tot++;
    const L = q.options.map((o) => o.length);
    const otra = Math.max(...L.filter((_, j) => j !== q.answer));
    if (L[q.answer] > otra) larga++;
    if (L[q.answer] > 1.6 * otra) err(`bank:${k}:${i}: la correcta mide más de 1,6 veces la opción más larga de las demás`);
  });
  if (larga / tot > 0.5) err(`${nombre}: la correcta es la opción más larga en el ${Math.round((100 * larga) / tot)} % de las preguntas (máximo 50 %)`);
  else console.log(`${nombre}: la correcta es la más larga en el ${Math.round((100 * larga) / tot)} % de ${tot} preguntas de opciones`);
}
// unidades de banco/casos existen en prep
const unitKeys = new Set(prep.preps.flatMap((p) => p.units.map((u) => u.key)));
for (const k of Object.keys({ ...quie0108, ...gmp, ...sap })) if (!unitKeys.has(k)) err(`banco sin unidad: ${k}`);
for (const c of cases) if (!unitKeys.has(c.unit)) err(`caso sin unidad: ${c.id}`);
// lecciones del temario existen
for (const p of prep.preps) for (const u of p.units) for (const t of u.topics) for (const s of t.lessons) if (!pool.unitLessons(u.key).some((l) => l.slug === s)) err(`lección inexistente ${s}`);
// 2) sorteo de simulacros
for (const { mock } of prep.allMocks) {
  const pools = Object.fromEntries(mock.units.map((u) => [u, pool.unitPool(u)]));
  for (let t = 0; t < 50; t++) {
    const d = draw.drawMock(mock, pools);
    if (d.length !== mock.questions) err(`${mock.id}: ${d.length} preguntas`);
    if (new Set(d.map((x) => x.id)).size !== d.length) err(`${mock.id}: repetidas`);
    for (const x of d) if (!pool.questionById(x.id)) err(`sin resolver ${x.id}`);
  }
  const avail = mock.units.reduce((a, u) => a + pools[u].length, 0);
  const cs = cases.filter((c) => mock.units.includes(c.unit)).length;
  console.log(`${mock.id}: ${mock.questions} de ${avail} disponibles, ${cs} supuestos`);
  if (mock.cases && !cs) err(`${mock.id} sin supuestos`);
}
if (prep.allMocks.find((m) => m.mock.id === "sap-teoria")) {
  const m = prep.getMock("sap-teoria").mock;
  const pools = Object.fromEntries(m.units.map((u) => [u, pool.unitPool(u)]));
  const d = draw.drawMock(m, pools);
  const by = {}; for (const x of d) by[x.unit] = (by[x.unit] ?? 0) + 1; console.log("reparto SAP", by);
}
console.log(`${nBank} preguntas de banco, ${nCase} de supuestos (${cases.length} casos), ${errors} errores`);
process.exit(errors ? 1 : 0);
