import type { Lesson } from "./types";

export const sistemasIsa95: Lesson = {
  slug: "sistemas-isa-95",
  level: 18,
  order: 1,
  title: "El mapa de sistemas: de los sensores al ERP",
  titleEn: "The plant systems map (ISA-95 / Purdue model)",
  minutes: 15,
  summary: "Qué programas hay en una planta de API, en qué capa vive cada uno y qué datos se pasan entre ellos.",
  body: `
En una planta GMP (que cumple las normas de correcta fabricación, *Good Manufacturing Practice*) no hay "un programa": hay una **cadena de sistemas**, cada uno con su trabajo. Para ordenarlos se usa la norma **ISA-95** (internacional: **IEC 62264**), que los coloca en **niveles**, desde el proceso físico hasta el negocio.

### Los niveles de ISA-95

| Nivel | Qué hay | Ejemplos | Ritmo de los datos |
|---|---|---|---|
| **4. Negocio y logística** | Planificación, compras, stock, ventas | **ERP** (planificación de recursos empresariales, *Enterprise Resource Planning*; p. ej. SAP S/4HANA) | Días, semanas |
| **3. Gestión de operaciones** | Cómo se fabrica y se analiza cada lote | **MES** (*Manufacturing Execution System*), **LIMS** (sistema del laboratorio, *Laboratory Information Management System*), historiador de planta, gestión de almacén (*Warehouse Management System*, WMS) | Turnos, horas, minutos |
| **2. Supervisión** | Ver y mandar sobre el proceso | **SCADA** (supervisión y adquisición de datos), pantallas **HMI** (*Human-Machine Interface*), estaciones del **DCS** (sistema de control distribuido) | Segundos |
| **1. Control básico** | Leer sensores y mover actuadores | **PLC** (autómata programable), controladores, tarjetas de entradas y salidas (E/S) | Milisegundos |
| **0. Proceso físico** | El reactor y sus instrumentos | Sondas de temperatura, válvulas, bombas | Tiempo real |

No todos los textos colocan igual el controlador: algunos ponen los instrumentos en el nivel 1 y todo el control (PLC, DCS, SCADA y pantallas) en el 2. El orden es el mismo: abajo lo físico y rápido, arriba el negocio y lo lento.

El **modelo Purdue** es la misma idea aplicada a redes y ciberseguridad (lo verás en la lección de ciberseguridad).

### IT y OT: dos mundos
- **IT** (*Information Technology*): niveles 3–4. Servidores, bases de datos, aplicaciones web. Lo primero es la **confidencialidad** de los datos.
- **OT** (*Operational Technology*): niveles 0–2. Equipos que mueven el proceso en tiempo real. Lo primero es la **disponibilidad** y la **seguridad de las personas**: un PLC no se puede reiniciar "para instalar una actualización" con el reactor a 80 °C.

### Cómo viaja un lote por los sistemas
1. El **ERP** crea la **orden de proceso**: qué producto, cuántos kg, con qué materiales.
2. El **MES** la recibe y la convierte en instrucciones paso a paso (la hoja de producción electrónica).
3. El **DCS/PLC** ejecuta la receta: abre válvulas, calienta, dosifica.
4. Los sensores mandan las medidas al **historiador**; el MES recoge las que necesita el registro del lote.
5. El **LIMS** gestiona las muestras de control y sus resultados.
6. Al final, el MES informa al ERP de **consumos** y **producto obtenido**, y el LIMS de la **decisión de calidad**, que cambia el estado del lote en el ERP.

### Otros sistemas que también son GMP
- **eQMS** (*electronic Quality Management System*): desviaciones, CAPA (acciones correctivas y preventivas), control de cambios, reclamaciones.
- **Gestor documental** (*DMS, Document Management System*): procedimientos (SOP) y su versión vigente.
- **GMAO** (*CMMS, Computerized Maintenance Management System*): mantenimiento y calibraciones.
- **Sistema de datos cromatográficos** (*CDS*): los datos crudos del HPLC (cromatógrafo de líquidos de alta resolución).

Un sistema es **GMP** (o *GxP*, cualquiera de las buenas prácticas reguladas) si crea, guarda o procesa datos que sirven para decidir sobre la calidad del producto. Si lo es, tiene que estar **validado**: en principios activos lo exige la parte II de las GMP europeas (ICH Q7, guía del Consejo Internacional de Armonización, apartado 5.40), y el **Anexo 11** sirve de referencia europea para hacerlo.

### El "sistema de registro"
Para cada dato hay que saber **dónde vive el original** (*system of record*). Si el peso de una carga lo registra la báscula y pasa al MES, el registro GMP es el del MES. Una copia en Excel nunca es el original.

### Cuando un sistema se cae
El apartado 16 del anexo 11, «Continuidad de negocio», dice: para la disponibilidad de los sistemas informatizados que soportan procesos críticos, deben preverse medidas que aseguren la continuidad de esos procesos si el sistema se avería (por ejemplo, un sistema manual o alternativo). El tiempo necesario para poner en marcha la alternativa debe basarse en el riesgo y ser adecuado para cada sistema y para el proceso que soporta. Y estas medidas deben estar documentadas y probadas adecuadamente.

Tres consecuencias para ti:

- **Hay un plan para cada sistema, y no es el mismo.** El tiempo de reacción se decide por riesgo.
- **El plan está escrito y ensayado.** Suelen ser formularios de contingencia en papel, aprobados y numerados: sabe dónde están antes de necesitarlos.
- **Volver es parte del plan.** ICH Q7 admite registrar datos por un segundo medio además del ordenador (5.49) y pide un sistema de respaldo cuando una avería pudiera hacer perder registros para siempre (5.48). Cuando vuelve el sistema, lo que se anotó en papel se incorpora según el procedimiento, con referencia a la hoja de contingencia; si se teclean datos críticos, el anexo 11 (apartado 6) pide una comprobación adicional, por una segunda persona o por medios electrónicos validados.

Qué cambia según el piso que se cae (es orientativo; manda tu procedimiento):

| Se cae | Qué sigue funcionando | Qué haces |
|---|---|---|
| ERP | Planta, MES y LIMS, con lo que ya tenían | Sigues el lote; los movimientos de stock esperan |
| MES | El DCS sigue controlando el proceso | Pasas a la hoja de contingencia en papel |
| Historiador | El control y las pantallas en tiempo real | Anotas a mano los valores que pida el procedimiento |
| LIMS | El análisis puede seguir; el registro se retrasa | Etiquetas y registras la muestra como diga la contingencia |
| Interfaz entre dos sistemas | Cada sistema por separado | Anotas lo que no se transmite y avisas |
| Controlador del DCS | No es un fallo de registro: es un fallo de control | Llevas el equipo a posición segura según procedimiento de emergencia |

En todos los casos: anotas la hora de la caída y de la vuelta, avisas, no reconstruyes de memoria y la incidencia se registra y evalúa (anexo 11, apartado 13; ICH Q7, 5.46).

Los sistemas, códigos y cantidades de esta lección son ficticios. En planta manda siempre el procedimiento vigente (SOP).
`,
  plant: `
Lote 26-0412 del intermedio ficticio **INT-12**. A las 7:00 el ERP libera la orden de proceso 1000231. En la tableta del MES aparece el paso "Cargar 180,0 kg de tolueno". El DCS abre la válvula de dosificación y el caudalímetro totaliza 180,2 kg; el historiador guarda la curva de caudal y el MES registra el total. A media mañana tomas el IPC (control en proceso): el LIMS imprime la etiqueta. Cuando calidad toma la decisión de empleo, el lote pasa en el ERP de **"en control de calidad"** a **"libre utilización"**.

Cinco sistemas distintos han tocado el mismo lote, y todos dejan rastro.
`,
  batchRecord: `
- Número de **orden de proceso** del ERP en la cabecera.
- Datos que llegan **automáticamente** de equipos (pesos, temperaturas): llevan una marca que indica su origen.
- Número de muestra del LIMS en cada IPC.
- Referencias a desviaciones abiertas en el eQMS, si las hay.
`,
  terms: [
    { es: "ISA-95", en: "ISA-95 / IEC 62264", def: "Norma que ordena los sistemas de una fábrica en niveles, del proceso físico al ERP." },
    { es: "Modelo Purdue", en: "Purdue model", def: "Modelo de referencia de capas de red industrial, usado para separar IT y OT." },
    { es: "Tecnología de operación", en: "Operational Technology (OT)", def: "Sistemas que controlan el proceso físico en tiempo real: PLC, DCS, SCADA." },
    { es: "Sistema de gestión de calidad electrónico", en: "eQMS", def: "Software para desviaciones, CAPA, control de cambios y reclamaciones." },
    { es: "Gestión de mantenimiento asistida por ordenador", en: "CMMS (GMAO)", def: "Sistema que planifica y registra el mantenimiento y las calibraciones." },
    { es: "Sistema de registro", en: "System of record", def: "El sistema donde vive el dato original con su audit trail." },
    { es: "Historiador", en: "Data historian", def: "Base de datos que recoge las medidas del sistema de control a intervalos regulares y las guarda durante años." },
    { es: "Interfaz", en: "Interface", def: "Conexión por la que dos sistemas intercambian datos; debe validarse para que la transferencia sea correcta y completa." },
    { es: "Continuidad de negocio", en: "Business continuity", def: "Medidas previstas, documentadas y probadas para seguir trabajando si un sistema crítico se avería." },
    { es: "Hoja de contingencia", en: "Contingency form", def: "Formulario en papel aprobado que sustituye al sistema caído y luego se adjunta al registro del lote." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿En qué nivel de ISA-95 está el MES?",
      options: ["Nivel 1","Nivel 2","Nivel 3","Nivel 4"],
      answer: 2,
      explain: "El MES gestiona las operaciones de fabricación (nivel 3), entre el ERP (nivel 4) y el control de planta (niveles 1–2).",
    },
    {
      kind: "choice",
      q: "¿Qué prioriza la OT frente a la IT?",
      options: ["La confidencialidad de los datos de producción","La disponibilidad y la seguridad del proceso","La velocidad de la red entre oficina y planta","El diseño de las pantallas"],
      answer: 1,
      explain: "En planta, parar o reiniciar un controlador puede ser peligroso; la prioridad es que el proceso siga funcionando con seguridad.",
    },
    {
      kind: "choice",
      q: "El peso de una carga lo envía la báscula al MES y alguien lo copia también en un Excel. ¿Cuál es el dato original?",
      options: ["El del Excel","El del MES","Los dos por igual","Ninguno"],
      answer: 1,
      explain: "El sistema de registro es el MES, que lo recibe directamente con su audit trail. El Excel es una copia no controlada.",
    },
    {
      kind: "choice",
      q: "¿Qué sistema cambia el estado del lote a «libre utilización» cuando calidad lo aprueba?",
      options: ["El PLC, que bloquea el lote en planta","El historiador, que guarda los datos del lote","El ERP, a partir de la decisión registrada","La HMI"],
      answer: 2,
      explain: "El ERP guarda el estado de stock de cada lote; la decisión de calidad (desde el LIMS o el módulo QM) lo cambia.",
    },
    {
      kind: "choice",
      q: "A media fase de calentamiento, el ERP de la empresa deja de funcionar por una avería en el centro de datos. El DCS y el MES siguen bien. ¿Qué le pasa al reactor?",
      options: ["Se para el calentamiento, porque la orden de fabricación ya no existe","El DCS pasa solo a manual y tienes que llevar la temperatura a mano","Nada: el control vive en el DCS y el ERP no interviene en segundos","Hay que abortar el lote y empezarlo otra vez cuando vuelva el ERP"],
      answer: 2,
      explain: "El ERP trabaja en días y semanas y no manda sobre las válvulas. El control sigue en el controlador; lo que espera son los movimientos de stock, que se envían cuando el ERP vuelve.",
    },
    {
      kind: "number",
      q: "El MES se cae a las 02:10 y vuelve a las 04:40. El procedimiento de contingencia pide anotar la temperatura cada 15 min, empezando 15 min después de la caída y terminando en la hora de recuperación. ¿Cuántas lecturas anotas en papel?",
      answer: 10,
      tolerance: 0.001,
      unit: "lecturas",
      explain: "De 02:10 a 04:40 van 150 min; 150 / 15 = 10 lecturas, de 02:25 a 04:40.",
    },
    {
      kind: "choice",
      q: "Tras una caída del MES, tienes que introducir en el sistema las lecturas que anotaste en la hoja de contingencia. ¿Qué pide el anexo 11 para estos datos críticos tecleados a mano?",
      options: ["Nada especial, porque ya estaban firmados en papel por ti","Que se borren las hojas de papel para que no haya dos originales","Una comprobación adicional, por otra persona o por medios validados","Que los introduzca el jefe de turno con su propio usuario y firma"],
      answer: 2,
      explain: "El anexo 11 (apartado 6) pide, para datos críticos introducidos a mano, una comprobación adicional de su exactitud por un segundo operador o por medios electrónicos validados. La hoja en papel se conserva y se adjunta al lote.",
    },
  ],
};
