import type { Lesson } from "./types";

export const recuentoMicrobianoEndotoxinas: Lesson = {
  slug: "recuento-microbiano-endotoxinas",
  level: 9,
  order: 2,
  title: "Ensayos microbiológicos: recuento y endotoxinas",
  titleEn: "Microbial enumeration and endotoxin testing",
  minutes: 15,
  summary: "Cómo se cuentan los microorganismos de una muestra y cómo se miden las endotoxinas.",
  body: `
### Recuento microbiano (*microbial enumeration*, Ph. Eur. 2.6.12)
Se siembra la muestra en **medios de cultivo** (*culture media*) y se incuba. Cada microorganismo vivo forma una **colonia** visible. El resultado se expresa en **UFC/g** (unidades formadoras de colonias, *CFU*).

- **TAMC** (*Total Aerobic Microbial Count*): bacterias y hongos aerobios, en agar de soja y caseína (**TSA**), a 30–35 °C, 3–5 días.
- **TYMC** (*Total Yeasts and Moulds Count*): hongos, en agar **Sabouraud**, a 20–25 °C, 5–7 días.

Para sustancias de uso farmacéutico no estériles, la Farmacopea Europea fija criterios generales de aceptación; es de pago y aquí no los reproducimos: el límite de cada principio activo lo dice su especificación.

### Microorganismos específicos (Ph. Eur. 2.6.13)
Se buscan algunos que no deben estar, por ejemplo ***Escherichia coli***, ***Salmonella***, ***Pseudomonas aeruginosa*** o ***Staphylococcus aureus***, según el uso del producto.

### Endotoxinas: ensayo LAL (Ph. Eur. 2.6.14)
Usa un reactivo de la sangre del cangrejo herradura (***Limulus***) que reacciona con las endotoxinas (formando un gel, cambiando la turbidez o el color). El resultado se da en **UE/mg** (unidades de endotoxina). Existe una alternativa sin origen animal: el **factor C recombinante** (Ph. Eur. 2.6.32).

### Técnica aséptica (*aseptic technique*)
En el laboratorio de microbiología se trabaja en **cabinas de flujo laminar** o de seguridad biológica, con material estéril, para no contaminar la muestra.

### Primero, qué se aplica a tu planta
Casi todo lo que fabrica una planta de síntesis es un principio activo (*active pharmaceutical ingredient*, API) **no estéril**. ICH Q7 (del Consejo Internacional de Armonización, *International Council for Harmonisation*), la guía de buenas prácticas de fabricación de principios activos, dice (11.13) que si un API tiene especificación microbiológica hay que fijar y cumplir límites de acción para el recuento total y para los microorganismos indeseables (*objectionable organisms*), y lo mismo si tiene especificación de endotoxinas. Esos ensayos se hacen en cada lote (11.23).

ICH Q6A, la guía de especificaciones, explica que el ensayo y su límite dependen del API, de cómo se fabrica y del medicamento al que va: por ejemplo, endotoxinas para un API que acabará en un inyectable. Y admite no hacer ensayos microbiológicos si el desarrollo demostró que el producto no deja vivir ni crecer a los microbios.

El anexo 1 de las normas europeas (EudraLex, volumen 4) es para productos **estériles**. Un fabricante puede aplicar parte de sus principios a productos no estériles, documentando cuáles. Sus límites de monitorización, que verás más abajo, son de salas para estériles; los de una sala de un API no estéril los fija tu empresa.

### La monitorización ambiental
La **monitorización ambiental** (*environmental monitoring*) vigila los microbios del aire y de las superficies. Métodos que citan el anexo 1 (9.22) y la FDA (2004):

- **Placa de sedimentación** (*settle plate*): placa de 90 mm abierta que recoge lo que cae del aire. La FDA la considera semicuantitativa; el anexo 1 limita la exposición a 4 horas, para que el agar no se seque.
- **Muestreo activo de aire** (*active air sampling*): un aparato aspira un volumen conocido de aire sobre el agar. Da UFC/m³.
- **Placa de contacto** (*contact plate*, o RODAC, siglas inglesas de «detección y recuento replicado de organismos»): placa de 55 mm que se apoya en una superficie, un guante o la ropa.
- **Hisopo** (*swab*) y **huella de guante** (*glove print*, los cinco dedos sobre el agar).

**Cuenta del aire.** Se aspiran 500 L (0,5 m³) y crecen 45 colonias: 45 / 0,5 = 90 UFC/m³.

Límites de acción máximos del anexo 1 (tabla 6), para salas de estériles:

| Grado | Aire (UFC/m³) | Sedimentación, 90 mm (UFC/4 h) | Contacto, 55 mm (UFC/placa) | Guante (UFC/guante) |
|---|---|---|---|---|
| A | Sin crecimiento | Sin crecimiento | Sin crecimiento | Sin crecimiento |
| B | 10 | 5 | 5 | 5 |
| C | 100 | 50 | 25 | No se indica |
| D | 200 | 100 | 50 | No se indica |

Con 90 UFC/m³ se supera el límite de grado B, no el de C ni el de D. Además, el anexo 1 pide:

- **Alerta y acción** (9.9 a 9.13): la alerta avisa de una deriva; superar la acción obliga a investigar la causa raíz, valorar el impacto en el producto, incluidos los lotes fabricados entre el muestreo y el resultado, y corregir.
- **Tendencias** (9.11), con atención a los microbios que forman esporas y a los mohos, difíciles de controlar.
- **Identificar** (9.31): hasta especie en grados A y B; en C y D, por ejemplo al superar límites.
- **Que el muestreo no contamine** (9.8).
`,
  plant: `
Resultado de un lote: TAMC 50 UFC/g, TYMC < 10 UFC/g, E. coli ausente en 1 g. Especificación (valores de ejemplo): TAMC ≤ 1000, TYMC ≤ 100, E. coli ausente. El lote cumple.
`,
  batchRecord: `
Resultados microbiológicos en el CoA (certificado de análisis, *Certificate of Analysis*). Tardan días, por eso el lote puede esperar en cuarentena a estos resultados.
`,
  terms: [
    { es: "Unidad formadora de colonias", en: "Colony Forming Unit (CFU)", def: "Unidad que cuenta microorganismos vivos capaces de crecer." },
    { es: "Medio de cultivo", en: "Culture medium", def: "Preparado nutritivo para hacer crecer microorganismos." },
    { es: "Recuento total de aerobios", en: "Total Aerobic Microbial Count (TAMC)", def: "Recuento de bacterias y hongos aerobios." },
    { es: "Ensayo LAL", en: "Limulus Amebocyte Lysate test", def: "Ensayo de endotoxinas con reactivo de cangrejo herradura." },
    { es: "Cabina de flujo laminar", en: "Laminar airflow cabinet", def: "Cabina con aire filtrado para trabajar sin contaminar." },
    { es: "Placa de sedimentación", en: "Settle plate", def: "Placa de agar que se deja abierta un tiempo definido para recoger los microbios que caen del aire." },
    { es: "Placa de contacto", en: "Contact plate (RODAC)", def: "Placa de agar que se apoya en una superficie, guante o prenda para recoger sus microbios." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿En qué unidades se da un recuento microbiano de un sólido?",
      options: ["mg/mL","UFC/g","ppm","%"],
      answer: 1,
      explain: "Unidades formadoras de colonias por gramo.",
    },
    {
      kind: "choice",
      q: "¿Qué detecta el ensayo LAL?",
      options: ["Agua","Endotoxinas","Disolventes","Metales"],
      answer: 1,
      explain: "Es el ensayo clásico de endotoxinas bacterianas.",
    },
    {
      kind: "number",
      q: "¿Cuántas UFC/g son 10³ UFC/g?",
      answer: 1000,
      tolerance: 0.001,
      unit: "UFC/g",
      explain: "10³ = 1000 UFC/g.",
    },
    {
      kind: "number",
      q: "Un muestreador activo aspira 250 L de aire de una sala y en la placa crecen 7 colonias. ¿Cuántas UFC/m³ son?",
      answer: 28,
      tolerance: 0.01,
      unit: "UFC/m³",
      explain: "250 L son 0,25 m³; 7 / 0,25 = 28 UFC/m³.",
    },
    {
      kind: "choice",
      q: "Una placa de sedimentación de 90 mm, expuesta 4 horas en una sala de grado C de productos estériles, da 62 UFC. Según el anexo 1, ¿qué procede?",
      options: ["Investigar la causa y valorar el impacto en los lotes fabricados entretanto","Nada: el límite de acción de grado C para esa placa es de 100 UFC","Repetir la placa y quedarse con la que dé menos colonias de las dos","Solo anotarlo, porque las placas de sedimentación no tienen límite"],
      answer: 0,
      explain: "El límite de acción de grado C es 50 UFC por placa en 4 horas; al superarlo se investiga la causa raíz, se valora el impacto en el producto, incluidos los lotes entre muestreo y resultado, y se toman acciones correctoras.",
    },
  ],
};
