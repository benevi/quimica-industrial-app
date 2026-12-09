// Simulador de planta (planta de vidrio): prueba de la pantalla real con Chromium. Uso: npm run check:planta-ui [-- --sin-build] [-v]
// Exporta la edición completa (`npm run export:completa`, salvo con --sin-build), sirve out/ en local y, para cada lote
// (AAS y paracetamol), abre /simulador, empieza un lote y, con el reloj parado y después con el reloj en marcha, abre la
// ficha de cada equipo de la «Lista de equipos» y pulsa todos sus mandos: válvulas (Abrir, 50 %, 25 %, 10 %, Cerrar),
// reguladoras (manual, automático, salida, consigna, rampa), bomba, agitador, boca, palé, PPV, centrífuga, palas, camisa
// del FN-551, muestras, etiqueta, sonda y mirilla. Comprueba que cada pulsación cambia lo que se ve (o que sale el aviso
// del enclavamiento que toca), que nada se queda a medias («abriendo…», «cargando uno…») y que no hay errores en la
// consola. También abre cada válvula desde la lista y pulsa algunas válvulas y equipos en la escena 3D.
// Playwright y Chromium vienen instalados en el sistema (no se instalan con el proyecto).
import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const out = join(raiz, "out");
const VERBOSE = process.argv.includes("-v");
const log = (...a) => { if (VERBOSE) console.log(...a); };

function cargarPlaywright() {
  const req = createRequire(import.meta.url);
  try { return req("playwright"); } catch { /* sigue: instalación global */ }
  const g = spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim();
  for (const dir of [g, ...(process.env.NODE_PATH ?? "").split(":")].filter(Boolean)) {
    try { return createRequire(join(dir, "x.js"))("playwright"); } catch { /* siguiente */ }
  }
  console.error("No encuentro Playwright (require('playwright')). Esta prueba necesita Playwright con Chromium instalado.");
  process.exit(1);
}

/* ── Exportación y servidor estático de out/ ── */

if (!process.argv.includes("--sin-build")) {
  console.log("Exportando la edición completa (npm run export:completa)…");
  const r = spawnSync("npm", ["run", "export:completa"], { cwd: raiz, stdio: VERBOSE ? "inherit" : "pipe", encoding: "utf8" });
  if (r.status !== 0) {
    console.error(r.stdout?.slice(-3000), r.stderr?.slice(-3000));
    console.error("Falló la exportación.");
    process.exit(1);
  }
}
if (!existsSync(join(out, "simulador.html")) && !existsSync(join(out, "simulador", "index.html"))) {
  console.error("No está out/simulador: ejecuta antes npm run export:completa.");
  process.exit(1);
}

const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".ico": "image/x-icon", ".hdr": "application/octet-stream", ".ktx2": "image/ktx2", ".txt": "text/plain" };
const servidor = createServer((req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const base = normalize(join(out, ruta));
  if (!base.startsWith(out)) { res.writeHead(403); return res.end(); }
  const candidatos = [base, base + ".html", join(base, "index.html")];
  const f = candidatos.find((c) => existsSync(c) && statSync(c).isFile());
  if (!f) { res.writeHead(404); return res.end("404"); }
  res.writeHead(200, { "content-type": TIPOS[extname(f)] ?? "application/octet-stream" });
  createReadStream(f).pipe(res);
});
await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
const URL_BASE = `http://127.0.0.1:${servidor.address().port}`;

/* ── Resultado ── */

const fallos = [];
const cuenta = { fichas: 0, valvulas: 0, botones: 0, rechazos: 0, chips: 0, en3d: 0, desactivados: 0 };
/** Fichas que se repiten con la escena 3D delante (las demás ya se prueban sin ella). */
const SOLO_3D = ["R-501", "Boca de carga", "Camisa", "P-531"];
const fallo = (msg) => { fallos.push(msg); console.error("ERROR", msg); };

const { chromium } = cargarPlaywright();
const navegador = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

/** Espera a que `f` dé verdadero (hasta `ms`). */
async function hasta(f, ms = 4000, cada = 60) {
  const fin = Date.now() + ms;
  for (;;) {
    try { if (await f()) return true; } catch { /* aún no está */ }
    if (Date.now() > fin) return false;
    await new Promise((r) => setTimeout(r, cada));
  }
}

/**
 * Un lote de `producto`. Sin WebGL (`conGL` falso) la pantalla enseña la lista de equipos y la ficha sin la escena 3D: son
 * los mismos mandos y es mucho más rápido con el Chromium sin tarjeta gráfica, así que ahí se prueba todo. Con WebGL se
 * repiten unas fichas con la escena 3D delante, se pulsa en la escena y se prueba la barra de tiempo.
 */
async function probarLote(producto, conGL) {
  const contexto = await navegador.newContext({ viewport: { width: 1440, height: 900 } });
  if (!conGL) {
    await contexto.addInitScript(() => {
      const g = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (tipo, ...r) {
        return /webgl/.test(String(tipo)) ? null : g.call(this, tipo, ...r);
      };
    });
  }
  const page = await contexto.newPage();
  // Con la escena 3D en software (sin tarjeta gráfica) cada pulsación tarda más
  page.setDefaultTimeout(conGL ? 30000 : 5000);
  const errores = [];
  page.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
  page.on("pageerror", (e) => errores.push(String(e)));
  const P = `${producto === "aas" ? "AAS" : "paracetamol"}${conGL ? " (3D)" : ""}`;
  const marcaErrores = (donde) => {
    while (errores.length) fallo(`${P} ${donde}: error en la consola: ${errores.shift().slice(0, 300)}`);
  };

  await page.goto(`${URL_BASE}/simulador`);
  await page.locator(`input[name=producto][value=${producto}]`).check();
  await page.locator("input[name=destino][value=FN-551]").check();
  await page.getByLabel("Sin averías").check();
  await page.getByRole("button", { name: "Empezar el lote" }).click();
  const botonLista = page.getByRole("button", { name: "Lista de equipos" });
  if (conGL) {
    await botonLista.waitFor({ timeout: 30000 });
    await page.waitForSelector("canvas", { timeout: 30000 });
  } else await page.locator('nav[aria-label="Equipos y válvulas de la planta"]').waitFor({ timeout: 30000 });
  marcaErrores("al empezar");

  /* ── Reloj ── */
  const reloj = page.locator("header .font-mono.tabular-nums").first();
  const hora = async () => (await reloj.innerText()).trim();
  const corriendo = async () => (await page.getByRole("button", { name: /^Pausar$/ }).count()) > 0;
  const entendido = async () => {
    const b = page.getByRole("button", { name: "Entendido" });
    if (await b.count()) { log(`  ${P}: pausa del motor: ${(await page.locator("main [role=alert]").first().innerText()).replace(/\s+/g, " ").slice(0, 160)}`); await b.click(); }
  };
  const ponerReloj = async (marcha) => {
    await entendido();
    if ((await corriendo()) !== marcha) await page.getByRole("button", { name: marcha ? "Correr el tiempo" : "Pausar" }).click();
    await hasta(async () => (await corriendo()) === marcha, 3000);
  };
  // Si el motor para el reloj para que mires algo, se acepta y se sigue como estaba
  let enMarcha = false;
  const mantener = async () => { await entendido(); if (enMarcha && !(await corriendo())) await ponerReloj(true); };

  /* ── Avisos de «No se puede» ── */
  const toast = page.locator("main [data-aviso]");
  const nAviso = () => page.evaluate(() => Number(document.querySelector("main [data-aviso]")?.getAttribute("data-aviso") ?? 0));

  const ESPERA = () => (enMarcha ? 15000 : 2500);

  /** Pulsa y espera a que `ver()` cumpla `ok` o salga un aviso que cumpla `rechazo`. */
  async function pulsar(boton, que, ok, rechazo = null) {
    await mantener();
    if (await boton.isDisabled()) { cuenta.desactivados++; log(`  ${P} ${que}: desactivado`); return "desactivado"; }
    const n0 = await nAviso();
    await boton.click();
    cuenta.botones++;
    let res = null;
    await hasta(async () => {
      await mantener();
      if ((await nAviso()) > n0) { res = { rechazo: await toast.innerText() }; return true; }
      if (await ok()) { res = { ok: true }; return true; }
      return false;
    }, ESPERA());
    if (!res) { fallo(`${P} ${que}: no cambia nada${enMarcha ? " (reloj en marcha)" : " (reloj parado)"}`); return null; }
    if (res.rechazo) {
      const t = res.rechazo.replace(/^No se puede:\s*/, "");
      if (!rechazo || !rechazo.test(t)) fallo(`${P} ${que}: aviso inesperado «${t}»`);
      else { cuenta.rechazos++; log(`  ${P} ${que}: rechazado como debe («${t.slice(0, 70)}»)`); }
      return "rechazo";
    }
    return "ok";
  }

  /* ── Una válvula manual dentro de la ficha ── */
  async function probarValvula(caja, id) {
    const grupo = caja.locator(`[role=group][aria-label="Abrir o cerrar ${id}"]`);
    const bloque = grupo.locator("xpath=..");
    const estado = async () => (await bloque.locator("div").first().innerText()).replace(/\s+/g, " ").trim();
    const pasos = [["Abrir", /abierta$/], ["50 %", /abierta 50 %$/], ["25 %", /abierta 25 %$/], ["10 %", /abierta 10 %$/], ["Cerrar", /cerrada$/]];
    for (const [b, re] of pasos) {
      const boton = grupo.getByRole("button", { name: b, exact: true });
      // La válvula de fondo HV-506 está enclavada con vapor en la camisa
      const r = await pulsar(boton, `${id} «${b}»`, async () => re.test(await estado()) && (await boton.getAttribute("aria-pressed")) === "true", id === "HV-506" ? /vapor en la camisa/ : null);
      if (r === "rechazo") break;
    }
    const fin = await estado();
    if (/…/.test(fin)) fallo(`${P} ${id}: se queda «${fin}»`);
    cuenta.valvulas++;
  }

  /* ── Una reguladora ── */
  async function probarReguladora(caja, id) {
    const bloque = caja.locator(`[role=radiogroup][aria-label="Modo de ${id}"]`).locator("xpath=..");
    const abertura = async () => Number((await bloque.locator("div").first().innerText()).match(/abertura\s+(\d+)/)?.[1] ?? NaN);
    const radio = (m) => bloque.getByRole("radio", { name: m });
    // Con un enclavamiento disparado (choque térmico tras abrir el bypass HV-505Y con el reloj en marcha) la reguladora
    // está forzada y la ficha lo dice: entonces vale con que la salida pedida quede anotada.
    const forzada = async () => (await bloque.locator("[data-forzada]").count()) > 0;
    const llega = async (x) => (await forzada()) || (await abertura()) === x;
    await pulsar(radio("Manual"), `${id} manual`, async () => (await radio("Manual").getAttribute("aria-checked")) === "true");
    const entrada = bloque.locator("input").first();
    const v0 = Number((await entrada.inputValue()).replace(",", "."));
    await pulsar(bloque.getByRole("button", { name: `Subir salida de ${id}` }), `${id} subir salida`, () => llega(Math.min(100, v0 + 5)));
    await mantener();
    await entrada.fill("30");
    await entrada.press("Enter");
    cuenta.botones++;
    if (!(await hasta(() => llega(30), ESPERA()))) fallo(`${P} ${id}: con la salida a 30 % la abertura no llega (${await abertura()} %)`);
    await pulsar(bloque.getByRole("button", { name: `Bajar salida de ${id}` }), `${id} bajar salida`, () => llega(25));
    await entrada.fill("0");
    await entrada.press("Enter");
    if (!(await hasta(() => llega(0), ESPERA()))) fallo(`${P} ${id}: con la salida a 0 % no cierra (${await abertura()} %)`);
    await pulsar(radio("Automático"), `${id} automático`, async () => (await radio("Automático").getAttribute("aria-checked")) === "true");
    const cons = bloque.locator("input").first();
    const c0 = await cons.inputValue();
    await pulsar(bloque.getByRole("button", { name: `Subir consigna de ${id}` }), `${id} subir consigna`, async () => (await cons.inputValue()) !== c0);
    await pulsar(bloque.getByRole("button", { name: `Bajar consigna de ${id}` }), `${id} bajar consigna`, async () => (await cons.inputValue()) === c0);
    if (id === "TV-501") {
      const rampa = bloque.locator("input").nth(1);
      await pulsar(bloque.getByRole("button", { name: "Subir rampa de TV-501" }), "TV-501 subir rampa", async () => (await rampa.inputValue()) === "1");
      await pulsar(bloque.getByRole("button", { name: "Bajar rampa de TV-501" }), "TV-501 bajar rampa", async () => (await rampa.inputValue()) === "0");
    }
    await pulsar(radio("Manual"), `${id} vuelta a manual`, async () => (await radio("Manual").getAttribute("aria-checked")) === "true");
    cuenta.valvulas++;
  }

  /* ── Acciones de campo (filas con título y botones) ── */
  const fila = (caja, re) => caja.locator("div.rounded-\\[10px\\]").filter({ has: page.locator("p.text-sm.font-medium", { hasText: re }) }).first();
  const titulo = async (f) => (await f.locator("p").first().innerText()).trim();
  async function botonesFila(caja, re, nombre, plan) {
    const f = fila(caja, re);
    if (!(await f.count())) return false;
    for (const [b, esperado, rechazo] of plan) {
      const boton = f.getByRole("button", { name: b, exact: true });
      if (!(await boton.count())) { fallo(`${P} ${nombre}: falta el botón «${b}»`); continue; }
      const antes = await titulo(f);
      await pulsar(boton, `${nombre} «${b}»`, async () => {
        const t = await titulo(f);
        if (esperado instanceof RegExp) return esperado.test(t);
        if (typeof esperado === "function") return esperado(t, antes);
        if (esperado === "pulsado") return (await boton.getAttribute("aria-pressed")) === "true";
        return t !== antes;
      }, rechazo ?? null);
    }
    const t = await titulo(f);
    if (/…\)?$/.test(t)) fallo(`${P} ${nombre}: se queda «${t}»`);
    return true;
  }

  const cargados = (t) => Number(t.match(/cargados: (\d+)/)?.[1] ?? NaN);
  const ppv = (t) => Number(t.match(/PPV n\.º (\d+)/)?.[1] ?? NaN);
  /** PI-501 en la tabla de lecturas de la ficha (bar g). */
  const pi501 = async (caja) => Number((await caja.locator("dl > div", { hasText: "PI-501" }).first().locator("dd").innerText()).replace(",", ".").match(/-?[\d.]+/)?.[0]);
  async function probarAcciones(caja, id) {
    await botonesFila(caja, /^Agitador M-501/, "agitador", [["40 rpm", null, /no arranca con menos de 600 L/], ["Parar", "pulsado"]]);
    await botonesFila(caja, /^Bomba de vacío P-531/, "bomba P-531", [["Arrancar", /en marcha$/], ["Parar", /parada$/]]);
    if (await fila(caja, /^Boca de carga/).count()) {
      // Si la cabeza no está a presión atmosférica, el enclavamiento no deja abrir: se ventea con HV-532 y se reintenta
      let r = await pulsar(fila(caja, /^Boca de carga/).getByRole("button", { name: "Abrir la boca" }), "boca «Abrir la boca»", async () => /abierta$/.test(await titulo(fila(caja, /^Boca de carga/))), /presión atmosférica/);
      if (r === "rechazo") {
        await caja.locator('[role=group][aria-label="Abrir o cerrar HV-532"]').getByRole("button", { name: "Abrir", exact: true }).click();
        await ponerReloj(true);
        if (!(await hasta(async () => Math.abs(await pi501(caja)) <= 0.01, 20000, 200))) fallo(`${P}: abriendo el venteo HV-532 la cabeza no vuelve a presión atmosférica (PI-501 ${await pi501(caja)} bar g)`);
        if (!enMarcha) await ponerReloj(false);
        r = await pulsar(fila(caja, /^Boca de carga/).getByRole("button", { name: "Abrir la boca" }), "boca «Abrir la boca» tras ventear", async () => /abierta$/.test(await titulo(fila(caja, /^Boca de carga/))));
        await caja.locator('[role=group][aria-label="Abrir o cerrar HV-532"]').getByRole("button", { name: "Cerrar", exact: true }).click();
      }
      await botonesFila(caja, /^Sacos de /, "saco", [[/^Cargar un saco de/, (t, antes) => !/cargando/.test(t) && cargados(t) === cargados(antes) + 1]]);
      if (producto === "aas") await botonesFila(caja, /^(Semilla|Sembrado)/, "semilla", [["Echar la semilla", /^Sembrado: 1,5 kg/]]);
      else if (await fila(caja, /^(Semilla|Sembrado)/).count()) fallo(`${P}: el lote de paracetamol no se siembra, pero la ficha de la boca ofrece la semilla`);
      await botonesFila(caja, /^Boca de carga/, "boca", [["Cerrar la boca", /cerrada$/]]);
    } else {
      await botonesFila(caja, /^Sacos de /, "saco sin boca", [[/^Cargar un saco de/, null, /Abre primero la boca|Espera a terminar/]]);
    }
    await botonesFila(caja, /^Muestra de IPC/, "muestra IPC", [["Tomar la muestra", /laboratorio|resultado/, /No hay masa en el reactor/]]);
    const ipc = fila(caja, /^Muestra de IPC/);
    if ((await ipc.count()) && producto === "paracetamol" && /salicílico/.test(await titulo(ipc))) fallo(`${P}: la muestra de IPC habla de ácido salicílico`);
    await botonesFila(caja, /^Muestra de LOD/, "muestra LOD", [["Tomar la muestra", /laboratorio|resultado/, /No hay torta en el FN-551/]]);
    await botonesFila(caja, /^Etiqueta del reactor/, "etiqueta", ["En uso", "Sucio", "Fuera de servicio", "Limpio"].map((e) => [e, new RegExp(`${e}$`)]));
    await botonesFila(caja, /^Sonda que manda/, "sonda", [["Sonda B", /: B$/], ["Sonda A", /: A$/]]);
    await botonesFila(caja, /enclavamiento/i, "rearmar", [["Rearmar", null]]);
    await botonesFila(caja, /^Pinza de tierra del PPV/, "pinza del PPV", [["Conectar", /conectada$/], ["Quitar", /sin conectar$/]]);
    await botonesFila(caja, /^Pinza de tierra del bidón/, "pinza del bidón", [["Conectar", /conectada$/], ["Quitar", /sin conectar$/]]);
    if (producto === "aas") await botonesFila(caja, /^PPV n\.º/, "cambiar PPV", [["Cambiar por uno lleno", (t, antes) => /quedan 1000 L$/.test(t) && ppv(t) === ppv(antes) + 1, /Cierra HV-503/]]);
    else if (await fila(caja, /^PPV n\.º/).count()) fallo(`${P}: el lote de paracetamol no usa PPV, pero la ficha ofrece cambiarlo`);
    await botonesFila(caja, /^Contador FQ-503/, "FQ-503", [["Poner a cero", /: 0 L$/]]);
    await botonesFila(caja, /^Centrífuga C-552/, "centrífuga", [["800 rpm", /^Centrífuga C-552: 800 rpm/], ["100 rpm", /^Centrífuga C-552: 100 rpm/], ["Parar", /^Centrífuga C-552: 0 rpm/]]);
    await botonesFila(caja, /^Rasqueta de C-552/, "rasqueta", [["Rasquetear a 100 rpm", /rasqueteando/, /No hay torta en la cesta|solo entra con la cesta/]]);
    await botonesFila(caja, /^Palas del FN-551/, "palas", [["Girar arriba", /girando, arriba$/], ["Girar abajo", /girando, abajo$/], ["Parar", /paradas/]]);
    await botonesFila(caja, /^Camisa del FN-551/, "camisa del FN-551", [["52 °C", /a 52 °C$/], ["60 °C", /a 60 °C$/], ["Apagar", /apagada$/]]);
    await botonesFila(caja, /^Envasado:/, "envasado", [["Llenar un bidón de 50 kg", /llenando|bidones/, /HV-551D|palas|No queda producto/]]);
    if (/^Mirilla/.test(id)) {
      const luz = caja.getByRole("button", { name: /la luz$/ });
      await pulsar(luz, "luz de la mirilla", async () => /encendida/.test(await caja.innerText()));
      await caja.getByRole("button", { name: "Mirar por la mirilla" }).click();
      const vista = page.getByRole("button", { name: "Cerrar la vista de la mirilla" });
      if (!(await hasta(() => vista.isVisible(), 3000))) fallo(`${P}: «Mirar por la mirilla» no abre la vista`);
      else {
        const panel = vista.locator("xpath=ancestor::div[contains(@class,'flex-col')][1]");
        await pulsar(page.getByRole("button", { name: "Inspeccionar el vidrio" }), "inspeccionar el vidrio", async () => /Inspección del vidrio\s*: sin daños visibles/.test(await panel.innerText()));
        await vista.click();
      }
      await pulsar(caja.getByRole("button", { name: /la luz$/ }), "apagar la luz de la mirilla", async () => /apagada/.test(await caja.innerText()));
    }
  }

  /** Abre la ficha de un equipo desde la lista y prueba todos sus mandos. */
  async function probarFicha(nombreBoton, id) {
    await mantener();
    await nombreBoton.click();
    const caja = page.locator(`[role=dialog][aria-label="Ficha de ${await tituloFicha(id)}"]`);
    if (!(await hasta(() => caja.isVisible(), 3000))) { fallo(`${P} ${id}: la ficha no se abre`); return; }
    cuenta.fichas++;
    await probarAcciones(caja, id);
    for (const g of await caja.locator("[role=group][aria-label^='Abrir o cerrar ']").all()) await probarValvula(caja, (await g.getAttribute("aria-label")).replace("Abrir o cerrar ", ""));
    for (const g of await caja.locator("[role=radiogroup][aria-label^='Modo de ']").all()) await probarReguladora(caja, (await g.getAttribute("aria-label")).replace("Modo de ", ""));
    marcaErrores(`ficha ${id}`);
  }
  const titulos = {};
  const tituloFicha = async (id) => titulos[id] ?? id;

  const nav = page.locator('nav[aria-label="Equipos y válvulas de la planta"]');
  const abrirLista = async () => { if (!(await nav.isVisible())) await botonLista.click(); await nav.waitFor(); };

  for (const modo of ["parado", "en marcha"]) {
    enMarcha = modo === "en marcha";
    if (enMarcha) {
      await page.getByRole("radio", { name: "×60", exact: true }).click();
      await ponerReloj(true);
    } else await ponerReloj(false);
    await abrirLista();
    const equipos = nav.locator("section > ul > li > button");
    const n = await equipos.count();
    let probadas = 0;
    for (let i = 0; i < n; i++) {
      await abrirLista();
      const b = equipos.nth(i);
      const id = (await b.locator("span.font-mono").innerText()).trim();
      if (conGL && !SOLO_3D.includes(id)) continue;
      titulos[id] = id;
      log(`${P} (${modo}): ficha ${id}`);
      await probarFicha(b, id);
      probadas++;
    }
    console.log(`${P}, reloj ${modo}: ${probadas} fichas de la lista probadas`);
  }
  enMarcha = false;
  await ponerReloj(false);

  if (conGL) await probar3D();
  else await probarChips();
  await contexto.close();

  /* ── Cada válvula desde su botón de la lista ── */
  async function probarChips() {
  await abrirLista();
  const chips = nav.locator("section > ul > li > ul > li > button");
  const vistas = new Set();
  for (let i = 0; i < (await chips.count()); i++) {
    const c = chips.nth(i);
    const id = (await c.locator("span.font-mono").innerText()).trim();
    if (vistas.has(id)) continue;
    vistas.add(id);
    await c.click();
    const caja = page.locator(`[role=dialog][aria-label="Ficha de ${id}"]`);
    if (!(await hasta(() => caja.isVisible(), 3000))) { fallo(`${P}: la ficha de la válvula ${id} no se abre desde la lista`); continue; }
    cuenta.chips++;
    const g = caja.locator(`[role=group][aria-label="Abrir o cerrar ${id}"]`);
    if (await g.count()) {
      const estado = async () => (await g.locator("xpath=..").locator("div").first().innerText()).replace(/\s+/g, " ");
      const r = await pulsar(g.getByRole("button", { name: "Abrir", exact: true }), `${id} desde la lista «Abrir»`, async () => /abierta$/.test(await estado()), id === "HV-506" ? /vapor en la camisa/ : null);
      // El botón de la lista también dice si está abierta (texto, no solo color)
      if (r === "ok" && !(await hasta(async () => /abierta/.test(await c.innerText()), 2000))) fallo(`${P} ${id}: el botón de la lista no dice «abierta»`);
      await pulsar(g.getByRole("button", { name: "Cerrar", exact: true }), `${id} desde la lista «Cerrar»`, async () => /cerrada$/.test(await estado()));
    } else if (!(await caja.locator(`[role=radiogroup][aria-label="Modo de ${id}"]`).count())) fallo(`${P}: la ficha de ${id} no tiene mandos`);
  }
  marcaErrores("válvulas de la lista");
  console.log(`${P}: ${vistas.size} válvulas y reguladoras abiertas desde la lista`);
  await page.getByRole("button", { name: "Cerrar la ficha" }).click().catch(() => {});

  }

  /* ── La escena 3D: etiquetas y clic en el lienzo ── */
  async function probar3D() {
  await page.getByLabel("Todas las válvulas").check();
  await page.waitForTimeout(1500);
  const lienzo = page.locator("canvas").first();
  const caja3d = await lienzo.boundingBox();
  // Etiquetas de equipo (botones HTML sobre el lienzo)
  for (const id of ["R-501", "FN-551", "C-552", "P-531", "HV-511"]) {
    const et = page.locator("div[data-p] button").filter({ has: page.locator(`span:text-is("${id}")`) }).first();
    if (!(await et.count()) || !(await et.isVisible())) { log(`  ${P}: etiqueta 3D de ${id} no visible`); continue; }
    await et.click();
    if (!(await hasta(() => page.locator(`[role=dialog][aria-label="Ficha de ${id}"]`).isVisible(), 3000))) fallo(`${P}: la etiqueta 3D de ${id} no abre su ficha`);
    else cuenta.en3d++;
    await page.getByRole("button", { name: "Cerrar la ficha" }).click();
  }
  // Clic de verdad en el lienzo, en la punta de la línea guía de cada etiqueta de válvula (el volante en 3D)
  const puntas = await page.evaluate(() => {
    const r = [];
    document.querySelectorAll("div[data-p]").forEach((el) => {
      if (el.style.visibility !== "visible") return;
      const linea = el.querySelector(":scope > [data-linea]");
      const id = el.querySelector("button span.font-mono")?.textContent?.trim();
      if (!linea || linea.style.display === "none" || !id || !/^(HV|PCV|TV|FV)-/.test(id)) return;
      const b = linea.querySelector("span").getBoundingClientRect();
      r.push({ id, x: b.left + b.width / 2, y: b.top + b.height / 2 });
    });
    return r;
  });
  let pulsadas = 0;
  let aciertos = 0;
  const otras = [];
  for (const p of puntas) {
    if (pulsadas >= 12) break;
    if (p.x < caja3d.x + 10 || p.y < caja3d.y + 60 || p.x > caja3d.x + caja3d.width - 380 || p.y > caja3d.y + caja3d.height - 30) continue;
    pulsadas++;
    await page.mouse.move(p.x, p.y);
    await page.waitForTimeout(150);
    await page.mouse.click(p.x, p.y);
    const abierta = page.locator('[role=dialog][aria-label^="Ficha de "]');
    if (await hasta(() => abierta.isVisible(), 1500)) {
      const nombre = (await abierta.getAttribute("aria-label")).replace("Ficha de ", "");
      log(`  ${P}: clic 3D en ${p.id}: abre ${nombre}`);
      if (nombre === p.id) aciertos++;
      else otras.push(`${p.id} abre ${nombre}`);
      cuenta.en3d++;
      await page.getByRole("button", { name: "Cerrar la ficha" }).click();
    } else {
      fallo(`${P}: el clic 3D en ${p.id} no abre ninguna ficha`);
    }
  }
  // Desde la cámara de la vista algunas válvulas quedan detrás de otra pieza (la chapa de la entreplanta, el FN-551 o la
  // válvula de al lado): entonces se abre la ficha de lo que está delante, que es lo esperable. Lo que no puede pasar es
  // que un clic no abra nada o que casi ninguna se pueda pulsar.
  if (pulsadas >= 3 && aciertos < Math.ceil(pulsadas / 3)) fallo(`${P}: al pulsar las válvulas en el lienzo 3D solo ${aciertos} de ${pulsadas} abren su ficha`);
  console.log(`${P}: escena 3D, ${aciertos} de ${pulsadas} válvulas pulsadas en el lienzo abren su propia ficha${otras.length ? ` (las demás, lo que tienen delante desde esta cámara: ${otras.join(", ")})` : ""}`);

  /* ── Barra de tiempo ── */
  for (const v of ["×1", "×10", "×60", "×300"]) await pulsar(page.getByRole("radio", { name: v, exact: true }), `velocidad ${v}`, async () => (await page.getByRole("radio", { name: v, exact: true }).getAttribute("aria-checked")) === "true");
  const t0 = await hora();
  await ponerReloj(true);
  if (!(await hasta(async () => (await hora()) !== t0, 4000))) fallo(`${P}: con «Correr el tiempo» el reloj no avanza`);
  await ponerReloj(false);
  const t1 = await hora();
  await page.waitForTimeout(800);
  if ((await hora()) !== t1) fallo(`${P}: con «Pausar» el reloj sigue`);
  const evento = page.getByRole("button", { name: /Hasta el próximo evento|Corriendo…/ });
  await evento.click();
  if (!(await hasta(async () => /Hasta el próximo evento/.test(await evento.innerText()), 90000, 250))) fallo(`${P}: «Hasta el próximo evento» no termina en 90 s`);
  await entendido();
  marcaErrores("barra de tiempo");
  }
}

try {
  for (const producto of ["aas", "paracetamol"]) for (const conGL of [false, true]) await probarLote(producto, conGL);
} finally {
  await navegador.close();
  servidor.close();
}
console.log(`Pantalla: ${cuenta.fichas} fichas abiertas, ${cuenta.valvulas} mandos de válvula probados, ${cuenta.botones} pulsaciones (${cuenta.rechazos} rechazadas por su enclavamiento, ${cuenta.desactivados} botones desactivados), ${cuenta.chips} válvulas desde la lista, ${cuenta.en3d} piezas abiertas desde la escena 3D`);
if (fallos.length) {
  console.error(`${fallos.length} errores`);
  process.exit(1);
}
console.log("check:planta-ui OK");
