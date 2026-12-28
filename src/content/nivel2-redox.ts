import type { Lesson } from "./types";

export const oxidacionReduccion: Lesson = {
  slug: "oxidacion-reduccion",
  level: 2,
  order: 8,
  title: "Oxidación y reducción",
  titleEn: "Oxidation and reduction (redox)",
  minutes: 33,
  summary: "Qué significa de verdad oxidarse y reducirse, cómo se calculan los números de oxidación, cómo se ajusta una reacción contando electrones, cuánto hidrógeno se desprende o se consume, por qué una hidrogenación y un oxidante piden tantas precauciones y por qué se corroe el acero.",
  body: `
### La idea
- **Oxidación** (*oxidation*): una sustancia **pierde electrones** (en orgánica, a menudo gana oxígeno o pierde hidrógeno).
- **Reducción** (*reduction*): una sustancia **gana electrones** (en orgánica, a menudo gana hidrógeno o pierde oxígeno).

Siempre van juntas: lo que uno pierde, otro lo gana. Por eso se llaman **redox**.
- El **oxidante** (*oxidizing agent*) se reduce.
- El **reductor** (*reducing agent*) se oxida.

### Ejemplos en planta
| Tipo | Reactivo | Riesgo principal |
|---|---|---|
| Hidrogenación (reducción) | H₂ + catalizador Pd/C | H₂ muy inflamable; el catalizador seco con disolvente, y sobre todo el usado, cargado de hidrógeno, puede **inflamarse solo** (pirofórico) |
| Reducción con hidruros | NaBH₄, LiAlH₄ | Desprenden **H₂** con agua o ácidos |
| Oxidación | Peróxido de hidrógeno (agua oxigenada) | Libera oxígeno y calor; puede descomponerse de forma violenta |
| Oxidación | Hipoclorito sódico (lejía) | **Con ácidos libera cloro, un gas tóxico** (frase EUH031 de su etiqueta). Nunca se mezcla con ácidos ni con sus residuos |

### Reglas de seguridad
- Los oxidantes **nunca** se mezclan con disolventes o materia orgánica fuera del procedimiento.
- El catalizador de Pd/C se maneja **húmedo** y bajo nitrógeno.
- Las hidrogenaciones se hacen en reactores preparados para presión, con inertización antes y después.

---

**A fondo.** Arriba viste la idea en una tabla. Aquí vas a reconocer quién se oxida, hacer las cuentas y entender cada precaución de la hoja.

### Parte 1. Perder y ganar electrones
Las reacciones solo tocan los electrones de la corteza del átomo («Átomos y tabla periódica»). Una reacción **redox** (*redox reaction*) es aquella en la que unos electrones pasan de una sustancia a otra.

- **Oxidación** (*oxidation*): una sustancia **pierde** electrones.
- **Reducción** (*reduction*): una sustancia **gana** electrones.

Para recordarlo: al ganar electrones, que son negativos, la carga **se reduce**.

**Por qué siempre van juntas.** Un electrón no desaparece: si uno lo suelta, otro lo recoge, como en un pago. No hay oxidación sin reducción.

**Agente oxidante y agente reductor.** Los nombres confunden, así que despacio:

- El **agente oxidante** (*oxidising agent*) es el que **oxida a otro**: le quita electrones. Al quedárselos, **él se reduce**.
- El **agente reductor** (*reducing agent*) es el que **reduce a otro**: le da electrones. Al darlos, **él se oxida**.

Como un ladrón: deja a la víctima sin cartera (la oxida) y él sale ganando (se reduce).

**Las ideas antiguas, que siguen siendo útiles.** Antes de conocer los electrones se llamaba oxidación a **ganar oxígeno**, como el hierro que se cubre de herrumbre, y reducción a **perder oxígeno** o **ganar hidrógeno**. En química orgánica se sigue pensando así:

| Si una molécula... | Es una... | Ejemplo |
|---|---|---|
| Gana oxígeno o pierde hidrógeno | Oxidación | Un alcohol que pasa a ácido |
| Gana hidrógeno o pierde oxígeno | Reducción | Una hidrogenación |

Las dos ideas dicen lo mismo: el oxígeno atrae mucho los electrones y el hidrógeno los cede, así que un carbono que gana oxígeno «pierde» parte de sus electrones.

### Parte 2. Números de oxidación
Para saber quién pierde y quién gana se usa el **número de oxidación** (*oxidation number*, también *oxidation state*): una carga ficticia que se asigna a cada átomo como si los electrones de cada enlace se los quedara entero el átomo que más los atrae. Es contabilidad, no una carga real, pero funciona.

**Reglas sencillas**, en este orden:

1. Un elemento sin combinar (Fe, Zn, H₂, O₂, Cl₂) vale **0**.
2. Un ion de un solo átomo vale su carga: Na⁺ es +1; Cl⁻, −1. El sodio y el potasio valen +1 en sus compuestos.
3. El **hidrógeno** suele valer **+1** (en los hidruros metálicos, como el NaH, −1).
4. El **oxígeno** suele valer **−2** (en los peróxidos, como el H₂O₂, −1).
5. Todos suman **0** en una molécula neutra, o la carga del ion si es un ion.

**Seis ejemplos resueltos.**

| Sustancia | Cuenta | Resultado |
|---|---|---|
| Agua, H₂O | 2 × (+1) + O = 0 | O = −2, H = +1 |
| Peróxido de hidrógeno, H₂O₂ | 2 × (+1) + 2 × O = 0 | O = −1 (por eso es especial) |
| Cloruro de sodio, NaCl | +1 + Cl = 0 | Cl = −1 |
| Ácido sulfúrico, H₂SO₄ | 2 × (+1) + S + 4 × (−2) = 0 | S = +6 |
| Permanganato de potasio, KMnO₄ | +1 + Mn + 4 × (−2) = 0 | Mn = +7 |
| Metanol, CH₃OH | C + 4 × (+1) + (−2) = 0 | C = −2 |

El oxígeno del agua oxigenada está a medio camino: puede bajar a −2 (formando agua), y por eso oxida, o subir a 0 (oxígeno gas) al descomponerse. El manganeso a +7 está en su valor más alto y tiende a ganar electrones: el permanganato es un oxidante fuerte.

**El carbono que se oxida paso a paso.** Compara el carbono del metanol con el de sus «descendientes» al oxidarse:

| Sustancia | Fórmula | Número de oxidación del carbono |
|---|---|---|
| Metanol (alcohol) | CH₃OH | −2 |
| Formaldehído | CH₂O | 0 |
| Ácido fórmico (ácido) | HCOOH | +2 (cuenta: C + 2 × (+1) + 2 × (−2) = 0) |
| Dióxido de carbono | CO₂ | +4 |

Cada paso gana oxígeno o pierde hidrógeno, y el número del carbono sube de 2 en 2: de alcohol a ácido, el carbono se ha oxidado. El CO₂ es el final del camino; la combustión de un disolvente es una oxidación muy rápida que acaba ahí.

### Parte 3. Ajustar una reacción contando electrones
En «Ecuaciones químicas y estequiometría» se ajustaba contando átomos. En una redox se cuadran también **los electrones: los perdidos tienen que ser los ganados**. El método:

1. Escribe los números de oxidación y busca los que cambian.
2. Cuenta cuántos electrones pierde el que se oxida y cuántos gana el que se reduce.
3. Multiplica para que los dos números sean iguales (el mínimo común múltiplo).
4. Termina de ajustar los demás átomos y comprueba.

**Ejemplo 1. Hierro con cloro.** Fe + Cl₂ da FeCl₃.

- Hierro: de 0 a +3, **pierde 3**: se oxida; es el reductor.
- Cloro: de 0 a −1; el Cl₂ tiene dos átomos, así que **gana 2**: se reduce; es el oxidante.
- Mínimo común múltiplo de 3 y 2: 6. Hacen falta 2 Fe (6 perdidos) y 3 Cl₂ (6 ganados).

> 2 Fe + 3 Cl₂ da 2 FeCl₃

Comprobación: 2 Fe y 6 Cl a cada lado.

**Ejemplo 2. Cinc con ácido clorhídrico.** Zn + HCl da ZnCl₂ y H₂.

- Cinc: de 0 a +2, **pierde 2**: se oxida.
- Hidrógeno: de +1 en el HCl a 0 en el H₂; una molécula de H₂ necesita dos, así que **gana 2**.
- El cloro sigue a −1: solo acompaña.

> Zn + 2 HCl da ZnCl₂ + H₂

El oxidante es el ion H⁺ del ácido. Por eso la ficha de datos de seguridad del ácido clorhídrico de la app dice que con metales desprende hidrógeno, y lleva la frase H290 «Puede ser corrosivo para los metales». Con el hierro del acero al carbono: Fe + 2 HCl da FeCl₂ + H₂.

### Parte 4. Cuánto hidrógeno sale de un metal
De «El mol: contar moléculas pesando» se usan dos cosas: moles = masa / masa molar, y un mol de gas ideal ocupa unos 22,4 L a 0 °C y 1 atmósfera. Masas atómicas redondeadas: Fe 55,85; Zn 65,4.

**Cuenta: 1 kg de virutas de hierro que caen en un depósito de ácido clorhídrico** (valor de ejemplo).

1. Moles de hierro: 1000 / 55,85 = **17,9 mol**; la ecuación da 1 H₂ por Fe: 17,9 mol de H₂.
2. Volumen a 0 °C y 1 atm: 17,9 × 22,4 = **401 L**, unos 0,40 m³ (a 20 °C, unos 431 L).
3. Masa: 17,9 × 2 = unos 36 g.

Treinta y seis gramos que ocupan cuatrocientos litros y, como verás, arden con una chispa diminuta. Por eso la ficha de la app manda guardar el ácido clorhídrico en plástico, acero ebonitado o vidrio, nunca en metal.

### Parte 6. Oxidaciones y oxidantes
Un **oxidante** arranca electrones con fuerza. Los habituales:

| Oxidante | Fórmula | Qué dice el CLP |
|---|---|---|
| Peróxido de hidrógeno (agua oxigenada) | H₂O₂ | Concentrado (70 % o más): líquido comburente de categoría 1, H271. Del 50 % al 70 %: categoría 2, H272 |
| Permanganato de potasio | KMnO₄ | Sólido comburente de categoría 2, H272 |
| Hipoclorito de sodio (lejía) | NaClO | Corrosivo, H314; con un 5 % o más de cloro activo, EUH031 (con ácidos libera un gas tóxico) |
| Oxígeno | O₂ | Gas comburente, H270 |

Textos oficiales: H271 «Puede provocar un incendio o una explosión; muy comburente»; H272 «Puede agravar un incendio; comburente»; H270 «Puede provocar o agravar un incendio; comburente». Pictograma: llama sobre un círculo. **Comburente** (*oxidiser*), según el CLP, es lo que, sin ser necesariamente combustible, puede provocar o favorecer la combustión de otros materiales, por lo general al desprender oxígeno.

**Por qué un oxidante junto a un combustible es peligroso.** El fuego necesita combustible, comburente y una fuente de ignición. El aire trae el comburente diluido, con un 21 % de oxígeno; un oxidante concentrado lo pone **dentro de la propia mezcla**. La NTP 630 del INSST lo muestra con el oxígeno: por encima del 25 % la mayoría de los materiales pueden arder, incluso de forma explosiva, y los aceites y grasas son especialmente peligrosos.

**Incompatibilidades.** Algunas de la NTP 479 del INSST:

| Producto | No debe juntarse con |
|---|---|
| Oxidantes en general | Materias inflamables, hidruros, sulfuros, aluminio, magnesio o circonio en polvo |
| Reductores en general | Nitratos, peróxidos, halogenatos, flúor |
| Peróxido de hidrógeno | Metanol, etanol, acetato de etilo, ácido acético, glicerina |
| Permanganato de potasio | Alcoholes, acetona, materia orgánica, la mayoría de los metales |
| Hipocloritos | Ácidos y carbón activado |
| Ácido clorhídrico | Hipocloritos: se desprende cloro |
| Líquidos inflamables | Peróxido de hidrógeno, ácido nítrico, halógenos |

Los disolventes de planta (metanol, etanol, acetona, acetato de etilo) están en la columna de la derecha. Por eso los oxidantes **se almacenan separados** de inflamables y reductores («Emergencias, vertidos y residuos»), y su derrame no se recoge con serrín ni trapos, que son materia orgánica combustible.

**Peróxidos que aparecen solos.** Algunos disolventes forman **peróxidos** mientras están guardados, y pueden explotar. La NTP 479 pone los **éteres** entre las sustancias fácilmente peroxidables y pide precauciones al abrir un recipiente que lleva mucho tiempo cerrado sin usarse. El CLP tiene una frase para ello, EUH019 «Puede formar peróxidos explosivos», que en la tabla del anexo VI del texto de 2008 llevan el éter dietílico y el tetrahidrofurano (THF). La NTP 479 describe un ensayo de detección con yoduro de potasio: lo hace quien diga el procedimiento.

### Parte 7. Redox en el agua y los residuos
Solo como idea. El **cloro** y el **hipoclorito** desinfectan porque oxidan: la guía de agua farmacéutica de la Organización Mundial de la Salud (OMS) cita la desinfección con ozono o hipoclorito de sodio entre los tratamientos del agua potable, y el ozono, el peróxido de hidrógeno o el ácido peracético para sanitizar los sistemas. «Agua: potable, purificada y para inyectables» explica por qué ese cloro se quita con un reductor antes de la ósmosis.

### Parte 8. La corrosión es una redox
La **corrosión** (*corrosion*) del hierro es una oxidación: el hierro (0) pierde electrones y pasa a +2 y luego a +3, y el oxígeno disuelto en el agua los gana. Hacen falta agua y oxígeno a la vez. La herrumbre es porosa: no protege, y la corrosión sigue por debajo.

**Por qué resiste el acero inoxidable.** El inoxidable lleva cromo. Con el oxígeno se forma en su superficie una **capa pasiva** (*passive layer*): una película de óxido de cromo invisible, pero continua y adherida, que separa el metal del medio. Si se raya, con oxígeno se rehace sola: es como un barniz que se repara.

**Qué la ataca.**

- **Los cloruros** (Cl⁻, del ácido clorhídrico, la sal o la lejía) rompen la capa en puntos concretos. Allí el metal se disuelve hacia dentro: una **picadura** (*pitting*), un agujero pequeño y profundo, casi invisible por fuera. La guía de la FDA (agencia de medicamentos de Estados Unidos, *Food and Drug Administration*) sobre sistemas de agua de alta pureza cuenta que tubos de inoxidable de un intercambiador, vaciados con restos de humedad y aire, acabaron con agujeros diminutos (*pinholes*).
- **Los ácidos fuertes**, sobre todo calientes, disuelven la capa y el metal, desprendiendo hidrógeno como en la parte 4.

Por eso las etapas con ácidos o cloruros se hacen en **acero vitrificado** (*glass-lined steel*) o en aleaciones especiales, como verás en «Tuberías, válvulas y conexiones». Los cuidados del vidrio están en «El reactor y sus servicios».

**Limpiar y pasivar.** La guía ICH Q7 (del Consejo Internacional de Armonización, *International Council for Harmonisation*) pide que las superficies que tocan materias, intermedios o principios activos no alteren su calidad, y un acero corroído suelta metal al producto. La guía de la OMS recomienda considerar el **pasivado** (*passivation*) de los sistemas de acero inoxidable tras la instalación y tras modificaciones importantes, con un procedimiento escrito que fije disolución, concentración, temperatura y tiempo de contacto, y con registro. Pasivar es tratar la superficie limpia para que la capa pasiva quede completa; lo hace quien indique el procedimiento.

### Parte 10. Qué vigila y qué no hace nunca el operador
**Vigila:**

- El oxígeno medido antes de meter hidrógeno, y presión, temperatura y consumo durante la hidrogenación.
- Que el catalizador gastado sigue húmedo y bajo nitrógeno.
- Las etiquetas (H220, H250, H260, H270, H271, H272, EUH019) y la fecha de apertura de los éteres.
- Óxido, picaduras o restos de ácido en los equipos de acero: se anotan y se avisa.

**No hace nunca:**

- Abrir un equipo con hidrógeno sin despresurizar y purgar con nitrógeno según la hoja.
- Dejar secar una torta de catalizador o tirarla a una papelera.
- Juntar un oxidante con disolventes, materia orgánica o reductores, recoger su derrame con serrín o trapos, o mezclar lejía con ácidos.
- Usar un éter abierto hace mucho o de fecha dudosa sin la comprobación de peróxidos que pida el procedimiento.
- Dejar ácido o salmuera parados en un equipo de inoxidable más tiempo del que permite el procedimiento.

Los números y ejemplos de esta lección sirven para entender. En planta manda siempre el procedimiento vigente (SOP): las presiones, los límites de oxígeno, los tiempos y las precauciones de tu producto son los de tu hoja de producción.
`,
  plant: `
Fin de una hidrogenación: *"Despresurizar, purgar 3 veces con N₂, filtrar el catalizador manteniéndolo húmedo con disolvente."* Si la torta de catalizador se seca al aire, puede arder. Por eso se mantiene húmeda y se guarda en un recipiente con agua.

---

**A fondo.**

Lote de ejemplo del intermedio ficticio NX-31 en la planta ficticia de la lección. En el reactor de presión HR-512 se reduce un grupo nitro con hidrógeno y Pd/C. La hoja da los datos de ejemplo: 500 kg de intermedio de masa molar 250 g/mol y un consumo teórico de 134 m³N de hidrógeno.

Iván, el operador, comprueba que la boca de hombre está cerrada y hace los ciclos de nitrógeno: el analizador marca 0,8 % de oxígeno, por debajo del 2 % de la hoja. Anota el valor y la hora. Presuriza con hidrógeno a la consigna y arranca la agitación. Durante las horas siguientes registra presión, temperatura y lectura del contador de hidrógeno.

El consumo se para en 98 m³N, lejos de los 134 esperados. Iván no sube la presión ni la temperatura por su cuenta: avisa a la jefa de turno. El control en proceso confirma reacción incompleta, y el responsable decide los pasos según el procedimiento.

Al final despresuriza al venteo, purga tres veces con nitrógeno y pasa la mezcla al filtro cerrado FC-514 bajo nitrógeno. Antes de soplar la torta, comprueba que la hoja manda dejarla húmeda con disolvente, y la descarga a un bidón con agua etiquetado como catalizador gastado.

En el pasillo ve que alguien ha dejado un bidón de peróxido de hidrógeno junto a los bidones de metanol. No lo mueve a ciegas: mira la etiqueta (H271), avisa y lo llevan al almacén de comburentes. Todo es ficticio.
`,
  batchRecord: `
- Presión de hidrógeno, temperatura y consumo de H₂.
- Purgas con nitrógeno antes y después.
- Cantidad de catalizador cargado y recuperado.

---

**A fondo.**

- **Inertización antes del hidrógeno**: número de ciclos, presiones alcanzadas y oxígeno medido, con hora y firma.
- **Hidrogenación**: consigna y presión real de hidrógeno, temperatura, velocidad de agitación, lecturas del contador de hidrógeno y hora de fin de consumo.
- **Consumo de hidrógeno**: teórico (por ejemplo, 134 m³N) frente a real; cualquier diferencia grande se anota y se comunica.
- **Fin de reacción**: resultado del control en proceso antes de despresurizar.
- **Purga final**: despresurización al venteo y ciclos de nitrógeno antes de abrir o trasvasar.
- **Catalizador**: lote y cantidad cargada; filtración bajo nitrógeno; confirmación de que la torta se mantuvo húmeda; recipiente y etiqueta del residuo.
- **Oxidantes**: producto, concentración y frase de peligro (H271, H272); velocidad de adición y temperatura máxima si la hoja lo pide.
- **Disolventes peroxidables**: fecha de apertura del envase y resultado de la comprobación de peróxidos si la exige el procedimiento.
- **Estado del equipo**: corrosión, picaduras o restos observados durante la inspección o la limpieza.
`,
  esencial: { minutes: 15, quiz: 3, summary: "Reacciones en las que se intercambian electrones, muy comunes en síntesis y con riesgos propios." },
  terms: [
    { es: "Oxidación", en: "Oxidation", def: "Pérdida de electrones." },
    { es: "Reducción", en: "Reduction", def: "Ganancia de electrones." },
    { es: "Oxidante", en: "Oxidizing agent / oxidizer", def: "Sustancia que oxida a otra y se reduce." },
    { es: "Reductor", en: "Reducing agent", def: "Sustancia que reduce a otra y se oxida." },
    { es: "Hidrogenación", en: "Hydrogenation", def: "Adición de hidrógeno a una molécula, normalmente con catalizador." },
    { es: "Pirofórico", en: "Pyrophoric", def: "Que puede inflamarse solo al contacto con el aire." },
    { es: "Agente oxidante", en: "Oxidising agent", def: "Sustancia que quita electrones a otra y, al hacerlo, se reduce." },
    { es: "Agente reductor", en: "Reducing agent", def: "Sustancia que da electrones a otra y, al hacerlo, se oxida." },
    { es: "Número de oxidación", en: "Oxidation number", def: "Carga ficticia de un átomo calculada como si todos sus enlaces fueran iónicos. Sirve para saber quién se oxida y quién se reduce." },
    { es: "Hidrogenación catalítica", en: "Catalytic hydrogenation", def: "Reducción con hidrógeno gas sobre un catalizador metálico, como el paladio sobre carbón." },
    { es: "Metro cúbico normal", en: "Normal cubic metre (Nm³)", def: "Cantidad de gas que ocuparía un metro cúbico en unas condiciones fijas, en esta lección 0 °C y 1 atm. La hoja dice cuáles usa." },
    { es: "Comburente", en: "Oxidiser", def: "Producto que puede provocar o favorecer la combustión de otros, por lo general al desprender oxígeno (frases H270, H271, H272)." },
    { es: "Peróxido", en: "Peroxide", def: "Compuesto con dos oxígenos unidos, cada uno con número de oxidación −1. Algunos éteres los forman al envejecer y pueden explotar." },
    { es: "Capa pasiva", en: "Passive layer", def: "Película finísima de óxido de cromo que protege al acero inoxidable. La atacan los cloruros y los ácidos." },
    { es: "Picadura", en: "Pitting", def: "Corrosión en un punto que forma un agujero pequeño y profundo; típica de los cloruros sobre el inoxidable." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "En una reacción redox, el oxidante…",
      options: ["Se oxida","Se reduce","No cambia","Se evapora"],
      answer: 1,
      explain: "El oxidante quita electrones a otra sustancia y por tanto él los gana: se reduce.",
    },
    {
      kind: "choice",
      q: "¿Por qué el catalizador de Pd/C se mantiene húmedo?",
      options: ["Para que pese más y la carga sea exacta","Porque seco puede inflamarse al aire","Para que reaccione menos y no se caliente","Por limpieza"],
      answer: 1,
      explain: "El Pd/C seco con restos de disolvente o hidrógeno es pirofórico.",
    },
    {
      kind: "choice",
      q: "Se carga borohidruro de sodio (NaBH₄). ¿Qué gas puede desprender si entra en contacto con agua o ácido?",
      options: ["Oxígeno, que aviva el fuego","Hidrógeno, muy inflamable","Nitrógeno, que desplaza el aire","Cloro, tóxico y corrosivo"],
      answer: 1,
      explain: "Los hidruros reaccionan con agua y ácidos liberando H₂: hace falta venteo e inertización.",
    },
    {
      kind: "number",
      q: "¿Cuál es el número de oxidación del manganeso en el permanganato de potasio, KMnO₄? (K vale +1 y O vale −2.)",
      answer: 7,
      tolerance: 0.001,
      unit: "",
      explain: "La suma debe ser 0: +1 + Mn + 4 × (−2) = 0, así que Mn = +7, su valor más alto. Por eso el permanganato es un oxidante fuerte.",
    },
    {
      kind: "number",
      q: "¿Cuál es el número de oxidación del nitrógeno en el ácido nítrico, HNO₃? (H vale +1 y O vale −2.)",
      answer: 5,
      tolerance: 0.001,
      unit: "",
      explain: "+1 + N + 3 × (−2) = 0, así que N = +5. Es un nitrógeno muy oxidado: el ácido nítrico concentrado es incompatible con líquidos inflamables según la NTP 479.",
    },
    {
      kind: "number",
      q: "Reacción: Zn + 2 HCl da ZnCl₂ + H₂. Se disuelven 130,8 g de cinc (masa molar 65,4 g/mol). Tomando 22,4 L por mol de gas a 0 °C y 1 atm, ¿cuántos litros de hidrógeno se desprenden en esas condiciones?",
      answer: 44.8,
      tolerance: 0.02,
      unit: "L",
      explain: "Moles de cinc: 130,8 / 65,4 = 2 mol. La ecuación da 1 mol de H₂ por mol de Zn: 2 mol. Volumen: 2 × 22,4 = 44,8 L.",
    },
    {
      kind: "number",
      q: "Caen 2 kg de virutas de hierro (masa molar 55,85 g/mol) en un depósito de ácido clorhídrico: Fe + 2 HCl da FeCl₂ + H₂. Con 22,4 L por mol a 0 °C y 1 atm, ¿cuántos metros cúbicos de hidrógeno pueden desprenderse en esas condiciones? Da un decimal.",
      answer: 0.8,
      tolerance: 0.02,
      unit: "m³",
      explain: "Moles de hierro: 2000 / 55,85 = 35,8 mol, y otros tantos de H₂. Volumen: 35,8 × 22,4 = 802 L, es decir, unos 0,8 m³ de un gas que arde con una chispa mínima.",
    },
    {
      kind: "choice",
      q: "Al limpiar, alguien quiere echar los restos de lejía (hipoclorito de sodio) al mismo bidón de residuos ácidos con ácido clorhídrico. ¿Qué le dices?",
      options: ["Que no: con ácido clorhídrico el hipoclorito desprende cloro, tóxico","Que sí: los dos son líquidos acuosos y se diluyen entre sí sin problema","Que sí, siempre que se haga despacio y con guantes","Que no, pero solo porque el bidón se puede llenar demasiado"],
      answer: 0,
      explain: "La NTP 479 recoge que el ácido clorhídrico con hipocloritos desprende cloro, y el CLP asigna la frase EUH031 a la lejía con un 5 % o más de cloro activo. Cada residuo va a su recipiente según el procedimiento.",
    },
    {
      kind: "choice",
      q: "En el almacén encuentras un bidón de THF abierto hace mucho tiempo, con la etiqueta EUH019. Te piden cargarlo tal cual en el reactor de la siguiente etapa. ¿Qué es lo correcto?",
      options: ["Cargarlo, porque el THF es solo inflamable y el reactor está inertizado","Añadirle agua oxigenada para limpiar lo que haya dentro antes de cargarlo","No cargarlo y avisar: puede haber formado peróxidos explosivos con el tiempo","Cargarlo más caliente para que se mezcle mejor con el resto de la carga"],
      answer: 2,
      explain: "EUH019 es «Puede formar peróxidos explosivos». La NTP 479 incluye los éteres entre los peroxidables y pide precaución con envases viejos; la comprobación la hace quien diga el procedimiento. Y el agua oxigenada es un oxidante: nunca se añade a un disolvente.",
    },
  ],
};
