import type { Lesson } from "./types";

export const cromatografiaPrincipios: Lesson = {
  slug: "cromatografia-principios",
  level: 7,
  order: 2,
  title: "Cromatografía: cómo se separan las mezclas",
  titleEn: "Chromatography principles",
  minutes: 15,
  summary: "La técnica estrella del control de calidad: separar cada componente de una mezcla para medirlo.",
  body: `
### La idea
Imagina una carrera por un pasillo con obstáculos pegajosos. Unos corredores se pegan más y llegan tarde; otros apenas se pegan y llegan antes. La **cromatografía** separa los componentes de una mezcla igual:

- **Fase móvil** (*mobile phase*): el líquido o gas que avanza y arrastra la muestra.
- **Fase estacionaria** (*stationary phase*): el material fijo (dentro de una **columna**) al que los componentes se "pegan" más o menos.

Cada componente sale de la columna en un momento distinto: su **tiempo de retención** (*retention time, tR*).

### El cromatograma
El detector dibuja una línea con un **pico** (*peak*) por cada componente:
- La **posición** (tiempo de retención) dice **qué** es (comparando con un patrón).
- El **área** del pico dice **cuánto** hay.

### Tipos
- **Capa fina** (TLC, *thin-layer chromatography*): sobre una placa; rápida y barata, a veces para controles en proceso (IPC).
- **Líquida de alta resolución** (HPLC, *high-performance liquid chromatography*, o UHPLC, *ultra-high performance liquid chromatography*, a presión aún más alta; UPLC es el nombre comercial de un fabricante para esta técnica): la más usada para pureza y contenido.
- **De gases** (GC): para sustancias volátiles, como los disolventes.

### Calidad de la separación
- **Resolución** (*resolution, Rs*): cuánto se separan dos picos. Rs ≥ 1,5 suele significar separación completa hasta la línea base.
- **Factor de cola** (*tailing factor*): si el pico es simétrico. Un pico con mucha cola mide peor.
- **Platos teóricos** (*theoretical plates, N*): eficiencia de la columna.

Estos parámetros se comprueban en la **idoneidad del sistema** antes de cada análisis.

### El cromatograma, pieza a pieza
El detector, a la salida de la columna, mide lo que sale y lo dibuja frente al tiempo: es el **cromatograma** (*chromatogram*).

| Parte | Qué es | Qué te dice |
|---|---|---|
| **Línea base** (*baseline*) | La línea casi plana cuando solo sale fase móvil | El «cero» del detector; si sube, baja u ondula, algo no va bien |
| **Ruido** (*noise*) | Pequeñas oscilaciones de la línea base | Pone el límite a lo pequeño que se puede ver |
| **Pico** (*peak*) | La «montaña» que aparece cuando sale una sustancia | Que ahí ha salido algo |
| **Tiempo de retención** (*retention time*, tR) | Tiempo desde la inyección hasta la cima del pico | **Qué** es, comparándolo con un patrón |
| **Tiempo muerto** (*dead time*, t0) | Tiempo que tarda en salir algo que no se retiene nada | Lo que tarda la fase móvil en recorrer la columna |
| **Altura** (*peak height*) | Distancia de la línea base a la cima | Cantidad, pero se usa menos |
| **Área** (*peak area*) | Superficie entre el pico y la línea base | **Cuánto** hay |

Dos ideas clave:

1. **La identidad sale del tiempo.** Si el patrón sale a 6,00 minutos y tu muestra tiene un pico a 6,00 minutos en las mismas condiciones, muy probablemente es tu producto. Solo «muy probablemente»: dos sustancias pueden salir a la vez, y por eso el método se valida.
2. **La cantidad sale del área.** El manual de la FDA lo resume así: las áreas y las alturas suelen ser proporcionales a la cantidad que sale; se usan sobre todo las áreas, que pueden ser menos exactas si un pico interfiere con otro.

El tiempo muerto es el paseante que no entra en ninguna tienda; la FDA lo ve como una pequeña perturbación de la línea base, el frente de disolvente. Restándolo al tiempo de retención obtienes el **tiempo de retención corregido** (*adjusted retention time*, t′R = tR − t0): el tiempo que la sustancia ha pasado «dentro de las tiendas».

Las impurezas se nombran a menudo por su **tiempo de retención relativo** (*relative retention time*, RRT): su tiempo entre el del producto. Una impureza a 5,22 min con el producto a 6,00 min tiene un RRT de 5,22 / 6,00 = 0,87.

### La idoneidad del sistema
Estas cuentas se juntan en la **prueba de idoneidad del sistema** (*system suitability test*, SST). Las buenas prácticas de la Organización Mundial de la Salud (OMS) para laboratorios de control de calidad la definen como una prueba que se hace **antes de empezar el análisis**, y se repite a lo largo de la serie, para asegurar que el procedimiento cumple los criterios fijados en su validación. ICH Q2(R2) (del Consejo Internacional de Armonización, *International Council for Harmonisation*) dice que forma parte del propio procedimiento y se fija durante su desarrollo.

¿Por qué cada vez? La validación demostró que el método funciona, no que funcione hoy en este equipo, como las comprobaciones previas de un reactor ya cualificado. Una idoneidad típica comprueba, con el patrón:

| Criterio | Qué vigila |
|---|---|
| Resolución entre los dos picos más difíciles | Que la separación sigue siendo buena |
| Factor de cola | Que el pico se puede integrar bien |
| Platos teóricos | Que la columna no se ha estropeado |
| RSD de las inyecciones repetidas | Que inyector, bomba y detector son estables |

Los límites los fija cada método. ICH Q2(R2) dice que, en separaciones críticas, la especificidad (*specificity*) se puede demostrar con la resolución entre los dos componentes que salen más cerca.

**Si no cumple, no hay resultado.** La guía de la FDA sobre resultados fuera de especificación (OOS, revisión de mayo de 2022) dice que un sistema que no cumple la idoneidad no debe usarse. Si las inyecciones de control muestran que el equipo fallaba, los datos del periodo sospechoso se identifican y no se usan, y se busca la causa antes de decidir qué datos se aprovechan. El valor de tu lote no se informa: se corrige y se repite según el procedimiento.

Está prohibido inyectar la muestra del lote «de prueba» para ver qué sale: la guía de integridad de datos de la FDA lo llama **analizar hasta que cumpla** (*testing into compliance*).

### De áreas a resultados: normalización
Para las **impurezas** se usa a menudo la **normalización de áreas** (*area normalisation*): cada pico se divide entre la suma de todos.

> % de un pico = Área del pico / Suma de todas las áreas × 100

Ejemplo (valores de ejemplo): impureza A 2150, impureza B 860, KR-7 1508700, impureza C 1290. Suma: 1513000.

- Impureza A: 2150 / 1513000 × 100 = **0,14 %**
- Impureza B: 860 / 1513000 × 100 = **0,06 %**
- Impureza C: 1290 / 1513000 × 100 = **0,09 %**
- Total de impurezas: 4300 / 1513000 × 100 = **0,28 %**

Esta cuenta supone que todas las sustancias dan la misma señal por gramo y que todas salen y se ven.
`,
  plant: `
El IPC de fin de reacción por HPLC muestra dos picos grandes: el material de partida a 4,2 min y el producto a 6,8 min. El laboratorio calcula cuánto material de partida queda a partir de las áreas.
`,
  batchRecord: `
Resultados IPC expresados en "% área" del material de partida o de impurezas.
`,
  terms: [
    { es: "Cromatografía", en: "Chromatography", def: "Técnica de separación de los componentes de una mezcla." },
    { es: "Fase móvil", en: "Mobile phase", def: "Líquido o gas que arrastra la muestra por la columna." },
    { es: "Fase estacionaria", en: "Stationary phase", def: "Material fijo de la columna que retiene los componentes." },
    { es: "Tiempo de retención", en: "Retention time (tR)", def: "Tiempo que tarda un componente en salir de la columna." },
    { es: "Cromatograma", en: "Chromatogram", def: "Gráfico con un pico por cada componente separado." },
    { es: "Resolución", en: "Resolution (Rs)", def: "Grado de separación entre dos picos." },
    { es: "Factor de cola", en: "Tailing factor", def: "Medida de la simetría de un pico." },
    { es: "Tiempo muerto", en: "Dead time (t0)", def: "Tiempo que tarda en salir de la columna algo que no se retiene nada." },
    { es: "Platos teóricos", en: "Theoretical plates (N)", def: "Medida de la eficiencia de la columna: cuanto mayor, más estrechos salen los picos." },
    { es: "Idoneidad del sistema", en: "System suitability test (SST)", def: "Comprobación hecha antes y durante cada análisis de que el sistema cumple los criterios del método; si no cumple, los datos no se usan." },
    { es: "Normalización de áreas", en: "Area normalisation", def: "Expresar cada pico como porcentaje de la suma de las áreas de todos los picos." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "En un cromatograma, ¿qué indica el área de un pico?",
      options: ["Qué sustancia es","Cuánta cantidad hay","Cuánto tarda en salir","La presión"],
      answer: 1,
      explain: "El tiempo de retención identifica; el área cuantifica.",
    },
    {
      kind: "choice",
      q: "¿Qué valor de resolución suele indicar dos picos separados por completo?",
      options: ["0,5","1,0","1,5 o más","No existe ese parámetro"],
      answer: 2,
      explain: "Con Rs ≥ 1,5 los picos vuelven a la línea base entre ellos.",
    },
    {
      kind: "choice",
      q: "Dos picos salen a 5,1 y 5,2 min solapados (Rs = 0,8). ¿Qué problema hay?",
      options: ["Ninguno: basta con que el software integre cada pico por separado","No están separados: sus áreas no son fiables y no se cumple la idoneidad","Que el tiempo de retención es demasiado corto y hay que alargar el análisis","La muestra está seca"],
      answer: 1,
      explain: "Con Rs < 1,5 los picos se pisan y cada área incluye parte del otro.",
    },
    {
      kind: "number",
      q: "Un cromatograma tiene cuatro picos con áreas 3460 (impureza X), 1210, 1198500 (producto) y 2330. ¿Qué porcentaje es la impureza X por normalización de áreas?",
      answer: 0.29,
      tolerance: 0.03,
      unit: "%",
      explain: "Suma = 3460 + 1210 + 1198500 + 2330 = 1205500. Impureza X = 3460 / 1205500 × 100 = 0,29 %.",
    },
    {
      kind: "choice",
      q: "El método pide una RSD de las inyecciones del patrón de 2,0 % como máximo y sale 2,6 %. La muestra de tu lote ya está en la secuencia. ¿Qué pasa con su resultado?",
      options: ["Se informa igual, porque la diferencia con el límite es pequeña","Se informa, pero con una nota que diga que el equipo variaba","No se usa: se busca la causa y se repite según el procedimiento","Se inyecta antes la muestra del lote para ver si sale bien"],
      answer: 2,
      explain: "Si la idoneidad no cumple, el sistema no debe usarse y los datos de ese periodo no valen (guía OOS de la FDA). Inyectar la muestra «de prueba» sería analizar hasta que cumpla.",
    },
  ],
};
