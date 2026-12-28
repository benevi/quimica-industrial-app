// Exporta a glTF lo opaco de la escena 3D del simulador (tal como la dibuja el navegador), para precalcular en Blender
// la luz del suelo y de la entreplanta (hornear_luz.py). Necesita la app en marcha (npm run dev) y Playwright.
//
//   node scripts/blender/exportar-escena.mjs /tmp/escena.glb [http://localhost:3000]
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

// Playwright puede estar instalado aparte (global): se busca también en NODE_PATH
const cargar = createRequire(join(process.cwd(), "noop.js"));
const { chromium } = cargar("playwright");

(async () => {
  const salida = process.argv[2] || "/tmp/escena.glb";
  const base = process.argv[3] || "http://localhost:3000";
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(`${base}/simulador?hornear`, { waitUntil: "networkidle", timeout: 180000 });
  await p.getByRole("button", { name: "Empezar el lote" }).click();
  await p.waitForFunction(() => typeof window.__plantaExportar === "function", null, { timeout: 120000 });
  await p.waitForTimeout(8000); // que lleguen los modelos de Blender
  const b64 = await p.evaluate(() => window.__plantaExportar());
  writeFileSync(salida, Buffer.from(b64, "base64"));
  console.log(`${salida}: ${(b64.length * 0.75 / 1e6).toFixed(1)} MB`);
  await b.close();
})();
