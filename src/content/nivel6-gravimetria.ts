import type { Lesson } from "./types";

export const gravimetria: Lesson = {
  slug: "gravimetria",
  level: 6,
  order: 3,
  title: "Gravimetría: analizar pesando",
  titleEn: "Gravimetric analysis",
  minutes: 12,
  summary: "Ensayos en los que el resultado sale de pesar antes y después: residuo de calcinación, pérdida por secado.",
  body: `
En la **gravimetría** el resultado se obtiene **pesando**. Es sencilla pero muy exacta si se trabaja bien.

### Pesada a masa constante
Se calienta, se enfría en desecador y se pesa; se repite hasta que dos pesadas seguidas apenas difieren (según la farmacopea, normalmente **≤ 0,5 mg**). Así se asegura que ya no se pierde más.

### Pérdida por secado (*loss on drying, LOD*)
Se seca la muestra en estufa (por ejemplo 105 °C) o a vacío y se mide cuánto peso pierde:

> LOD (%) = (masa inicial − masa final) / masa inicial × 100

Mide **todo lo volátil**: agua y disolventes.

### Residuo de calcinación o cenizas sulfatadas (*residue on ignition, sulphated ash*)
Se quema la muestra con ácido sulfúrico en un crisol a unos 600 °C en la **mufla**. Lo orgánico desaparece y queda el residuo inorgánico (sales, metales). En un API (principio activo farmacéutico, *Active Pharmaceutical Ingredient*) orgánico debe ser muy bajo (por ejemplo ≤ 0,1 %).

### Gravimetría por precipitación
Se hace precipitar la sustancia como un compuesto insoluble, se filtra, se seca y se pesa. Hoy es menos habitual, pero es la base del método.

### Residuo de ignición o cenizas sulfatadas en un principio activo
Un principio activo típico es una molécula orgánica, hecha sobre todo de carbono, hidrógeno, oxígeno y nitrógeno. Al quemarse, esos átomos se van como gases. Lo que **no se quema** se queda en el crisol: la parte **inorgánica** (*inorganic*). Por ejemplo:

- **Sales**: sal común que se forma al neutralizar, sulfatos, carbonatos.
- **Restos de catalizador**: metales como el paladio o el níquel que se usan en hidrogenaciones.
- **Sílice** de un coadyuvante de filtración o del desgaste de algún material.
- **Metales** que vienen de los equipos o de las materias primas.

El ensayo, en grandes líneas (cada detalle lo fija el método oficial):

1. Se lleva el crisol vacío a peso constante y se anota su tara.
2. Se pesa en él la muestra con exactitud.
3. Se humedece con un poco de **ácido sulfúrico** y se calienta suave, en vitrina, hasta que dejan de salir humos y la materia orgánica se ha carbonizado.
4. Se calcina en la **mufla** (*muffle furnace*), un horno eléctrico cerrado. En el ejemplo de esta lección, a 600 °C (valor de ejemplo: la temperatura la fija el método).
5. Se enfría en desecador y se pesa; se repite hasta peso constante.

**¿Por qué ácido sulfúrico?** Sin él, lo que queda depende de la forma de cada resto: un cloruro, un carbonato o un óxido pesan distinto y algunos cambian con el calor. El ácido los convierte en **sulfatos**, una sola forma química estable a la temperatura del ensayo, y así el resultado es repetible. Lo que pesas no es la sal original sino su sulfato. Por ejemplo, la sal común se convierte en sulfato de sodio: 2 NaCl + H₂SO₄ da Na₂SO₄ + 2 HCl. Como 2 × 58,44 = 116,88 g de NaCl dan 142,04 g de Na₂SO₄, cada miligramo de sal común deja 142,04 / 116,88 = 1,22 mg de ceniza.

### La cuenta del residuo, con tres pasos
Valores de ejemplo, con la tara de la tabla anterior:

| Pesada | Masa (g) |
|---|---|
| Crisol vacío a peso constante | 28,4515 |
| Crisol con muestra | 30,4527 |
| Crisol con residuo, tras calcinar a peso constante | 28,4534 |

**Cuenta 1. Residuo en porcentaje.**

1. Masa de muestra: 30,4527 − 28,4515 = 2,0012 g.
2. Masa del residuo: 28,4534 − 28,4515 = 0,0019 g (1,9 mg).
3. Residuo: 0,0019 / 2,0012 × 100 = **0,095 %**.

**Cuenta 2. Comparación con un límite de ejemplo.** Si la especificación del producto dijera «no más del 0,1 %» (valor de ejemplo), 0,095 % **cumple**, pero por poco. Con 1,5 g de muestra, ese mismo límite equivale a un residuo máximo de 1,5 × 0,001 = 0,0015 g, es decir, 1,5 mg.

**Cuenta 3. Qué masa de muestra hace falta.** El residuo tiene que ser lo bastante grande para que la balanza lo pese con exactitud: según ICH Q4B, típicamente 1 mg. Si el límite es 0,1 %, ¿cuánta muestra hace falta para que una muestra justo en el límite deje 1 mg?

1. 0,1 % es 0,001 en tanto por uno.
2. Masa de muestra = residuo deseado / fracción = 0,001 g / 0,001 = **1 g**.

Con un límite de 0,05 % harían falta 2 g. Por eso el laboratorio pide muestra suficiente: con poca, el residuo es del tamaño del error de la pesada (recuerda el peso mínimo de «Balanzas y cómo pesar bien»).
`,
  plant: `
LOD de un producto húmedo: crisol + muestra antes = 25,4310 g; crisol vacío = 23,4310 g (muestra = 2,0000 g). Después de secar: 25,4150 g.

Pérdida = 25,4310 − 25,4150 = 0,0160 g; LOD = 0,0160 / 2,0000 × 100 = **0,80 %**.
`,
  batchRecord: `
LOD como IPC (control en proceso, *in-process control*) de fin de secado; residuo de calcinación en el análisis final del API.
`,
  terms: [
    { es: "Gravimetría", en: "Gravimetric analysis", def: "Análisis basado en medir masas." },
    { es: "Masa constante", en: "Constant mass / constant weight", def: "Cuando dos pesadas seguidas apenas difieren tras secar o calcinar." },
    { es: "Crisol", en: "Crucible", def: "Recipiente resistente al calor para secar o calcinar muestras." },
    { es: "Residuo de calcinación / cenizas sulfatadas", en: "Residue on ignition / sulphated ash", def: "Residuo inorgánico que queda al quemar la muestra." },
    { es: "Peso constante", en: "Constant weight / constant mass", def: "Situación en la que dos pesadas seguidas, tras calentar y enfriar, no difieren más que el valor fijado por el método." },
    { es: "Desecador", en: "Desiccator", def: "Recipiente cerrado con desecante donde se enfrían los crisoles sin que cojan humedad." },
    { es: "Mufla", en: "Muffle furnace", def: "Horno eléctrico cerrado que alcanza cientos de grados para calcinar muestras." },
    { es: "Calcinar", en: "To ignite", def: "Calentar a temperatura muy alta hasta quemar toda la materia orgánica." },
    { es: "Cenizas sulfatadas / residuo de ignición", en: "Sulphated ash / residue on ignition", def: "Residuo inorgánico que queda tras tratar la muestra con ácido sulfúrico y calcinarla, expresado en porcentaje." },
  ],
  quiz: [
    {
      kind: "number",
      q: "Una muestra de 1,5000 g pierde 0,0120 g al secarla. ¿LOD en %?",
      answer: 0.8,
      tolerance: 0.001,
      unit: "%",
      explain: "0,0120 / 1,5000 × 100 = 0,80 %.",
    },
    {
      kind: "choice",
      q: "¿Qué mide la pérdida por secado (LOD)?",
      options: ["Solo el agua, como el Karl Fischer","Todo lo volátil: agua y disolventes","Las cenizas que quedan al calcinar","La pureza"],
      answer: 1,
      explain: "Mide todo lo que se evapora en las condiciones del ensayo. Para agua sola se usa Karl Fischer.",
    },
    {
      kind: "choice",
      q: "¿Qué significa llevar una muestra «a masa constante»?",
      options: ["Secarla durante el tiempo fijo del método, sin abrir la estufa, y pesarla una sola vez al sacarla","Secar, enfriar y pesar hasta que dos pesadas seguidas difieran muy poco (≤ 0,5 mg)","Pesar siempre la misma cantidad de muestra para que los resultados se puedan comparar","Usar siempre la misma balanza"],
      answer: 1,
      explain: "Así se asegura que ya no queda nada por evaporar o calcinar.",
    },
    {
      kind: "number",
      q: "Crisol vacío a peso constante: 25,1204 g. Crisol con muestra: 27,1220 g. Crisol con residuo tras calcinar: 25,1236 g. ¿Cuál es el residuo de ignición en %?",
      answer: 0.16,
      tolerance: 0.01,
      unit: "%",
      explain: "Muestra: 27,1220 − 25,1204 = 2,0016 g. Residuo: 25,1236 − 25,1204 = 0,0032 g. Porcentaje: 0,0032 / 2,0016 × 100 = 0,16 %.",
    },
    {
      kind: "number",
      q: "El límite de cenizas es 0,1 % y se pesan 1,5 g de muestra. ¿Cuál es el residuo máximo, en miligramos, para que el lote cumpla?",
      answer: 1.5,
      tolerance: 0.01,
      unit: "mg",
      explain: "1,5 g × 0,001 = 0,0015 g = 1,5 mg.",
    },
    {
      kind: "number",
      q: "El límite de cenizas sulfatadas es 0,05 % y quieres que una muestra justo en el límite deje 1 mg de residuo. ¿Cuántos gramos de muestra necesitas?",
      answer: 2,
      tolerance: 0.01,
      unit: "g",
      explain: "0,05 % es 0,0005. Masa = 0,001 g / 0,0005 = 2 g.",
    },
    {
      kind: "choice",
      q: "Llega el resultado de tu lote: cenizas sulfatadas fuera de especificación. Recuerdas que la torta se agrietó durante el lavado en la centrífuga. ¿Qué haces?",
      options: ["Tomo otra muestra del saco del lote y la llevo al laboratorio a repetir","Informo a mi responsable y aporto lo que anoté del lavado en la hoja","Corrijo en la hoja el volumen de lavado para que cuadre con el resultado","No digo nada: el resultado es cosa del laboratorio y no de la planta"],
      answer: 1,
      explain: "ICH Q7 pide investigar todo resultado fuera de especificación según un procedimiento; repetir por iniciativa propia o tocar la hoja no se hace. Tu anotación del lavado es un dato clave.",
    },
    {
      kind: "choice",
      q: "¿Por qué se humedece la muestra con ácido sulfúrico antes de calcinarla en el ensayo de cenizas sulfatadas?",
      options: ["Para convertir los restos inorgánicos en sulfatos, una forma única y estable","Para que la muestra se queme más deprisa y el ensayo dure menos horas","Para disolver el crisol y que el residuo se pueda pesar sin su tara","Para eliminar los metales del catalizador y que no cuenten en el residuo"],
      answer: 0,
      explain: "Cloruros, carbonatos u óxidos pesan distinto y algunos cambian con el calor; al pasarlos todos a sulfatos el resultado es repetible. Por eso se llaman cenizas sulfatadas.",
    },
  ],
};
