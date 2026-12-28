// Comprueba que cada pregunta numérica tiene respuesta y explicación coherentes,
// y que no hay slugs repetidos. Uso: node scripts/check-quiz.mjs
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../src/content/", import.meta.url);
const files = readdirSync(dir).filter((f) => /^nivel\d+(-[a-z]+)?\.ts$/.test(f));
let errors = 0;
const slugs = new Set();
for (const f of files) {
  const src = readFileSync(new URL(f, dir), "utf8");
  for (const m of src.matchAll(/slug: "([^"]+)"/g)) {
    if (slugs.has(m[1])) { console.error(`Slug repetido: ${m[1]}`); errors++; }
    slugs.add(m[1]);
  }
  // cada respuesta numérica debe aparecer (con coma decimal) en su explicación
  for (const m of src.matchAll(/kind: "number",[\s\S]*?answer: ([\d.]+),[\s\S]*?explain: "([^"]*)"/g)) {
    const ans = m[1].replace(".", ",");
    if (!m[2].includes(ans)) { console.error(`${f}: la respuesta ${ans} no aparece en la explicación: ${m[2]}`); errors++; }
  }
}
// lectura de números escritos a mano (src/lib/num.ts)
const { createJiti } = await import("jiti");
const { readNumbers, matchesNumber } = await createJiti(import.meta.url).import(new URL("../src/lib/num.ts", import.meta.url).pathname);
const cases = [["1.250", [1250, 1.25]], ["41.800", [41800, 41.8]], ["1,25", [1.25]], ["1.013,25", [1013.25]], ["0.250", [0.25]], ["85 %", [85]], ["12 kg", [12]], ["", []], ["abc", []]];
for (const [input, want] of cases) {
  const got = readNumbers(input);
  if (JSON.stringify(got) !== JSON.stringify(want)) { console.error(`Lectura de «${input}»: ${JSON.stringify(got)}, se esperaba ${JSON.stringify(want)}`); errors++; }
}
if (!matchesNumber("1.250", 1250, 0.01) || matchesNumber("", 0, 0.01)) { console.error("matchesNumber no acepta el punto de millares o acepta una respuesta vacía"); errors++; }
// lecciones retiradas (src/content/retiradas.ts): destino vivo, ningún slug viejo vuelve a usarse y el progreso pasa bien
const { retiradas, migrarProgreso } = await createJiti(import.meta.url).import(new URL("../src/content/retiradas.ts", import.meta.url).pathname);
for (const [viejo, r] of Object.entries(retiradas)) {
  if (slugs.has(viejo)) { console.error(`Retirada ${viejo}: ese slug vuelve a ser una lección`); errors++; }
  if (r.a !== null && !slugs.has(r.a)) { console.error(`Retirada ${viejo}: el destino ${r.a} no existe`); errors++; }
  if (!Number.isInteger(r.nivel) || !r.titulo) { console.error(`Retirada ${viejo}: falta el nivel o el título`); errors++; }
}
{
  const [viejo, r] = Object.entries(retiradas).find(([, x]) => x.a);
  const hecho = { done: true, score: 8, total: 10, date: "2026-12-01" };
  const propio = { done: false, score: 3, total: 10, date: "2026-12-02" };
  const a = migrarProgreso({ [viejo]: hecho });
  const b = migrarProgreso({ [viejo]: hecho, [r.a]: propio });
  const c = { otra: hecho };
  if (JSON.stringify(a[r.a]) !== JSON.stringify(hecho) || !a[viejo]) { console.error("migrarProgreso no pasa el progreso de una lección retirada"); errors++; }
  if (b[r.a] !== propio) { console.error("migrarProgreso pisa el progreso propio de la lección de destino"); errors++; }
  if (migrarProgreso(c) !== c) { console.error("migrarProgreso cambia un progreso sin lecciones retiradas"); errors++; }
  const otros = Object.entries(retiradas).filter(([, x]) => x.a === r.a).map(([s]) => s);
  if (otros.length > 1) {
    const d = migrarProgreso({ [otros[0]]: { ...propio }, [otros[1]]: hecho });
    if (!d[r.a].done) { console.error("migrarProgreso: con dos retiradas hacia la misma lección no gana la hecha"); errors++; }
  }
}
// Pistas por longitud en los tests de las lecciones (auditoría de diciembre de 2026): la buena no puede ser la opción
// más larga en más del 40 % de las preguntas de elegir, ni medir más de 1,6 veces la siguiente más larga.
{
  const raiz = new URL("..", import.meta.url).pathname;
  const { lessons } = await createJiti(import.meta.url, { alias: { "@": raiz + "src" } }).import(raiz + "src/content/index.ts");
  let n = 0, larga = 0;
  for (const l of lessons) l.quiz.forEach((q, i) => {
    if (!q.options) return;
    n++;
    const len = q.options.map((o) => o.length);
    const otra = Math.max(...len.filter((_, k) => k !== q.answer));
    if (len[q.answer] > otra) larga++;
    if (len[q.answer] > 1.6 * otra) { console.error(`${l.slug}, pregunta ${i + 1}: la buena mide más de 1,6 veces la siguiente opción`); errors++; }
  });
  const pct = (100 * larga) / n;
  console.log(`Tests: ${n} preguntas de elegir; la buena es la más larga en ${larga} (${pct.toFixed(1)} %)`);
  if (pct > 40) { console.error("La buena es la opción más larga en más del 40 % de las preguntas"); errors++; }
}
console.log(`${files.length} archivos, ${slugs.size} lecciones, ${Object.keys(retiradas).length} retiradas, ${errors} errores`);
process.exit(errors ? 1 : 0);
