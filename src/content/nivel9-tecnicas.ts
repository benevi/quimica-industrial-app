import type { Lesson } from "./types";

export const tecnicasMicrobiologicasAFondo: Lesson = {
  slug: "tecnicas-microbiologicas-a-fondo",
  level: 9,
  order: 3,
  title: "Esterilizar en el laboratorio de microbiología",
  titleEn: "Sterilisation in the microbiology laboratory",
  minutes: 15,
  summary: "Qué significa esterilizar, cómo trabaja un autoclave con vapor a presión, qué miden los valores D, z y F0, cuándo se esteriliza por filtración y cómo se comprueba un ciclo con bioindicadores y cintas.",
  body: `
En «Microorganismos y contaminación» viste qué son bacterias, hongos y esporas; en «Ensayos microbiológicos: recuento y endotoxinas», las unidades formadoras de colonias (UFC), los controles, las endotoxinas y la monitorización de salas. Aquí entramos en el laboratorio de microbiología y vemos sus herramientas: con qué se mira, dónde se siembra, cómo se esteriliza, cómo se protege el analista y cómo se pone nombre y número a lo que crece.

Te importa porque tu muestra de torta húmeda acaba allí, porque tus frascos estériles salen a menudo de su autoclave y porque, si aparece un microbio en tu lote, la investigación empieza con un microscopio y una placa.

### Esterilizar: qué significa
**Esterilización** (*sterilisation*) es el tratamiento que mata todos los organismos vivos, esporas incluidas (NTP 807). La desinfección, en cambio, no asegura la muerte de las esporas.

La guía de esterilización de la Agencia Europea de Medicamentos (EMA, EMA/CHMP/CVMP/QWP/850374/2015) explica que la muerte de los microbios es exponencial: siempre queda alguna probabilidad de que sobreviva uno. Por eso estéril se define con un **nivel de garantía de esterilidad** (*sterility assurance level*, SAL) de 10⁻⁶ o menos: como mucho una unidad no estéril por cada millón. Y la esterilidad **no se puede asegurar analizando**: se asegura con un proceso diseñado, validado y controlado.

### El autoclave: vapor a presión
El **autoclave** (*autoclave*) esteriliza con vapor de agua a presión (NTP 807): para tener vapor por encima de unos 100 °C hay que subir la presión. Según las tablas del NIST (instituto nacional de metrología de Estados Unidos, *National Institute of Standards and Technology*), el vapor saturado está a 121 °C con 2,05 bar absolutos (unos 1,04 bar por encima de la presión atmosférica) y a 134 °C con 3,04 bar absolutos.

La condición de referencia de la Farmacopea Europea, que recoge la EMA, es **121 °C durante al menos 15 minutos** en todas las unidades. Lo que importa:

- **Quitar el aire.** El aire aísla y el vapor no llega a la carga (FDA, guía de procesado aséptico de 2004). El anexo 1 de las normas europeas de fabricación (8.61) pide una prueba de eliminación de aire, normalmente diaria, y (8.60) una prueba de fugas, normalmente semanal, si el ciclo tiene vacío.
- **Carga seca al sacarla** y envases enteros (anexo 1, 8.56 y 8.57).
- **Registro de cada ciclo** con temperatura y tiempo; vigilar solo la presión no basta (OMS, TRS 961, 4.3.5).

### D, z y F0: cuánto mata un ciclo
- **Valor D** (*D-value*): tiempo que reduce los microbios vivos al 10 % (anexo 1, glosario). Cada D, una décima parte.
- **Valor z** (*z-value*): cuántos grados hay que subir para que el valor D se divida entre diez (anexo 1).
- **F0** (*F0 value*): letalidad de un ciclo de vapor expresada en minutos equivalentes a 121 °C, con z = 10 °C (EMA). La EMA pide un F0 de al menos 8 minutos.

**Ejercicio resuelto 3.** Un bioindicador lleva 10⁵ esporas con D a 121 °C de 1,5 minutos (valores de la tabla de la FDA para indicadores de vapor).

1. Reducciones en 15 minutos: 15 / 1,5 = 10.
2. Supervivientes esperados: 10⁵ × 10⁻¹⁰ = 10⁻⁵, es decir, una espora viva por cada cien mil bioindicadores.

**Y el F0.** Con z = 10 °C, cada 10 °C de diferencia multiplican o dividen el efecto por diez. Un minuto a 131 °C vale 10 minutos a 121 °C. Un minuto a 115 °C vale 10 elevado a (115 − 121)/10, es decir, 0,25 minutos. Veinte minutos a 115 °C dan 20 × 0,25 = **5 minutos de F0**: no llegan a los 8 que pide la EMA.

### Filtración esterilizante
Lo que no aguanta calor se filtra. El anexo 1 (8.79) pide un filtro estéril de grado esterilizante, con poro nominal de **0,22 µm como máximo**, validado. Para validarlo se reta con *Brevundimonas diminuta*, una bacteria muy pequeña, con al menos 10⁷ por cm² de filtro (FDA 2004; EMA). Con 10 cm² de filtro (valor de ejemplo), 10⁷ × 10 = 10⁸ bacterias, y el filtrado debe salir estéril.

Además, la EMA pide comprobar la **integridad** del filtro antes de usarlo y, siempre, justo después, y una carga microbiana de no más de 10 UFC por 100 mL antes de filtrar. Recuerda de «Microorganismos y contaminación» que el filtro no retiene endotoxinas. Y el anexo 1 (8.71) es claro: la luz ultravioleta **no** es un método de esterilización.

### Bioindicadores y cintas
Un **bioindicador** (*biological indicator*, BI) es una población conocida de microbios, normalmente esporas, sobre un soporte, que se mete en la carga para comprobar que el ciclo mata (anexo 1 y EMA). La FDA (guía de 2007 sobre bioindicadores) recomienda:

| Proceso | Espora |
|---|---|
| Vapor | *Geobacillus stearothermophilus* |
| Calor seco | *Bacillus atrophaeus* |
| Óxido de etileno | *Bacillus atrophaeus* |
| Peróxido de hidrógeno | *Geobacillus stearothermophilus* |

Tras el ciclo se incuba: si no crece, las esporas murieron. El anexo 1 (8.42 y 8.43) pide un **control positivo** (un bioindicador sin esterilizar, que debe crecer), verificar la población de cada lote nuevo y evitar que sus esporas contaminen otras cosas.

La **cinta indicadora** (*autoclave tape*) cambia de color con el calor. Solo dice que el paquete **pasó** por el autoclave, no que esté estéril (anexo 1, 8.44; OMS, 4.3.5.4).
`,
  plant: `
Martes, 07:30. Marta, operadora de turno de mañana, prepara el muestreo microbiológico del lote ficticio LQ-2207 en la descarga de la centrífuga CF-612. Del armario saca el kit estéril MK-05: bolsa cerrada, fecha de esterilización y caducidad vigentes y la cinta del autoclave virada. Sabe que la cinta solo dice que pasó por el autoclave, así que revisa también que la bolsa no esté rota. Anota el lote del kit en la hoja.

A las 07:52 toma la torta, cierra el frasco y lo lleva al laboratorio de microbiología, donde lo recibe Óscar, el analista.

Cuatro días después aparecen en el recuento colonias que no esperaban (valores de ejemplo). Óscar las aísla por estría en una placa nueva hasta tener un cultivo puro, hace una tinción de Gram y ve bacilos grampositivos. Una tinción de esporas del mismo cultivo muestra esporas. Las pruebas de identificación apuntan a un *Bacillus*.

Calidad abre una investigación. Con la hoja de Marta en la mano, ven que el kit era correcto y que la muestra llegó a tiempo. La monitorización de la sala de descarga SD-61 de esa semana muestra un *Bacillus* parecido en una placa de contacto del suelo, junto a la puerta.

Mientras tanto, el autoclave AC-03 del laboratorio pasa su prueba diaria de eliminación de aire. En la validación anual, Óscar coloca bioindicadores de *Geobacillus stearothermophilus* junto a las sondas de temperatura en los puntos más fríos de la carga, más uno sin esterilizar como control positivo. El control crece; los de la carga, no.
`,
  batchRecord: `
En la hoja de producción (*batch record*) del lote, en los pasos de muestreo microbiológico, verás y anotarás:

- **Material estéril usado**: código y lote del kit o del frasco, fecha de esterilización o caducidad, integridad del envase y, si la hoja lo pide, que el indicador de esterilización ha virado.
- **Muestra**: punto o equipo, cantidad, fecha, hora y firma, con verificación de una segunda persona si el paso es crítico.
- **Entrega al laboratorio**: hora, persona que la recibe y condiciones de conservación hasta entonces.
- **Incidencias**: envase abierto o caído, kit caducado, derrame de una muestra, a quién se avisó y qué se hizo.
- **Estado del lote**: en cuarentena hasta tener los resultados microbiológicos.

En el registro del laboratorio, que no rellenas tú pero que puede consultarse en una investigación, constan el ciclo de autoclave con su número único, temperatura y tiempo (anexo 1, 8.45), los lotes de medios y los resultados de identificación.
`,
  terms: [
    { es: "Objetivo de inmersión", en: "Oil immersion objective", def: "Lente de 95 a 100 aumentos que trabaja con una gota de aceite entre ella y el portaobjetos para ver bacterias." },
    { es: "Tinción de Gram", en: "Gram stain", def: "Tinción diferencial que separa las bacterias en grampositivas (azul violáceo) y gramnegativas (rosa) según su pared." },
    { es: "Medio selectivo", en: "Selective medium", def: "Medio de cultivo con una sustancia que frena a unos microorganismos y deja crecer a otros." },
    { es: "Medio diferencial", en: "Differential medium", def: "Medio en el que distintos microorganismos crecen con un aspecto diferente, por ejemplo de otro color." },
    { es: "Nivel de garantía de esterilidad", en: "Sterility assurance level (SAL)", def: "Probabilidad de que sobreviva un microorganismo en una unidad tras esterilizar; estéril es 10⁻⁶ o menos." },
    { es: "Valor D", en: "D-value", def: "Tiempo o dosis de esterilización que reduce los microorganismos vivos al 10 %." },
    { es: "F0", en: "F0 value", def: "Letalidad de un ciclo de vapor expresada en minutos equivalentes a 121 °C con z = 10 °C." },
    { es: "Bioindicador", en: "Biological indicator", def: "Población conocida de microorganismos, normalmente esporas, que se pone en la carga para comprobar que el ciclo los mata." },
  ],
  quiz: [
    {
      kind: "number",
      q: "Un bioindicador lleva 10⁶ esporas con un valor D de 2 minutos a 121 °C. ¿Cuántas reducciones decimales (logaritmos) consigue una exposición de 12 minutos a 121 °C?",
      answer: 6,
      tolerance: 0.01,
      unit: "log",
      explain: "Cada D reduce a la décima parte: 12 / 2 = 6 reducciones, de 10⁶ a 10⁰, es decir, una espora viva esperada.",
    },
    {
      kind: "choice",
      q: "Un paquete de muestreadores sale del autoclave con la cinta indicadora virada, pero la bolsa tiene un corte. ¿Qué haces?",
      options: ["Lo uso, porque la cinta virada demuestra que el contenido está estéril","Corto la parte rota de la bolsa y uso los muestreadores del otro extremo","Lo uso si lo desinfecto antes con alcohol, porque así recupera la esterilidad","No lo uso y aviso: la cinta solo indica que pasó por el autoclave"],
      answer: 3,
      explain: "El anexo 1 (8.44) dice que estos indicadores solo muestran que hubo proceso, no que el contenido sea estéril; con el envase roto ya no está protegido.",
    },
    {
      kind: "choice",
      q: "Un ciclo de vapor para un líquido se queda 20 minutos a 115 °C. ¿Cumple el F0 mínimo de 8 minutos de la EMA? (z = 10 °C)",
      options: ["Sí, porque cualquier ciclo de más de 15 minutos equivale a 121 °C","Sí, porque 20 minutos a 115 °C dan unos 20 minutos de F0","No, porque cada minuto a 115 °C vale 0,25 minutos: unos 5 minutos de F0","No, porque por debajo de 121 °C el vapor no mata ningún microorganismo"],
      answer: 2,
      explain: "Un minuto a 115 °C vale 10 elevado a (115 − 121)/10 = 0,25 minutos a 121 °C; 20 × 0,25 = 5 minutos, menos de 8.",
    },
  ],
};
