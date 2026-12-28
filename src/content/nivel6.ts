import type { Lesson } from "./types";
import { volumetriasAcidoBase } from "./nivel6-valoraciones";
import { gravimetria } from "./nivel6-gravimetria";
import { karlFischer } from "./nivel6-kf";
import { calculoYExpresionDeResultados } from "./nivel6-calculo";

export const nivel6: Lesson[] = [
  volumetriasAcidoBase,
  {
    slug: "volumetrias-redox-complexometria",
    level: 6,
    order: 2,
    title: "Volumetrías redox y complexometría",
    titleEn: "Redox and complexometric titrations",
    minutes: 12,
    summary: "Otras valoraciones frecuentes: con oxidantes, con yodo y con EDTA para metales.",
    body: `
### Volumetrías redox
Se basan en una reacción de **oxidación-reducción**.
- **Permanganometría**: con permanganato potásico (KMnO₄), que es morado y se decolora al reaccionar: hace de su propio indicador.
- **Yodimetría** (*iodimetry*): se valora directamente con una disolución de **yodo**. **Yodometría** (*iodometry*): la muestra libera yodo a partir de yoduro, y ese yodo se valora con **tiosulfato**. En las dos se usa **almidón** como indicador (azul oscuro con yodo).
- Ejemplo de uso: medir la riqueza de agua oxigenada o de un oxidante usado en planta.

### Complexometría
Se valoran **iones metálicos** (calcio, magnesio, zinc…) con **EDTA**, que los "atrapa" formando un complejo 1:1. Se usa un indicador metalocrómico (por ejemplo, negro de eriocromo T) y un **tampón** de pH.

Aplicación típica: **dureza del agua** (calcio y magnesio).

### Valoraciones en medio no acuoso
Muchos API (principios activos farmacéuticos, *Active Pharmaceutical Ingredient*) son bases débiles poco solubles en agua. Se valoran con **ácido perclórico en ácido acético** (método de muchas monografías de farmacopea), con detección potenciométrica.

### Valoraciones de precipitación
Con **nitrato de plata** para medir cloruros (por ejemplo, el contenido de cloruro de un clorhidrato).
`,
    plant: `
Dureza del agua de una torre de refrigeración: 100 mL de muestra gastan 12,5 mL de EDTA 0,0100 M. Si todo fuera calcio (M = 40,08): 0,0100 × 0,0125 × 40,08 × 1000 / 0,100 = **50,1 mg/L** de Ca.
`,
    batchRecord: `
Análisis de servicios (agua, salmueras) y de materias primas con métodos de farmacopea.
`,
    terms: [
      { es: "Permanganometría", en: "Permanganometry", def: "Valoración redox con permanganato potásico." },
      { es: "Yodometría", en: "Iodometry", def: "Valoración redox en la que la muestra libera yodo y ese yodo se valora con tiosulfato. Si se valora directamente con yodo se llama yodimetría." },
      { es: "Complexometría", en: "Complexometric titration", def: "Valoración de metales con un agente complejante como el EDTA." },
      { es: "EDTA", en: "EDTA", def: "Ácido etilendiaminotetraacético, forma complejos 1:1 con muchos metales." },
      { es: "Dureza del agua", en: "Water hardness", def: "Contenido de calcio y magnesio del agua." },
      { es: "Valoración no acuosa", en: "Non-aqueous titration", def: "Valoración en disolventes distintos del agua, típica de bases débiles." },
    ],
    quiz: [
      {
        kind: "choice",
        q: "¿Qué se mide habitualmente con EDTA?",
        options: ["El pH de la muestra","Iones metálicos como calcio y magnesio","El agua de la muestra, como el Karl Fischer","Los disolventes residuales"],
        answer: 1,
        explain: "El EDTA forma complejos con los metales; se usa para la dureza del agua.",
      },
      {
        kind: "choice",
        q: "¿Qué indicador se usa en yodometría?",
        options: ["Fenolftaleína","Almidón","Naranja de metilo","Ninguno"],
        answer: 1,
        explain: "El almidón da un color azul intenso con el yodo.",
      },
      {
        kind: "choice",
        q: "¿Con qué se valora el cloruro de un clorhidrato?",
        options: ["Con EDTA, como el calcio y el magnesio","Con nitrato de plata (precipitación)","Con permanganato en medio ácido","Almidón"],
        answer: 1,
        explain: "El ion plata forma cloruro de plata insoluble con el cloruro.",
      },
    ],
  },
  gravimetria,
  karlFischer,
  calculoYExpresionDeResultados,
];
