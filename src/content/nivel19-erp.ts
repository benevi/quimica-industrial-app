import type { Lesson } from "./types";

export const sapEnPlanta: Lesson = {
  slug: "sap-en-planta",
  level: 19,
  order: 4,
  title: "ERP y SAP en la planta",
  titleEn: "ERP and SAP in the plant",
  minutes: 18,
  summary: "Los módulos y transacciones de SAP que tocan un lote de API, de la orden de proceso a la liberación.",
  body: `
**SAP** es el ERP (sistema de planificación de recursos de la empresa, *Enterprise Resource Planning*) más usado en la industria química y farmacéutica. La versión actual es **SAP S/4HANA**; muchas plantas aún usan la anterior, **SAP ECC**. La lógica de negocio es casi la misma.

### Los módulos que verás
| Módulo | Para qué |
|---|---|
| **PP-PI** (*Production Planning for Process Industries*) | Recetas maestras y órdenes de proceso |
| **MM** (*Materials Management*) | Materiales, stock y movimientos de mercancía |
| **QM** (*Quality Management*) | Lotes de inspección, resultados y decisión de empleo |
| **WM / EWM** (*(Extended) Warehouse Management*) | Ubicaciones dentro del almacén |
| **PM** (*Plant Maintenance*) | Órdenes de mantenimiento y calibración |

### El flujo de un lote, transacción a transacción
| Paso | Transacción | Qué hace |
|---|---|---|
| 1 | **COR1** | Crear la orden de proceso a partir de la receta maestra |
| 2 | **COR2** | Modificar la orden; desde aquí se **libera** (a partir de ese momento ya se puede fabricar) |
| 3 | **MIGO**, movimiento **261** | Salida de mercancía: consumir lotes de materia prima para la orden |
| 4 | **COR6N** | Notificar cada fase (hecha, cuánto se obtuvo) |
| 5 | **MIGO**, movimiento **101** | Entrada de mercancía: el producto entra en stock **en control de calidad** |
| 6 | **QA32** | Ver la lista de lotes de inspección pendientes |
| 7 | **QE51N** | Registrar los resultados del laboratorio |
| 8 | **QA11** | **Decisión de empleo** (*usage decision*): aceptar o rechazar el lote |
| — | **MMBE** / **MSC3N** | Consultar stock / ver los datos de un lote |

### Estados de stock y cuarentena de ICH Q7
SAP maneja tres **tipos de stock** (*stock types*) para cada lote. ICH Q7 no habla de SAP, pero pide que cada lote tenga un número y que haya «un sistema que identifique el estado de cada lote» (7.24). Así encajan:

| Tipo de stock | En ICH Q7 | Qué pide ICH Q7 |
|---|---|---|
| **En control de calidad** (*quality inspection stock*) | Cuarentena: estado de un material aislado físicamente o por otro medio eficaz, a la espera de aprobarlo o rechazarlo (glosario) | Los materiales recibidos se mantienen en cuarentena hasta muestrearlos, examinarlos o analizarlos y liberarlos (7.20) |
| **Libre utilización** (*unrestricted-use stock*) | Material aprobado | No se usa nada antes de que la unidad de calidad termine su evaluación, salvo sistemas previstos para ello (2.17) |
| **Bloqueado** (*blocked stock*) | Rechazado o retenido | Los rechazados se identifican y controlan con un sistema de cuarentena que impida su uso no autorizado (7.44) |

El tipo de stock es ese «otro medio eficaz»: el ERP no deja consumir un lote en calidad o bloqueado, y por eso es GMP (está sujeto a las normas de correcta fabricación). La documentación de SAP añade que un material con QM que entra en stock de control de calidad **solo sale de él mediante la decisión de empleo**, y que el tipo de inspección **03** es para la inspección durante la producción y el **04** para la entrada desde producción: si Calidad libera, el stock pasa solo a libre.

Liberar o rechazar los API es responsabilidad indelegable de la unidad de calidad (ICH Q7, 2.22). Las zonas y estados del almacén físico los tienes en [Almacenamiento: condiciones, FEFO y fechas](/leccion/almacenamiento).

### Las clases de movimiento, comprobadas
Según la documentación de gestión de inventario de SAP, la clase de movimiento controla qué cantidades y cuentas se actualizan y qué campos se piden. Estas son las útiles en una planta de API, como las describe esa documentación (versión R/3 4.6C, aún publicada; tu sistema puede variar):

| Clase | Qué hace |
|---|---|
| **101** | Entrada para un pedido o una orden; se puede elegir el tipo de stock de destino (libre, calidad o bloqueado) si no va imputada a consumo |
| **102** | Anulación de la 101 |
| **122** | Devolución al proveedor o a producción; distinta de la anulación, pide motivo |
| **261** | Salida de mercancía para una orden (de fabricación, de mantenimiento…) |
| **262** | Anulación de la 261 |
| **311** | Traslado de libre utilización entre almacenes (*storage locations*) |
| **321** | De control de calidad a libre. No se usa en materiales gestionados por QM: ahí traspasa la decisión de empleo |
| **343** | De bloqueado a libre utilización |
| **349** | De bloqueado a control de calidad |
| **551 / 553 / 555** | Desguace (*scrapping*) desde libre, calidad y bloqueado |
| **701** | Diferencia de inventario en libre; la genera el sistema tras un recuento |

Dos reglas de la misma fuente: **la clase de anulación es la clase + 1** (la de 101 es 102; la de 261, 262), y una empresa puede crear **clases propias**, que empiezan por 9, X, Y o Z: si ves una, pregunta qué hace.

### Por qué SAP es un sistema GMP
Si SAP decide qué lote se puede consumir o vender, es **GMP** (está sujeto a las normas de correcta fabricación): debe estar **validado** (normalmente categoría 4 de GAMP, la guía de buenas prácticas de fabricación automatizada), con perfiles de usuario que separen funciones. Por ejemplo, quien registra resultados no debería poder tomar también la decisión de empleo. Y en SAP **nada se borra**: un error se corrige con un **documento de anulación** (102, 262…), que deja rastro, igual que un audit trail.

### Datos maestros y datos de transacción
- **Datos maestros** (*master data*): se definen una vez y se usan en cada lote. Código y descripción del material, unidad, periodo de reanálisis, receta maestra, especificaciones del LIMS (sistema del laboratorio), usuarios y perfiles.
- **Datos de transacción** (*transactional data*): se crean con cada operación. Órdenes, consumos, pesadas, resultados.

Un error en un dato de transacción afecta a **un lote**. Un error en un **dato maestro** afecta a **todos los lotes** que lo usen. Por eso los datos maestros GMP (los que afectan a la calidad según las normas de correcta fabricación) se cambian con **control de cambios** y con **verificación por una segunda persona** (*four-eyes principle*).

### Trampas clásicas
- **Separador decimal**: "1,500" en España es uno y medio; en inglés, mil quinientos. Un CSV mal interpretado multiplica una carga por mil.
- **Unidades**: g frente a kg, % frente a fracción.
- **Hora**: un sistema en UTC y otro en hora local, o el cambio de horario de verano, desordenan los registros. Todos los relojes GMP se **sincronizan** con un servidor de hora (*NTP*) y no los cambia el usuario.

### Los estados de la orden de proceso
La orden pasa por **estados del sistema** (*system status*). La documentación de SAP confirma que una orden recién creada tiene el estado **CRTD** y que, mientras no se libere, no se pueden notificar fases, imprimir los papeles de planta, crear la receta de control (*control recipe*) ni hacer movimientos de mercancía para ella. Al liberarla, el estado pasa a **REL** y esas restricciones desaparecen. También recoge el estado **PCNF** (parcialmente notificada). La lista completa de estados y cuáles se ven en tu planta dependen de la versión y de la configuración del sistema.

### El recorrido de un lote, documento a documento
Seguimos el ejemplo ficticio: una orden de 200 kg de PA-50.

**Primero, el escalado de la receta.** Cantidad de cada componente = cantidad por 100 kg × 200 / 100:

- MP-11: 120 × 2 = **240 kg**
- MP-12: 400 × 2 = **800 kg**
- MP-13: 30 × 2 = **60 kg**

**Segundo, elegir lotes válidos.** Es 18/11/2026. En el resumen de stock, el MP-11 tiene cuatro lotes: IB-01 (300 kg, libre), IB-02 (250 kg, en control de calidad), IB-03 (180 kg, libre pero caducado el 31/10/2026) y IB-04 (400 kg, libre). Supongamos que el resumen suma por tipo de stock sin mirar la fecha: muestra 880 kg en libre, pero **utilizables solo hay 700**, los de IB-01 e IB-04. Del hidróxido, el lote NA-01 está bloqueado (rechazado por Calidad) y el NA-02 (200 kg) está libre. Del tolueno se usa el lote TO-01, con 2500 kg.

| Paso | Qué se registra | Efecto en el stock |
|---|---|---|
| 1 | Se crea la orden de 200 kg de PA-50; estado CRTD | Ninguno |
| 2 | Se libera la orden; estado REL | Ninguno |
| 3 | Salida 261: 240 kg del lote IB-01 | IB-01: 300 a 60 kg |
| 4 | Salida 261: 800 kg del lote TO-01 | TO-01: 2500 a 1700 kg |
| 5 | Salida 261: 60 kg del lote NA-02 | NA-02: 200 a 140 kg |
| 6 | Se notifican las fases; en la última, 184 kg obtenidos | Ninguno |
| 7 | Entrada 101 de 184 kg: nace el lote del API y su lote de inspección (tipo 04) | Lote del API: 184 kg en control de calidad |
| 8 | Calidad registra los resultados y toma la decisión de empleo: aceptado | Lote del API: de calidad a libre |

Los 184 kg son un **valor de ejemplo**.
`,
  plant: `
Vas a cargar el reactivo ficticio **RX-3**. En la tableta escaneas el bidón: el lote 2604-RX3 sale **en control de calidad**. El MES (sistema de ejecución de fabricación) no deja continuar. El supervisor consulta en **MMBE** y ve otro lote del mismo material en **libre utilización**: se usa ese. Si se hubiera consumido por error el lote en control de calidad, la corrección sería un movimiento **262** y una desviación, nunca "borrar" el consumo.
`,
  batchRecord: `
- Número de **orden de proceso** y de **lote** de SAP.
- Lotes consumidos (salidas 261) con su cantidad.
- Cantidad obtenida (entrada 101) y rendimiento.
- Número del **lote de inspección** y fecha de la **decisión de empleo**.
`,
  terms: [
    { es: "Orden de proceso", en: "Process order", def: "Orden de fabricación en SAP PP-PI, creada desde una receta maestra." },
    { es: "Clase de movimiento", en: "Movement type", def: "Código de SAP que define qué hace un movimiento de stock: 101 entrada, 261 consumo…" },
    { es: "Lote de inspección", en: "Inspection lot", def: "Registro de QM que agrupa los análisis que hay que hacer a un lote." },
    { es: "Decisión de empleo", en: "Usage decision", def: "Aceptación o rechazo del lote de inspección en QM; cambia el estado del stock." },
    { es: "Libre utilización", en: "Unrestricted-use stock", def: "Stock que se puede consumir o expedir." },
    { es: "Documento de anulación", en: "Reversal document", def: "Movimiento que deshace otro dejando rastro de ambos." },
    { es: "Datos maestros", en: "Master data", def: "Datos de referencia que se definen una vez y se usan en muchas operaciones: materiales, recetas, especificaciones." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿Qué clase de movimiento registra el consumo de materia prima para una orden?",
      options: ["101","261","311","321"],
      answer: 1,
      explain: "261 es la salida de mercancía para una orden; 101 es la entrada del producto.",
    },
    {
      kind: "choice",
      q: "Tras la entrada 101 desde producción, ¿en qué stock queda normalmente el lote de API?",
      options: ["Libre utilización","En control de calidad","Bloqueado para devolución","En tránsito"],
      answer: 1,
      explain: "El tipo de inspección 04 crea un lote de inspección y el stock queda en control de calidad hasta la decisión de empleo.",
    },
    {
      kind: "choice",
      q: "Se consumió por error un lote equivocado. ¿Cómo se corrige en SAP?",
      options: ["Borrando el documento de material y volviendo a consumir el lote bueno","Con una anulación (movimiento 262) y una desviación","Editando la cantidad del consumo a cero","No se puede corregir"],
      answer: 1,
      explain: "SAP no borra documentos: se anulan con otro documento y el error se investiga como desviación.",
    },
    {
      kind: "choice",
      q: "¿Qué transacción registra la decisión de empleo?",
      options: ["COR1","MIGO","QA11","MMBE"],
      answer: 2,
      explain: "QA11 registra la decisión de empleo del lote de inspección.",
    },
    {
      kind: "choice",
      q: "¿Qué estado debe tener un material para poder usarlo en producción?",
      options: ["En cuarentena, pendiente","Liberado (aprobado)","Bloqueado para inspección","Cualquiera"],
      answer: 1,
      explain: "Solo los materiales aprobados por calidad pueden consumirse.",
    },
    {
      kind: "choice",
      q: "¿Por qué un error en un dato maestro es más grave que en un dato de transacción?",
      options: ["Porque los datos maestros solo los puede corregir el proveedor de SAP","Porque afecta a todos los lotes que usan ese dato","Porque un dato maestro no se puede corregir nunca","No es más grave"],
      answer: 1,
      explain: "El dato maestro se reutiliza en cada operación: su error se multiplica.",
    },
    {
      kind: "choice",
      q: "Un instrumento exporta «2,5» y el LIMS lo lee como 25. ¿Qué ha fallado?",
      options: ["El instrumento, que está mal calibrado","El separador decimal en la interfaz","El analista, que tecleó mal el valor","Nada"],
      answer: 1,
      explain: "Coma y punto decimal son una trampa clásica; la validación de la interfaz debe probarlo.",
    },
    {
      kind: "choice",
      q: "Contabilizaste por error una salida 261 de 120 kg. ¿Con qué clase de movimiento se anula, según la regla de SAP?",
      options: ["102, la anulación de una entrada","122, devolución a producción","262, la clase original más uno","311, traslado entre almacenes"],
      answer: 2,
      explain: "La clase de anulación es la clase original más uno: la de 101 es 102 y la de 261 es 262. Quedan los dos documentos.",
    },
    {
      kind: "choice",
      q: "¿Qué tipo de stock de SAP corresponde a la cuarentena que define ICH Q7?",
      options: ["Libre utilización, porque el lote ya está físicamente en el almacén","Bloqueado, porque cualquier lote nuevo se considera rechazado","Stock en tránsito, porque el lote aún va de camino a la planta","En control de calidad, a la espera de que se apruebe o se rechace"],
      answer: 3,
      explain: "ICH Q7 define la cuarentena como el estado de un material aislado física o eficazmente hasta decidir si se aprueba o se rechaza: es el stock en control de calidad.",
    },
    {
      kind: "choice",
      q: "El API PA-50 está gestionado por QM y su lote está en control de calidad. Un compañero propone pasarlo a libre con una 321 porque «el análisis ya salió bien». ¿Qué le dices?",
      options: ["Que vale, porque la 321 traspasa de control de calidad a libre","Que no: en materiales con QM el traspaso lo hace la decisión de empleo","Que vale, siempre que lo anote después en la hoja de producción","Que no: primero hay que bloquearlo con una 343 y luego liberarlo"],
      answer: 1,
      explain: "Según la documentación de SAP, la 321 no se usa en materiales gestionados por QM: solo la decisión de empleo de Calidad saca el lote del stock de control de calidad.",
    },
  ],
};
