import type { Lesson } from "./types";
import { scadaEHistoriador } from "./nivel19-scada";
import { sapEnPlanta } from "./nivel19-erp";

export const nivel19: Lesson[] = [
  {
    slug: "lims",
    level: 19,
    order: 1,
    title: "LIMS: el sistema del laboratorio",
    titleEn: "Laboratory Information Management System",
    minutes: 15,
    summary: "Qué es un LIMS, qué hace con cada muestra y cómo se relaciona contigo como operador.",
    body: `
Un **LIMS** (*Laboratory Information Management System*) es el programa que gestiona **todo lo que pasa con las muestras** en el laboratorio de control de calidad.

### El viaje de una muestra en el LIMS
1. **Registro** (*login / sample registration*): se crea la muestra con su producto, lote, punto de muestreo y fecha. El LIMS genera una **etiqueta con código de barras**.
2. **Asignación de análisis** (*test assignment*): según la especificación, el LIMS sabe qué ensayos hay que hacer: cromatografía de líquidos (HPLC), agua por Karl Fischer (KF), pérdida por secado (LOD)…
3. **Recepción** en el laboratorio: se escanea la etiqueta. Queda registrado quién la recibió y cuándo (**cadena de custodia**).
4. **Introducción de resultados** (*result entry*): a mano o directamente desde el instrumento (balanza, KF, sistema de cromatografía).
5. **Comparación con la especificación**: el LIMS marca en rojo lo que está **fuera de especificación** (*OOS*).
6. **Revisión y aprobación** (*review / approval*): un segundo analista revisa y una persona autorizada lo aprueba.
7. **Certificado de análisis** (*Certificate of Analysis, CoA*) y decisión de uso del lote.

### Otras funciones
- Gestión de **estabilidades** (muestras guardadas y analizadas a lo largo del tiempo).
- Control de **reactivos, patrones e instrumentos** (calibraciones, caducidades).
- **Tendencias** de resultados entre lotes.
- **Audit trail** de cada cambio.

### Qué tiene que ver contigo
Como operador, tú **tomas las muestras** del proceso (controles en proceso, IPC, y producto final). La etiqueta del LIMS y los datos que registras al muestrear (hora, punto, cantidad, quién) son el **inicio de la cadena**. Una muestra mal identificada invalida el análisis.
`,
    plant: `
Tomas el IPC de la etapa de reacción. Imprimes la etiqueta del LIMS para "Lote 24-0117, Etapa 2, IPC fin de reacción", la pegas en el vial, anotas la hora de toma en la hoja y la llevas al laboratorio. Allí la escanean: el LIMS sabe que hay que hacer un HPLC y que el límite es ≤ 1,0 %.
`,
    batchRecord: `
- Número de muestra del LIMS junto al paso de muestreo.
- Resultado del IPC y decisión (a veces el resultado llega impreso o se consulta en el LIMS).
- Al final, el CoA del lote.
`,
    terms: [
      { es: "Sistema de gestión de información de laboratorio", en: "LIMS", def: "Programa que gestiona muestras, análisis, resultados y aprobaciones del laboratorio." },
      { es: "Registro de muestra", en: "Sample login / registration", def: "Alta de una muestra en el LIMS con sus datos de identificación." },
      { es: "Fuera de especificación", en: "Out of Specification (OOS)", def: "Resultado que no cumple el límite establecido." },
      { es: "Certificado de análisis", en: "Certificate of Analysis (CoA)", def: "Documento con los resultados de un lote frente a sus especificaciones." },
      { es: "Cadena de custodia", en: "Chain of custody", def: "Registro de quién ha tenido la muestra en cada momento." },
      { es: "Sistema de datos cromatográficos", en: "Chromatography Data System (CDS)", def: "Software que controla los equipos de HPLC/GC y guarda sus datos." },
    ],
    quiz: [
      {
        kind: "choice",
        q: "¿Qué hace el LIMS cuando un resultado no cumple la especificación?",
        options: ["Lo borra y pide al analista que repita el ensayo","Lo marca como fuera de especificación (OOS)","Lo redondea al límite y lo da por conforme","Nada"],
        answer: 1,
        explain: "El LIMS compara automáticamente con la especificación y señala el OOS para su investigación.",
      },
      {
        kind: "choice",
        q: "Se te cae la etiqueta del vial de muestra. ¿Qué haces?",
        options: ["Escribo el lote a mano en el vial con rotulador indeleble","Lo comunico y sigo el procedimiento; suele repetirse la toma","Imprimo otra etiqueta igual en el LIMS y la pego","Lo llevo igualmente al laboratorio"],
        answer: 1,
        explain: "Una muestra sin identificación fiable no sirve; la trazabilidad es parte del dato.",
      },
      {
        kind: "choice",
        q: "¿Qué ventaja tiene que el resultado pase directamente del instrumento al LIMS?",
        options: ["Que el analista ya no tiene que revisar el resultado antes de aprobarlo","Evita errores de transcripción y guarda el dato original","Permite cambiarlo después sin dejar rastro","Hace el análisis químico más rápido"],
        answer: 1,
        explain: "Cada copia a mano es una oportunidad de error. La interfaz directa mantiene el dato original y su audit trail.",
      },
    ],
  },
  {
    slug: "mes-y-ebr",
    level: 19,
    order: 2,
    title: "MES y hoja de producción electrónica",
    titleEn: "MES and electronic batch record",
    minutes: 15,
    summary: "Cómo funciona una hoja de producción en pantalla y qué cambia respecto al papel.",
    body: `
Muchas plantas sustituyen la hoja en papel por un **batch record electrónico** (*EBR, electronic batch record*) dentro de un **MES** (*Manufacturing Execution System*).

### Qué hace un MES
- Muestra **paso a paso** las instrucciones del lote en una pantalla o tableta.
- Pide **escanear** el código de barras del material, del recipiente y del equipo: si no coincide, **no deja continuar**.
- Recibe datos **directamente** de básculas, sensores y del sistema de control de planta.
- Comprueba los rangos: si un valor está fuera, lo marca como **excepción** y pide comentario.
- Pide **firma electrónica** en los pasos que lo requieren, y a veces una segunda firma de verificación.
- Genera al final el **informe de excepciones** (*review by exception*): QA (garantía de calidad) revisa sobre todo lo que se salió de lo normal.

### Ventajas
- Menos errores de transcripción y cálculo.
- Imposible saltarse un paso u olvidar una casilla.
- Datos disponibles en tiempo real.

### Lo que no cambia
Las reglas ALCOA+ de integridad de datos (atribuible, legible, contemporáneo, original y exacto, más completo, coherente, duradero y disponible) siguen igual: **tu usuario es tu firma**, se registra en el momento y no se comparte la sesión.
`,
    plant: `
En la pantalla aparece: "Paso 12: cargar 254,0 kg de metanol (rango 252,0–256,0)". Escaneas el contenedor, la báscula envía 254,3 kg automáticamente, firmas con tu usuario y contraseña, y un compañero firma la verificación. Si hubieras escaneado otro material, el sistema habría bloqueado el paso.
`,
    batchRecord: `
- Pasos con firma electrónica: nombre, fecha, hora y significado ("realizado", "verificado").
- Excepciones con comentario.
- Datos transferidos desde equipos (sin escribirlos a mano).
`,
    terms: [
      { es: "Sistema de ejecución de fabricación", en: "Manufacturing Execution System (MES)", def: "Software que guía y registra la fabricación en planta." },
      { es: "Hoja de producción electrónica", en: "Electronic Batch Record (EBR)", def: "Registro de lote en formato electrónico." },
      { es: "Revisión por excepción", en: "Review by exception", def: "Revisión centrada en los datos fuera de lo normal." },
      { es: "Código de barras", en: "Barcode", def: "Código que identifica materiales, recipientes y equipos al escanearlo." },
    ],
    quiz: [
      {
        kind: "choice",
        q: "Escaneas un material que no corresponde al paso. ¿Qué hace normalmente el MES?",
        options: ["Lo acepta y lo anota como comentario","Bloquea el paso y avisa del error","Cambia la receta para usar ese material","Imprime un certificado"],
        answer: 1,
        explain: "La verificación por código de barras evita cargas equivocadas.",
      },
      {
        kind: "choice",
        q: "Un compañero te pide que firmes con su usuario porque ha olvidado la contraseña. ¿Qué haces?",
        options: ["Firmo yo con su usuario, si él está delante y me dice qué poner","No: cada usuario es personal; que pida que le restablezcan la contraseña","Firmo con mi usuario en su lugar y lo explico en un comentario","Apunto su contraseña"],
        answer: 1,
        explain: "La firma electrónica equivale a la manuscrita: usarla por otro es falsificar.",
      },
      {
        kind: "choice",
        q: "En un MES, la báscula envía 258,1 kg y el rango del paso es 252,0–256,0 kg. ¿Qué ocurre?",
        options: ["El sistema lo acepta, porque el valor viene directo de la báscula","El MES marca una excepción, pide comentario y lo señala para QA","El operador cambia el valor","El MES redondea a 256,0 kg y sigue al paso siguiente"],
        answer: 1,
        explain: "Los valores fuera de rango no se ocultan: se registran tal cual, se comentan y se revisan (revisión por excepción).",
      },
    ],
  },
  scadaEHistoriador,
  sapEnPlanta,
];
