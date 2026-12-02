// Escribe out/_headers (cabeceras de seguridad para Netlify) tras `EXPORTAR=1 next build` de la edición completa.
import { createJiti } from "jiti";
import { existsSync, writeFileSync } from "node:fs";

const out = new URL("../out/", import.meta.url);
if (!existsSync(new URL("index.html", out))) {
  console.error("No está out/: ejecuta antes la exportación (npm run export:completa).");
  process.exit(1);
}
// La política se calcula al cargar next.config.ts: en producción, sin eval ni websockets del modo desarrollo
process.env.NODE_ENV = "production";
const { cabeceras } = await createJiti(import.meta.url).import(new URL("../next.config.ts", import.meta.url).pathname);
const lineas = ["/*", ...cabeceras().map((h) => `  ${h.key}: ${h.value}`)];
writeFileSync(new URL("_headers", out), lineas.join("\n") + "\n");
console.log("out/_headers escrito.");
