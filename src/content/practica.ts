// Lecciones que se pueden practicar: el botón «Practicar» de la lección abre el simulador adecuado. El simulador de
// lote (R-204, `/simulador`) es uno solo y va siempre de principio a fin (docs/plan/reactor-v2.md, apartado 13): no
// hay tramos ni enlaces a una parte del lote, así que el texto dice en qué paso del lote se practica cada cosa y, si
// hace falta, qué avería elegir al empezar. Las rutas y las lecciones se comprueban en check:sim.

export type Practica = { href: string; label: string; detalle: string };

/** El lote entero del R-204; `detalle` dice en qué paso se practica lo de la lección. */
const LOTE = (detalle: string): Practica => ({ href: "/simulador", label: "Practicar en el simulador de lote", detalle });
/** Lo mismo con una avería concreta: se elige en «Averías», opción «Elegir», al empezar el lote. */
const AVERIA = (averia: string, paso: string): Practica => ({
  href: "/simulador",
  label: "Practicar esta avería en el lote",
  detalle: `Al empezar el lote, elige la avería «${averia}». Sale ${paso}.`,
});

const AUDITORIA: Practica = { href: "/simulador/auditoria", label: "Auditar hojas de producción", detalle: "Encuentra los errores de documentación como lo haría calidad." };
const FDS: Practica = { href: "/fds", label: "Practicar con fichas de seguridad", detalle: "Lee fichas de práctica y responde qué EPI, qué hacer ante un vertido y qué no mezclar." };
const SAP: Practica = { href: "/sap", label: "Practicar en el simulador de ERP", detalle: "Órdenes, movimientos de material, lotes de inspección y decisión de empleo." };

const REACCION = LOTE("Pasos de comprobaciones previas a reflujo: inertizar, cargar desde el tanque de cabeza, calentar con la camisa y dosificar B con la masa a 70 °C.");
const LAVADOS = LOTE("Pasos de lavado 1 con bicarbonato (sale CO₂), decantación en el reactor, lavado 2 con agua y decantación en la bola de fondo S-206.");
const DESTILAR = LOTE("Pasos de secado azeotrópico con la bola de cabeza S-204 y concentración a vacío hacia el receptor D-204, con el control de Karl Fischer.");
const CRISTALIZAR = LOTE("Pasos de siembra, maduración y rampa de enfriamiento, y la descarga de la suspensión a la centrífuga o al filtro-secador.");
const FILTRO_SECADOR = LOTE("Al final del lote, en el filtro-secador FN-210: filtrar, lavar la torta con tolueno frío, soplar con nitrógeno, secar a vacío, pérdida por secado y descarga del producto seco.");
const LIMPIAR = LOTE("Pasos de limpieza y cierre de la hoja: lavado con disolvente desde el tanque de cabeza y etiqueta de estado del equipo.");
const HOJA = LOTE("Todo el lote: anota cada dato cuando lo lees, firma cada paso y, al cerrar, calidad compara tu hoja con lo que guardó el sistema.");

export const practicas: Record<string, Practica[]> = {
  "reactor-y-servicios": [REACCION],
  "reactor-a-fondo": [REACCION, AVERIA("El agitador dispara por sobreintensidad", "durante la adición")],
  "agitacion-a-fondo": [REACCION, AVERIA("El agitador dispara por sobreintensidad", "durante la adición")],
  "destilacion-a-fondo": [DESTILAR],
  destilacion: [DESTILAR],
  "extraccion-a-fondo": [LAVADOS, AVERIA("Emulsión en el lavado 1", "en la decantación 1")],
  "extraccion-liquido-liquido": [LAVADOS],
  "cristalizacion-a-fondo": [CRISTALIZAR],
  "limpieza-a-fondo": [LIMPIAR],
  "calor-de-reaccion": [REACCION, AVERIA("Se pierde el agua de torre de la unidad de la camisa", "durante la adición")],
  "termoquimica-a-fondo": [REACCION],
  "cinetica-a-fondo": [REACCION],
  "carga-e-inertizacion": [REACCION, AVERIA("Entra aire por una junta mientras se hace vacío", "en la inertización")],
  "inertizacion-a-fondo": [REACCION, AVERIA("Entra aire por una junta mientras se hace vacío", "en la inertización")],
  "alarmas-y-enclavamientos": [REACCION],
  "alarmas-y-seguridad-a-fondo": [REACCION, AVERIA("El disco de ruptura empieza a fugar", "al calentar")],
  "lazos-de-control": [REACCION],
  "lazos-a-fondo": [REACCION, AVERIA("La válvula de vapor de la unidad de la camisa se atasca", "al calentar")],
  "frio-y-refrigeracion": [AVERIA("Se pierde el agua de torre de la unidad de la camisa", "durante la adición")],
  "medidas-de-proceso": [AVERIA("La sonda de temperatura principal se queda congelada", "al calentar"), AVERIA("El caudalímetro de la adición marca de menos", "durante la adición")],
  "solidos-a-fondo": [FILTRO_SECADOR],
  "balanzas-y-pesada": [FILTRO_SECADOR],
  filtros: [FILTRO_SECADOR],
  "filtros-a-fondo": [FILTRO_SECADOR],
  cristalizacion: [CRISTALIZAR],
  centrifuga: [LOTE("Descarga de la suspensión: si la hoja del lote dice centrífuga C-215, se centrifuga y se lava en cargas sucesivas de la cesta.")],
  "centrifuga-a-fondo": [LOTE("Descarga de la suspensión: si la hoja del lote dice centrífuga C-215, se centrifuga y se lava en cargas sucesivas de la cesta."), CRISTALIZAR],
  secaderos: [FILTRO_SECADOR],
  "secado-a-fondo": [FILTRO_SECADOR],
  "buenas-practicas-documentacion": [AUDITORIA, HOJA],
  "alcoa-plus": [AUDITORIA],
  "alcoa-a-fondo": [AUDITORIA],
  "hoja-de-produccion-a-fondo": [AUDITORIA, HOJA],
  desviaciones: [LOTE("Con averías: decide cuándo avisar y qué escribir en incidencias para que calidad abra la desviación."), AUDITORIA],
  "desviaciones-y-capa-a-fondo": [LOTE("Con averías: decide cuándo avisar y qué escribir en incidencias para que calidad abra la desviación.")],
  "recepcion-y-cuarentena": [AUDITORIA],
  "oos-y-oot": [LOTE("Control en proceso 1 al final del reflujo y control 2 (Karl Fischer) tras la concentración: qué se hace si el resultado no cumple.")],
  "turno-y-factor-humano-a-fondo": [LOTE("El lote dura muchas horas de planta: se guarda solo y se sigue otro día, como un relevo. Con «Turno real» salen averías sin avisar.")],
  "pictogramas-y-fds": [FDS],
  "pictogramas-y-fds-a-fondo": [FDS],
  "sap-en-planta": [SAP],
  "erp-y-sap-a-fondo": [SAP],
};
