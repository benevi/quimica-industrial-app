import type { Lesson } from "./types";
import { tomaDeMuestras } from "./nivel5-muestreo";
import { conservacionYCustodia } from "./nivel5-custodia";

export const nivel5: Lesson[] = [
  tomaDeMuestras,
  conservacionYCustodia,
  {
    slug: "preparacion-de-la-muestra",
    level: 5,
    order: 3,
    title: "Preparación de la muestra en el laboratorio",
    titleEn: "Sample preparation",
    minutes: 12,
    summary: "Lo que se hace a la muestra antes de medirla: homogeneizar, pesar, disolver, diluir y filtrar.",
    body: `
Casi ningún instrumento analiza la muestra "tal cual". Antes hay que **prepararla**:

1. **Homogeneizar**: mezclar la muestra para que la porción que se pesa sea representativa (los sólidos pueden tener grumos o separarse por tamaño).
2. **Reducir** la cantidad: por **cuarteo** (*quartering*) o con divisores de muestra, si hay mucha.
3. **Pesar** con exactitud (balanza analítica).
4. **Disolver** en el disolvente del método (el *diluyente*).
5. **Diluir** hasta la concentración que el instrumento mide bien.
6. **Filtrar** (filtros de jeringa de 0,45 o 0,2 µm) para quitar partículas que dañarían el HPLC (cromatografía de líquidos de alta resolución, *high-performance liquid chromatography*).
7. Otras: secar, moler, extraer, digerir con ácido (para metales), derivatizar.

### Factor de dilución
Si tomas 1 mL y lo llevas a 50 mL, el factor de dilución es **50**. Si haces dos diluciones seguidas, los factores se **multiplican**:

> 1 mL enrasado a 10 mL (×10) y luego 1 mL enrasado a 100 mL (×100): factor total = **1000**

Al calcular el resultado, la concentración medida se multiplica por el factor de dilución.
`,
    plant: `
El método de HPLC dice: "Pesar 50 mg de muestra en matraz de 50 mL, disolver y enrasar con diluyente. Tomar 5 mL y llevar a 50 mL." Factor de la segunda dilución: 10. La concentración final es 0,1 mg/mL.
`,
    batchRecord: `
En el registro analítico: pesadas, volúmenes de cada matraz y pipeta, diluyente y su lote, y filtro usado.
`,
    terms: [
      { es: "Homogeneizar", en: "Homogenize", def: "Mezclar para que toda la muestra sea igual." },
      { es: "Cuarteo", en: "Quartering / coning and quartering", def: "Método para reducir una muestra sólida dividiéndola en cuatro." },
      { es: "Diluyente", en: "Diluent", def: "Disolvente indicado en el método para preparar la muestra." },
      { es: "Factor de dilución", en: "Dilution factor", def: "Número de veces que se ha diluido una muestra." },
      { es: "Filtro de jeringa", en: "Syringe filter", def: "Filtro pequeño para quitar partículas antes de inyectar en el equipo." },
    ],
    quiz: [
      {
        kind: "number",
        q: "Tomas 2 mL y los llevas a 100 mL. ¿Cuál es el factor de dilución?",
        answer: 50,
        tolerance: 0.001,
        unit: "",
        explain: "100 / 2 = 50.",
      },
      {
        kind: "number",
        q: "Pesas 50 mg en 50 mL y luego diluyes 5 mL a 50 mL. ¿Concentración final en mg/mL?",
        answer: 0.1,
        tolerance: 0.001,
        unit: "mg/mL",
        explain: "50 mg / 50 mL = 1 mg/mL; luego ÷10 = 0,1 mg/mL.",
      },
      {
        kind: "number",
        q: "Diluyes 1 mL a 25 mL y después 2 mL de esa disolución a 100 mL. ¿Cuál es el factor de dilución total?",
        answer: 1250,
        tolerance: 0.001,
        unit: "",
        explain: "Primera dilución ×25, segunda ×50 (100 / 2): 25 × 50 = 1250.",
      },
    ],
  },
];
