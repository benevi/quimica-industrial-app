// Lecciones que se pueden practicar: el botón «Practicar» de la lección abre el simulador adecuado. El simulador de
// planta (`/simulador`) es la planta de vidrio: el reactor vitrificado R-501 y su lote de 18 pasos, que va siempre de
// principio a fin (docs/plan/reactor-vidrio.md). No hay enlaces a una parte del lote, así que el texto dice en qué paso
// de la hoja se practica cada cosa (nombres de `PASOS` en src/sim/vidrio/pasos.ts) y, si hace falta, qué avería elegir
// al empezar (títulos exactos de `AVERIAS` en src/sim/vidrio/averias.ts). Las rutas, las lecciones y las averías se
// comprueban en check:sim.

export type Practica = { href: string; label: string; detalle: string };

/** El lote entero de la planta de vidrio; `detalle` dice en qué paso se practica lo de la lección. */
const LOTE = (detalle: string): Practica => ({ href: "/simulador", label: "Practicar en el simulador de planta", detalle });
/** Lo mismo con una avería concreta: se elige en «Averías», opción «Elegirlas», al empezar el lote. */
const AVERIA = (averia: string, paso: string): Practica => ({
  href: "/simulador",
  label: "Practicar esta avería en el lote",
  detalle: `Al empezar el lote, elige la avería «${averia}». Sale ${paso}.`,
});

const AUDITORIA: Practica = { href: "/simulador/auditoria", label: "Auditar hojas de producción", detalle: "Encuentra los errores de documentación como lo haría calidad." };
const FDS: Practica = { href: "/fds", label: "Practicar con fichas de seguridad", detalle: "Lee fichas de práctica y responde qué EPI, qué hacer ante un vertido y qué no mezclar." };

const SERVICIOS = LOTE("Pasos 1 «Comprobaciones previas» y 5 «Agitar y calentar»: inspecciona el vidrio, comprueba vapor, agua de torre y nitrógeno, y sube el vapor de la camisa por escalones para no dar un choque térmico al vidrio.");
const INERTIZAR = LOTE("Pasos 2 «Inertización», 3 «Carga de ácido acético» y 4 «Carga de sólido»: tres ciclos de vacío y nitrógeno hasta O₂ < 2 %, carga por vacío con la pinza de tierra y el tubo buzo cubierto, y carga de sacos con barrido de N₂.");
const REACCION = LOTE("Paso 7 «Adición dosificada»: cambia la camisa de vapor a agua (drenar y soplar antes), y dosifica el anhídrido acético desde la esfera HV-511 con FV-511 a 165 L/h y la masa entre 60 y 65 °C.");
const CALENTAR = LOTE("Paso 5 «Agitar y calentar» y paso 8 «Postreacción a 80 °C»: vapor directo en la camisa con la reductora PCV-501, por escalones de presión, y una hora a 78 °C o más con la camisa cerrada.");
const DESTILAR = LOTE("Paso 10 «Destilación a vacío»: 300 L de ácido acético al receptor D-524 por SG-523 con la cabeza a unos −0,86 bar g, para que la masa hierva a unos 65–70 °C; en la limpieza (paso 18), reflujo total con HV-522.");
const CRISTALIZAR = LOTE("Pasos 12 «Primera agua y siembra» y 13 «Cristalización»: agua desde la esfera HV-512 hasta la primera turbidez sin pasar de 62 °C, siembra con AAS, y enfriamiento con agua de torre a 8 °C/h hasta 30 °C.");
const FILTRO_SECADOR = LOTE("Pasos 14 «Preparar el aislamiento», 15 «Descarga» y 16 «Lavado y secado» con el filtro-secador FN-551: filtrar, lavar la torta, soplar con nitrógeno, secar a vacío y medir la pérdida por secado (LOD).");
const CENTRIFUGA = LOTE("Pasos 15 «Descarga» y 16 «Lavado y secado» con la centrífuga C-552 (elige ese destino al empezar): cargas de unos 180 kg, lavado y escurrido de cada carga y rasqueteo al FN-551.");
const ENVASAR = LOTE("Paso 17 «Envasado»: bidones de 50 kg con doble bolsa, pesada y etiqueta, y cálculo del rendimiento frente a los 287,0 kg teóricos.");
const LIMPIAR = LOTE("Paso 18 «Limpieza y cierre»: reflujo de ácido acético a unos 118 °C, vaciado a T-541, inspección del vidrio por la mirilla y etiqueta de estado del equipo.");
const HOJA = LOTE("Todo el lote: anota cada dato cuando lo lees, firma cada paso y, al cerrar, calidad compara tu hoja con lo que guardó el sistema.");
const IPC = LOTE("Paso 9 «Control en proceso (IPC)»: toma la muestra con la masa caliente y agitada y espera el resultado (ácido salicílico ≤ 0,5 %) antes de seguir.");

export const practicas: Record<string, Practica[]> = {
  "reactor-y-servicios": [SERVICIOS, AVERIA("Falta de vapor", "al calentar (paso 5)")],
  "agitacion-a-fondo": [REACCION, AVERIA("El agitador se para", "en la adición (paso 7)")],
  destilacion: [DESTILAR, AVERIA("SG-523 empañado", "en la destilación (paso 10)")],
  "calor-de-reaccion": [REACCION, AVERIA("El agitador se para", "en la adición (paso 7)")],
  "carga-e-inertizacion": [INERTIZAR, AVERIA("La bomba de vacío no llega", "en la inertización (paso 2)")],
  "incendio-y-atex": [INERTIZAR, AVERIA("Presión baja de nitrógeno", "al reinertizar tras la carga de sólido (paso 4)")],
  "alarmas-y-enclavamientos": [REACCION, AVERIA("FV-511 pegada", "en la adición (paso 7)")],
  "lazos-de-control": [REACCION, AVERIA("FV-511 pegada", "en la adición (paso 7)")],
  "calor-vapor-intercambiadores": [CALENTAR, AVERIA("Purgador atascado", "al calentar a 80 °C para la postreacción (paso 8)")],
  "frio-y-refrigeracion": [CRISTALIZAR, AVERIA("Agua de torre caliente", "al enfriar en la cristalización (paso 13)")],
  "medidas-de-proceso": [AVERIA("Sonda de temperatura congelada", "en la adición (paso 7)"), AVERIA("SG-523 empañado", "en la destilación (paso 10)")],
  "balanzas-y-pesada": [ENVASAR],
  "rendimiento-y-balance": [ENVASAR],
  filtros: [FILTRO_SECADOR],
  cristalizacion: [CRISTALIZAR],
  centrifuga: [CENTRIFUGA, FILTRO_SECADOR],
  secaderos: [FILTRO_SECADOR],
  "toma-de-muestras": [IPC, AVERIA("El laboratorio tarda", "en el IPC (paso 9)")],
  "buenas-practicas-documentacion": [AUDITORIA, HOJA],
  "alcoa-plus": [AUDITORIA],
  desviaciones: [LOTE("Con averías: decide cuándo avisar y qué escribir en las incidencias del paso 18 para que calidad abra la desviación."), AUDITORIA],
  "recepcion-y-cuarentena": [AUDITORIA],
  "oos-y-oot": [IPC],
  "turno-y-factor-humano-a-fondo": [LOTE("El lote dura muchas horas de planta: se guarda solo y se sigue otro día, como un relevo. Con la opción de averías «Dos al azar» salen dos sin saber cuáles."), AVERIA("Corte de corriente", "en el enfriamiento de la cristalización (paso 13)")],
  "pictogramas-y-fds": [FDS],
  "limpieza-de-equipos": [LIMPIAR, AVERIA("Poro en el vitrificado", "en la inspección del vidrio de la limpieza (paso 18)")],
  "velocidad-y-catalisis": [REACCION],
  "solidos-y-balances": [FILTRO_SECADOR],
};
