import type { Lesson } from "./types";
import { especificacionesYMetodos } from "./nivel10-especificaciones";
import { oosYOot } from "./nivel10-oos";
import { estabilidad } from "./nivel10-estabilidad";
import { certificadoDeAnalisis } from "./nivel10-liberacion";

export const nivel10: Lesson[] = [
  especificacionesYMetodos,
  {
    slug: "validacion-de-metodos",
    level: 10,
    order: 2,
    title: "Validación de métodos analíticos (ICH Q2)",
    titleEn: "Analytical method validation",
    minutes: 15,
    summary: "Cómo se demuestra que un método de laboratorio mide bien lo que dice medir.",
    body: `
Antes de usar un método propio para liberar lotes, hay que **validarlo**: demostrar con datos que sirve para su propósito. La guía es **ICH Q2(R2)** (del Consejo Internacional de Armonización, *International Council for Harmonisation*; y su compañera **ICH Q14** sobre el desarrollo de métodos).

### Características que se evalúan
| Característica | En inglés | Pregunta |
|---|---|---|
| Especificidad | *Specificity / selectivity* | ¿Mide solo lo que debe, sin interferencias de impurezas o disolventes? |
| Rango y respuesta (linealidad) | *Range, response (linearity)* | ¿La señal es proporcional a la concentración en el rango de trabajo? |
| Exactitud | *Accuracy* | ¿El resultado se acerca al valor verdadero? (se mide con recuperaciones) |
| Precisión: repetibilidad | *Repeatability* | ¿Da lo mismo repitiendo el mismo analista el mismo día? |
| Precisión intermedia | *Intermediate precision* | ¿Y con otro analista, otro día, otro equipo? |
| Límite de detección | *Detection limit (LOD)* | ¿Cuál es la cantidad más pequeña que detecta? |
| Límite de cuantificación | *Quantitation limit (LOQ)* | ¿Cuál es la cantidad más pequeña que mide con exactitud? |
| Robustez | *Robustness* | ¿Aguanta pequeños cambios (temperatura, pH de la fase móvil)? |

Ojo: en el laboratorio, **LOD** también significa *limit of detection*; en planta, *loss on drying*. El contexto lo aclara.

### Recuperación (*recovery*)
Para la exactitud se añade una cantidad conocida y se mide cuánto se recupera:

> recuperación (%) = cantidad encontrada / cantidad añadida × 100

### Métodos de farmacopea
No se validan por completo, pero sí se **verifican** en el laboratorio que los usa.

### Transferencia de métodos
Cuando un método pasa de un laboratorio a otro, se demuestra que el nuevo obtiene resultados equivalentes.
`,
    plant: `
Se añade 1,00 mg de una impureza a una muestra y el método encuentra 0,97 mg. Recuperación = 0,97 / 1,00 × 100 = **97 %**. Si el criterio es 90–110 %, cumple.
`,
    batchRecord: `
No aparece en la hoja de producción, pero todos los IPC (control en proceso, *in-process control*) y análisis que la acompañan se hacen con métodos validados o verificados.
`,
    terms: [
      { es: "Validación de métodos", en: "Method validation", def: "Demostración documentada de que un método analítico es adecuado." },
      { es: "Especificidad", en: "Specificity", def: "Capacidad de medir el analito sin interferencias." },
      { es: "Linealidad", en: "Linearity", def: "Proporcionalidad entre señal y concentración." },
      { es: "Recuperación", en: "Recovery", def: "Porcentaje de una cantidad añadida que el método encuentra." },
      { es: "Límite de cuantificación", en: "Limit of quantitation (LOQ)", def: "Menor cantidad que se mide con exactitud y precisión aceptables." },
      { es: "Robustez", en: "Robustness", def: "Capacidad del método de no verse afectado por pequeños cambios." },
    ],
    quiz: [
      {
        kind: "number",
        q: "Añades 2,00 mg y el método encuentra 1,96 mg. ¿Recuperación?",
        answer: 98,
        tolerance: 0.001,
        unit: "%",
        explain: "1,96 / 2,00 × 100 = 98 %.",
      },
      {
        kind: "choice",
        q: "¿Qué característica comprueba que el método no confunde el API (principio activo farmacéutico, *Active Pharmaceutical Ingredient*) con una impureza?",
        options: ["Linealidad","Especificidad","Robustez","Límite de detección"],
        answer: 1,
        explain: "Especificidad: medir solo lo que se quiere medir.",
      },
      {
        kind: "choice",
        q: "¿Qué característica comprueba que otro analista, otro día y con otro equipo obtiene resultados equivalentes?",
        options: ["Repetibilidad","Precisión intermedia","Especificidad del método","Robustez frente a cambios"],
        answer: 1,
        explain: "La repetibilidad es mismo analista y mismo día; la precisión intermedia añade esas variaciones dentro del laboratorio.",
      },
    ],
  },
  oosYOot,
  estabilidad,
  certificadoDeAnalisis,
];
