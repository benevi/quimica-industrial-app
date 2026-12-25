// Saca a JSON las medidas de la planta de vidrio que necesita el script de Blender (planta_vidrio.py), para que los
// modelos caigan exactamente donde los espera el código. Uso: node scripts/blender/datos.mjs > /tmp/datos.json
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../src", import.meta.url));
const jiti = createJiti(import.meta.url, { alias: { "@": root } });
const D = await jiti.import(root + "/components/sim/planta/escena/disposicion.ts");
const perfilTapa = [];
for (let i = 0; i <= 24; i++) {
  const r = (D.R.r * i) / 24;
  perfilTapa.push([r, D.yTapaEn(r)]);
}
console.log(JSON.stringify({ R: D.R, yTapa: D.yTapa, EQ: D.EQ, bocas: D.BOCAS_TAPA, perfilTapa, yEntreplanta: D.Y_ENTREPLANTA, E521: D.E521 }, null, 1));
