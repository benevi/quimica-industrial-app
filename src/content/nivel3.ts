import type { Lesson } from "./types";
import { carbonoYFormulas } from "./nivel3-organica";
import { gruposFuncionales } from "./nivel3-grupos";
import { reaccionesEnApi } from "./nivel2-reacciones";
import { polimerosAFondo } from "./nivel3-polimeros";
import { disolventesOrganicos } from "./nivel3-disolventes";
import { polimorfismoYSales } from "./nivel3-polimorfismo";
import { impurezasIch } from "./nivel3-impurezas";

export const nivel3: Lesson[] = [
  carbonoYFormulas,
  gruposFuncionales,
  reaccionesEnApi,
  polimerosAFondo,
  disolventesOrganicos,
  {
    slug: "isomeros-y-quiralidad",
    level: 3,
    order: 6,
    title: "Isómeros y quiralidad",
    titleEn: "Isomers and chirality",
    minutes: 15,
    summary: "Moléculas con la misma fórmula pero distinta forma, y por qué esa diferencia puede ser vital en un fármaco.",
    body: `
### Isómeros (*isomers*)
Moléculas con la **misma fórmula molecular** pero distinta estructura. Tienen propiedades distintas.
- **Isómeros estructurales** (*constitutional isomers*): los átomos se unen en distinto orden. Ejemplo: etanol (CH₃CH₂OH) y dimetiléter (CH₃OCH₃), ambos C₂H₆O. Uno es líquido a temperatura ambiente; el otro, un gas.
- **Estereoisómeros** (*stereoisomers*): mismos enlaces, distinta disposición en el espacio.

### Quiralidad (*chirality*)
Una molécula es **quiral** cuando no se puede superponer con su imagen en el espejo, como tus manos. Suele ocurrir cuando un carbono está unido a **cuatro grupos distintos** (*centro quiral* o *estereocentro*).

Las dos formas espejo se llaman **enantiómeros** (*enantiomers*) y se nombran **R** y **S**. Tienen el mismo punto de fusión y la misma solubilidad, pero:
- Giran la luz polarizada en sentidos opuestos (**rotación óptica**, *optical rotation*).
- En el cuerpo pueden tener efectos muy distintos, porque las proteínas también son quirales.

### Por qué importa en farmacia
El caso histórico es la **talidomida** (años 50–60), un fármaco que se usaba como mezcla de sus dos enantiómeros y que causó malformaciones graves. Los dos enantiómeros de un fármaco pueden tener efectos distintos en el cuerpo; por eso hoy las autoridades exigen estudiar y controlar cada enantiómero.

Hoy muchos API (principios activos farmacéuticos, *Active Pharmaceutical Ingredient*) se fabrican como **un solo enantiómero** y el otro se trata como una **impureza** con su propio límite.

### Términos que verás
- **Racemato** (*racemate*): mezcla 50:50 de los dos enantiómeros. No gira la luz.
- **Exceso enantiomérico** (*enantiomeric excess, ee*): ee (%) = (mayor − menor) / (mayor + menor) × 100.
- **Diastereómeros** (*diastereomers*): estereoisómeros que no son imagen especular (moléculas con dos o más centros quirales). Sí tienen propiedades físicas distintas, y por eso se pueden separar por cristalización.
- **Resolución** (*resolution*): separar un racemato, por ejemplo formando una sal con un ácido quiral y cristalizando uno de los diastereómeros.

### Cómo se controla
- **Rotación óptica** con polarímetro (Ph. Eur. 2.2.7).
- **HPLC quiral** (*chiral HPLC*; HPLC es la cromatografía de líquidos de alta resolución): columna especial que separa enantiómeros y da el % de cada uno.
`,
    plant: `
En un proceso ficticio, el intermedio racémico se trata con ácido (R)-mandélico en isopropanol. Cristaliza la sal del enantiómero deseado y el otro queda en las aguas madres. El IPC (control en proceso, *in-process control*) pide **ee ≥ 99,0 %** por HPLC quiral antes de seguir.
`,
    batchRecord: `
- IPC "Pureza enantiomérica / ee por HPLC quiral".
- En la especificación del API: "Enantiómero (S): ≤ 0,15 %" o "Rotación óptica específica: entre +x° y +y°".
`,
    terms: [
      { es: "Isómero", en: "Isomer", def: "Molécula con la misma fórmula que otra pero distinta estructura." },
      { es: "Quiral", en: "Chiral", def: "Que no se puede superponer con su imagen especular." },
      { es: "Enantiómero", en: "Enantiomer", def: "Cada una de las dos formas espejo de una molécula quiral (R o S)." },
      { es: "Racemato", en: "Racemate", def: "Mezcla al 50 % de los dos enantiómeros." },
      { es: "Exceso enantiomérico", en: "Enantiomeric excess (ee)", def: "Cuánto predomina un enantiómero sobre el otro, en %." },
      { es: "Diastereómero", en: "Diastereomer", def: "Estereoisómero que no es imagen especular; tiene propiedades físicas distintas." },
      { es: "Rotación óptica", en: "Optical rotation", def: "Giro que produce una sustancia quiral sobre la luz polarizada." },
      { es: "Resolución", en: "Chiral resolution", def: "Separación de los enantiómeros de un racemato." },
    ],
    quiz: [
      {
        kind: "number",
        q: "Un lote contiene 98 % del enantiómero R y 2 % del S. ¿Cuál es el exceso enantiomérico?",
        answer: 96,
        tolerance: 0.001,
        unit: "%",
        explain: "ee = (98 − 2) / (98 + 2) × 100 = 96 %.",
      },
      {
        kind: "choice",
        q: "Dos enantiómeros tienen…",
        options: ["Distinto punto de fusión y distinta solubilidad en agua, como dos compuestos diferentes","Distinta fórmula molecular, aunque tengan los mismos átomos unidos de otra forma","Las mismas propiedades físicas, pero giran la luz al revés y pueden actuar distinto","Siempre el mismo efecto farmacológico"],
        answer: 2,
        explain: "Los enantiómeros solo se distinguen ante otra cosa quiral: luz polarizada, columnas quirales o proteínas del cuerpo.",
      },
      {
        kind: "choice",
        q: "¿Qué técnica da el porcentaje de cada enantiómero?",
        options: ["Karl Fischer","HPLC quiral","Pérdida por desecación","pH"],
        answer: 1,
        explain: "La HPLC con columna quiral separa los enantiómeros y los cuantifica.",
      },
    ],
  },
  polimorfismoYSales,
  impurezasIch,
];
