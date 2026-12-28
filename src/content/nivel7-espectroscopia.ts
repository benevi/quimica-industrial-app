import type { Lesson } from "./types";

export const espectroscopiaUvVis: Lesson = {
  slug: "espectroscopia-uv-vis",
  level: 7,
  order: 1,
  title: "La luz y el espectro: UV-Vis e infrarrojo",
  titleEn: "Light and spectra: UV-Vis and infrared",
  minutes: 15,
  summary: "Medir cuánta luz absorbe una disolución para saber su concentración (ley de Lambert-Beer) y reconocer un principio activo por su espectro infrarrojo.",
  body: `
### El ultravioleta y el visible: la idea
Muchas moléculas **absorben luz** de ciertas longitudes de onda, en el **ultravioleta** (UV, unos 200–400 nm) o en el **visible** (unos 400–780 nm). Cuanto más concentrada está la disolución, más luz absorbe.

### El equipo: espectrofotómetro (*spectrophotometer*)
La luz sale de la lámpara, pasa por el selector de longitud de onda, atraviesa la **cubeta** (*cuvette*) con la muestra y llega al detector. Las cubetas para UV son de **cuarzo** (el vidrio normal absorbe el UV). El camino óptico habitual es **1 cm**.

### La ley de Lambert-Beer
Es la regla que convierte una absorbancia en una concentración:

> A = ε · b · c

- **A**: absorbancia, sin unidades.
- **ε** (épsilon): **absortividad molar** (*molar absorptivity*), cuánto absorbe esa sustancia a esa longitud de onda. Es como su «color propio». Unidades: L/(mol·cm).
- **b**: **camino óptico** (*path length*), el grosor de líquido que cruza la luz, en cm. Según la FDA, la cubeta típica es de 1 cm.
- **c**: concentración, en mol/L.

**¿Por qué es lineal?** Con el doble de moléculas en el camino de la luz, el doble de absorbancia. Igual si duplicas el grosor de la cubeta.

**Cuenta 1: concentración con un ε dado.** Un principio activo ficticio tiene ε = 15 000 L/(mol·cm) a su máximo (valor de ejemplo). En cubeta de 1 cm da A = 0,450. c = A / (ε · b) = 0,450 / (15 000 × 1) = 3,00 × 10⁻⁵ mol/L. Si su masa molar es 250 g/mol (valor de ejemplo), son 3,00 × 10⁻⁵ × 250 = 0,0075 g/L, es decir, 7,50 mg/L.

**Cuenta 2: ε a partir de un patrón.** Un patrón de 2,00 × 10⁻⁵ mol/L da A = 0,620 en 1 cm. ε = A / (b · c) = 0,620 / (1 × 2,00 × 10⁻⁵) = 31 000 L/(mol·cm).

**Sus límites.** La ley es una aproximación que funciona bien solo dentro de un margen:

- **Concentraciones altas.** Las moléculas se influyen entre sí y llega muy poca luz al detector: la recta se curva hacia abajo. Por eso se diluye.
- **Luz no monocromática.** La ley supone una sola longitud de onda. Si pasa una franja ancha y la sustancia absorbe distinto en cada parte, la recta se tuerce.

El mismo manual cita la Farmacopea de Estados Unidos: para muchas sustancias farmacéuticas, unos 10 µg/mL dan absorbancias de 0,2 a 0,8 en el UV o el visible. Esa es la zona cómoda de trabajo.

### Usos
- **Contenido** (*assay*) de un API (principio activo farmacéutico, *Active Pharmaceutical Ingredient*) que absorbe en UV.
- **Ensayo de disolución** de medicamentos.
- **Identificación**: el espectro (máximo de absorción) se compara con el del patrón.
- Es también el **detector** más habitual del HPLC (cromatografía de líquidos de alta resolución, *high-performance liquid chromatography*).

### El infrarrojo: la idea
Los enlaces de las moléculas **vibran** y absorben luz **infrarroja** a frecuencias concretas. El resultado es un **espectro** con muchos picos, distinto para cada sustancia: una auténtica **huella dactilar**.

El eje horizontal se expresa en **número de onda** (cm⁻¹), normalmente de 4000 a 400 cm⁻¹. La zona por debajo de ~1500 cm⁻¹ se llama precisamente **región de la huella dactilar** (*fingerprint region*).

### El equipo: FTIR (infrarrojo por transformada de Fourier)
La mayoría son **FTIR** (*Fourier Transform Infrared*). La forma más sencilla de medir es con **ATR** (*Attenuated Total Reflectance*): se apoya un poco de muestra sobre un cristal (diamante) y se mide en segundos, sin preparar nada.

### Uso principal: identificación (*identification, ID*)
Se compara el espectro de la muestra con el de un **patrón** o una biblioteca. Si coinciden, la sustancia es la que dice la etiqueta. Es el ensayo de identidad de muchas materias primas y del API (principio activo farmacéutico, *Active Pharmaceutical Ingredient*) final.

### Raman
Técnica parecida que usa un láser. Existen equipos **portátiles** con los que se puede identificar el contenido de un bidón o un saco **a través del plástico o del vidrio**, en el almacén, sin abrirlo.

### El IR (infrarrojo) también ve diferencias de forma cristalina
Dos **polimorfos** del mismo API pueden dar espectros IR distintos.

### Para qué sirve el UV-Vis en un laboratorio de API
- **Riqueza** (*assay*): se compara la absorbancia de la muestra con la de un patrón, como en las cuentas de la ley de Lambert-Beer.
- **Disolución** (*dissolution*), como idea: en comprimidos se mide cuánto principio activo pasa a un líquido con el tiempo; la FDA pone un ejemplo con lectura UV.
- **Identificación**: el espectro de la muestra tiene que coincidir con el del patrón, con sus máximos en el mismo sitio.
- **Control de limpieza**, como idea: tras limpiar un reactor, el aclarado o el frotis se analiza para ver si queda producto. ICH Q7 (apartado 12.74) pide métodos validados y lo bastante sensibles para detectar el límite fijado. Si el producto absorbe en UV, el UV puede ser una opción; qué técnica se usa lo decide el método validado.

### Identificar un principio activo
El laboratorio mide la muestra y un **patrón de referencia** (*reference standard*) de la misma forma y **superpone** los espectros: todas las bandas, en las mismas posiciones, con intensidades relativas parecidas y sin bandas de más. El criterio exacto lo fija el método.

La guía ICH Q6A, que dice qué ensayos lleva la especificación de un principio activo nuevo, es clara: la identificación debe poder distinguir entre compuestos de estructura parecida que puedan estar presentes, y debe ser específica para la sustancia, «por ejemplo, la espectroscopia infrarroja». Añade que identificar solo por un tiempo de retención en cromatografía no se considera específico.

ICH Q2(R2) explica cómo se demuestra al validar: resultado positivo con muestras que contienen la sustancia, comparable al del patrón; negativo con las que no; y negativo también con sustancias de estructura parecida.

**Polimorfos.** ICH Q6A cita el IR del sólido entre las técnicas para ver si una sustancia tiene varias formas cristalinas. El porqué lo viste en la lección de polimorfismo; por eso patrón y muestra se miden en el mismo estado físico.

**Enantiómeros.** Recuerda de la lección «Isómeros y quiralidad» que dos enantiómeros, fuera de un ambiente quiral, tienen propiedades idénticas: sus espectros IR en disolución son iguales. ICH Q6A dice que, para un principio activo de un solo enantiómero, la identidad debe distinguir los dos enantiómeros y la mezcla racémica, y que puede hacer falta un ensayo específico o un método quiral. El IR no basta para eso.
`,
  plant: `
Patrón de 0,010 mg/mL: A = 0,500. Muestra: A = 0,480.

c muestra = 0,010 × 0,480 / 0,500 = **0,0096 mg/mL**.

Llegan 12 sacos de materia prima. El procedimiento exige identificar **cada** saco. Con un Raman portátil se escanea cada uno en el almacén: el equipo da "PASS" si coincide con la referencia.
`,
  batchRecord: `
Resultados de contenido o identificación en el informe analítico.

Identificación de materias primas antes de liberarlas; identidad del API en el CoA (certificado de análisis, *Certificate of Analysis*).
`,
  terms: [
    { es: "Espectrofotómetro", en: "Spectrophotometer", def: "Equipo que mide la luz que absorbe una muestra." },
    { es: "Absorbancia", en: "Absorbance", def: "Medida de cuánta luz absorbe una muestra." },
    { es: "Longitud de onda", en: "Wavelength (nm)", def: "Característica de la luz que determina su color o tipo." },
    { es: "Ley de Lambert-Beer", en: "Beer-Lambert law", def: "La absorbancia es proporcional a la concentración y al camino óptico." },
    { es: "Cubeta", en: "Cuvette / cell", def: "Recipiente transparente donde se coloca la muestra." },
    { es: "Espectroscopía infrarroja", en: "Infrared spectroscopy (IR, FTIR)", def: "Técnica que mide la absorción de luz infrarroja por los enlaces." },
    { es: "Número de onda", en: "Wavenumber (cm⁻¹)", def: "Unidad del eje de un espectro IR." },
    { es: "Región de la huella dactilar", en: "Fingerprint region", def: "Zona del espectro IR característica de cada molécula." },
    { es: "Reflectancia total atenuada", en: "Attenuated Total Reflectance (ATR)", def: "Accesorio IR que mide la muestra apoyada en un cristal." },
    { es: "Espectroscopía Raman", en: "Raman spectroscopy", def: "Técnica de identificación con láser; existe en equipos portátiles." },
    { es: "Identificación", en: "Identification (ID) test", def: "Ensayo que confirma que una sustancia es la que se espera." },
  ],
  quiz: [
    {
      kind: "number",
      q: "Patrón 0,020 mg/mL con A = 0,600. Muestra con A = 0,540. ¿Concentración de la muestra?",
      answer: 0.018,
      tolerance: 0.001,
      unit: "mg/mL",
      explain: "0,020 × 0,540 / 0,600 = 0,018 mg/mL.",
    },
    {
      kind: "choice",
      q: "¿De qué material son las cubetas para medir en UV?",
      options: ["Vidrio normal","Plástico cualquiera","Cuarzo","Metal"],
      answer: 2,
      explain: "El vidrio normal absorbe la luz UV; el cuarzo no.",
    },
    {
      kind: "choice",
      q: "Una muestra da A = 2,5, muy por encima de la zona de trabajo del método. ¿Qué haces?",
      options: ["Anotar el valor tal cual: el equipo mide bien hasta absorbancias de 3 o más","Prepararla de nuevo con la dilución del método para medir en la zona lineal","Cambiar la cubeta por una de vidrio","Subir la potencia de la lámpara"],
      answer: 1,
      explain: "Con absorbancias altas la ley de Lambert-Beer deja de cumplirse bien; se diluye según el método y se registra.",
    },
    {
      kind: "choice",
      q: "¿Para qué se usa sobre todo el IR en un laboratorio farmacéutico?",
      options: ["Para medir el agua","Para identificar sustancias","Para medir la temperatura","Para contar microorganismos"],
      answer: 1,
      explain: "Su espectro es como una huella dactilar de la molécula.",
    },
    {
      kind: "choice",
      q: "¿Qué ventaja tiene el Raman portátil en el almacén?",
      options: ["Mide la pureza al 0,01 %, igual que un HPLC","Identifica el material a través del envase","Que sustituye a todos los análisis de recepción del laboratorio","Sustituye a todos los análisis"],
      answer: 1,
      explain: "Permite identificar cada recipiente rápidamente y sin exponer el producto.",
    },
    {
      kind: "choice",
      q: "¿Qué accesorio permite medir el IR apoyando un poco de polvo sobre un cristal, sin preparar nada?",
      options: ["ICP","ATR","FID","KF"],
      answer: 1,
      explain: "ATR (reflectancia total atenuada): la muestra se apoya sobre un cristal, normalmente de diamante.",
    },
    {
      kind: "number",
      q: "Por una muestra pasa el 25 % de la luz (T = 0,25). ¿Qué absorbancia marca el equipo?",
      answer: 0.602,
      tolerance: 0.01,
      unit: "",
      explain: "A = −log T = −log 0,25 = 0,602.",
    },
    {
      kind: "number",
      q: "Una muestra da A = 0,700. ¿Qué porcentaje de la luz la atraviesa?",
      answer: 19.95,
      tolerance: 0.01,
      unit: "%",
      explain: "T = 10 elevado a −0,700 = 0,1995, es decir, 19,95 %, casi una quinta parte de la luz.",
    },
    {
      kind: "number",
      q: "Una sustancia tiene ε = 12 500 L/(mol·cm) (valor de ejemplo). En cubeta de 1 cm da A = 0,600. ¿Cuál es su concentración en µmol/L?",
      answer: 48,
      tolerance: 0.01,
      unit: "µmol/L",
      explain: "c = A / (ε · b) = 0,600 / (12500 × 1) = 0,000048 mol/L, es decir, 48 µmol/L.",
    },
    {
      kind: "choice",
      q: "El IR de un bidón recibido tiene una banda que no está en el patrón. El laboratorio da la identidad como no conforme. ¿Qué pasa con ese bidón?",
      options: ["Se carga si el resto de bidones cumple bien","Se cambia su etiqueta a liberado tras avisar","Sigue bloqueado mientras se investiga el resultado","Se mezcla con los otros para diluir el problema"],
      answer: 2,
      explain: "Según ICH Q7 el material queda en cuarentena hasta su liberación y un resultado fuera de especificación se investiga; no se usa ni se toca su etiqueta.",
    },
    {
      kind: "choice",
      q: "Según ICH Q6A, ¿qué identificación de un principio activo no se considera específica por sí sola?",
      options: ["Un espectro IR que coincide con el del patrón","Un solo tiempo de retención en cromatografía","Un HPLC (cromatografía de líquidos de alta resolución, *high-performance liquid chromatography*) con detector de matriz de diodos","Dos cromatografías basadas en principios distintos"],
      answer: 1,
      explain: "Q6A pone el IR como ejemplo de ensayo específico y dice que un solo tiempo de retención no lo es; dos cromatografías distintas o HPLC con diodos sí suelen aceptarse.",
    },
  ],
};
