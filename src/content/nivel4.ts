import type { Lesson } from "./types";
import { materialYSeguridadLaboratorio } from "./nivel4-seguridad";
import { balanzasYPesada } from "./nivel4-balanzas";
import { metrologiaCalibracion } from "./nivel4-metrologia";
import { reactivosPatronesSoluciones } from "./nivel4-patrones";
import { buenasPracticasLaboratorio } from "./nivel4-bpl";

export const nivel4: Lesson[] = [
  materialYSeguridadLaboratorio,
  balanzasYPesada,
  {
    slug: "material-volumetrico",
    level: 4,
    order: 3,
    title: "Material volumétrico y cómo medir volúmenes",
    titleEn: "Volumetric glassware",
    minutes: 12,
    summary: "Clases de material, enrase y menisco, y por qué no todo lo que tiene rayas mide igual de bien.",
    body: `
### Clases
- **Clase A**: tolerancia pequeña, para análisis. Lleva marcada la clase y su tolerancia.
- **Clase B**: tolerancia aproximadamente el doble, para usos menos exigentes.

### "In" y "Ex" (TC y TD)
- **In / TC** (*to contain*): contiene el volumen indicado. Ejemplo: matraz aforado.
- **Ex / TD** (*to deliver*): vierte el volumen indicado. Ejemplo: pipeta aforada (la gotita que queda en la punta **no** se sopla, salvo que lo indique).

### El menisco y el enrase
Los líquidos forman una curva en la superficie, el **menisco** (*meniscus*). Se enrasa con la **parte baja del menisco** tocando la marca, con los ojos **a la altura de la marca**. Mirar desde arriba o desde abajo da un error llamado **paralaje** (*parallax error*).

### Temperatura
El material está calibrado a **20 °C**. Las disoluciones calientes ocupan más volumen: se enrasa a temperatura ambiente.

### Micropipetas
Para volúmenes de microlitros (µL). Se usan con puntas desechables, se ajusta el volumen y se calibran periódicamente.

### Precisión de cada uno (de más a menos)
Pipeta aforada y matraz aforado > bureta > pipeta graduada > probeta > vaso de precipitados.
`,
    plant: `
En el laboratorio de planta preparas NaOH 1 M en un matraz aforado de 1 L. La disolución de NaOH en agua desprende calor: esperas a que se enfríe antes de enrasar. Si enrasaras en caliente, al enfriarse habría menos de 1 L y la concentración sería mayor.
`,
    batchRecord: `
- Identificación del material volumétrico usado (en análisis).
- Temperatura de las disoluciones si el método lo pide.
`,
    terms: [
      { es: "Menisco", en: "Meniscus", def: "Curva de la superficie de un líquido en un tubo." },
      { es: "Enrasar", en: "Make up to the mark", def: "Llevar el líquido justo hasta la marca de aforo." },
      { es: "Error de paralaje", en: "Parallax error", def: "Error al leer una escala desde un ángulo incorrecto." },
      { es: "Para contener / para verter", en: "To contain (TC, In) / to deliver (TD, Ex)", def: "Indica si el volumen marcado es el contenido o el que se vierte." },
      { es: "Micropipeta", en: "Micropipette", def: "Pipeta para volúmenes de microlitros con puntas desechables." },
    ],
    quiz: [
      {
        kind: "choice",
        q: "¿Cómo se lee correctamente el volumen en un matraz aforado?",
        options: ["Con la parte alta del menisco en la marca, que es la que se ve mejor desde arriba","Con la parte baja del menisco en la marca y los ojos a su altura","Desde arriba, mirando que el líquido toque la marca por todo el cuello","Da igual"],
        answer: 1,
        explain: "Así se evita el error de paralaje.",
      },
      {
        kind: "choice",
        q: "¿Qué material es menos preciso para medir volumen?",
        options: ["Pipeta aforada de 10 mL","Bureta de 50 mL","Matraz aforado de 100 mL","Vaso de precipitados"],
        answer: 3,
        explain: "Las marcas de un vaso de precipitados son solo orientativas.",
      },
      {
        kind: "choice",
        q: "Una pipeta aforada marcada «Ex» o «TD»…",
        options: ["Contiene el volumen indicado; hay que soplar la última gota de la punta","Vierte el volumen indicado; la gota de la punta no se sopla","Mide cualquier volumen entre cero y la marca, como una graduada","Solo sirve para agua"],
        answer: 1,
        explain: "TD (to deliver) está calibrada para lo que vierte; la gota residual ya está tenida en cuenta.",
      },
    ],
  },
  metrologiaCalibracion,
  reactivosPatronesSoluciones,
  buenasPracticasLaboratorio,
];
