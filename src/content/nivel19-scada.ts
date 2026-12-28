import type { Lesson } from "./types";

export const scadaEHistoriador: Lesson = {
  slug: "scada-e-historiador",
  level: 19,
  order: 3,
  title: "SCADA, historiador y datos de proceso",
  titleEn: "SCADA, process historian and process data",
  minutes: 40,
  summary: "Qué hay detrás de cada dibujo de la pantalla de supervisión, qué guarda el historiador (etiqueta, valor, hora y calidad), por qué el muestreo y la compresión por banda muerta pueden esconder un pico, por qué importa la hora, cómo se diagnostica con una tendencia, qué datos son registro GMP y quién puede cambiar qué, por qué una captura o un Excel no son el dato original y qué haces si ves un dato raro.",
  body: `
En la lección [DCS, PLC, SCADA y recetas](/leccion/dcs-scada-recetas) viste qué hace cada sistema. Aquí miramos lo que interesa a sistemas y a calidad: **el camino del dato** y sus riesgos.

### El viaje de una temperatura
1. La sonda **Pt100** del reactor convierte la temperatura en una resistencia; el transmisor la envía como señal de **4–20 mA**.
2. El **PLC** (autómata programable) lee la señal en cada ciclo (milisegundos) y la convierte a °C con su **escalado** (por ejemplo, 4 mA = 0 °C y 20 mA = 150 °C).
3. El **SCADA** (sistema de supervisión, control y adquisición de datos) la publica como una **variable** (*tag*), por ejemplo "R201_TT01". Cada lectura tiene **valor**, **marca de tiempo** (*timestamp*) y **calidad** (buena, dudosa, mala si el sensor falla).
4. El **historiador** la guarda en su base de datos de series temporales; de ahí salen las **tendencias** (*trends*) que se adjuntan al lote.
5. El **MES** (sistema de ejecución de fabricación) o el informe de lote leen del historiador los valores que el registro necesita.

### Riesgos para la integridad del dato
- **Compresión del historiador**: para no guardar millones de puntos, el historiador descarta los que no cambian más de una **banda muerta** (*deadband*) o se ajustan a una línea (algoritmo *swinging door*). Si la banda es demasiado ancha, **un pico de temperatura puede desaparecer** del registro. Los parámetros de compresión de las variables GMP (las que importan para la calidad según las normas de correcta fabricación) se justifican y se prueban en la validación.
- **Interpolación**: un gráfico dibuja líneas entre puntos guardados; lo que se ve entre dos puntos **no se midió**.
- **Hora**: si el reloj del PLC y el del servidor no coinciden, los eventos salen desordenados. Todos se sincronizan.
- **Escalado o calibración mal configurados**: el sistema muestra un número exacto pero falso.
- **Usuarios genéricos**: muchas HMI (pantallas de operación) antiguas tienen un usuario "OPERADOR" compartido. Así ninguna acción es **atribuible**. Lo correcto es usuario personal; si el equipo no lo permite, se ponen controles compensatorios (registro en papel de quién está en el puesto) y se planifica su sustitución.

### Alarmas y eventos: también son registros GMP
El SCADA guarda un **registro de alarmas y eventos** (*alarm and event log*): cuándo saltó una alarma, quién la **reconoció** (*acknowledge*) y cuándo, y cada **cambio de consigna** (*setpoint*) con su usuario. Si una temperatura se salió de rango, QA (garantía de calidad) lo verá aquí aunque nadie lo haya escrito en la hoja.

### Impresiones y datos electrónicos
Una impresión del gráfico es útil, pero **no sustituye** al dato electrónico: no tiene todos los metadatos (calidad, audit trail). El Anexo 11 (apartado 8) pide poder obtener **copias impresas claras** de los datos guardados electrónicamente, y que en los registros que soportan la liberación del lote se indique si algún dato ha cambiado desde que se introdujo.

---

**A fondo.** En SCADA, historiador y datos de proceso seguiste el viaje de una temperatura hasta el gráfico; en [DCS, PLC, SCADA y recetas](/leccion/dcs-scada-recetas), las pantallas y los estados de los equipos, y en [Alarmas, enclavamientos y sistemas de seguridad](/leccion/alarmas-y-enclavamientos), la vida de una alarma. Aquí bajamos al dato: qué es cada número de la pantalla, cómo lo guarda el historiador (*process historian*), cuándo te engaña una tendencia y qué vale como registro del lote.

Los códigos de equipo, las horas y los valores numéricos de esta lección son **valores de ejemplo**, salvo los que se citan de una norma o de otra lección.

### Detrás de cada dibujo hay una etiqueta
El libro libre de instrumentación de Tony Kuphaldt (*Lessons in Industrial Instrumentation*, capítulo de las interfaces persona-máquina) explica que las pantallas modernas funcionan **por etiquetas** (*tag-based*): cada objeto gráfico está asociado al menos a una etiqueta, y cada etiqueta apunta a un dato de la memoria del controlador mediante una base de datos de etiquetas guardada en la pantalla. Un dibujo de válvula no «es» la válvula: es un componente que lee una etiqueta y cambia de color según su valor.

Es un *frontend* que lee y escribe en una API (interfaz de programación), con campos de solo lectura y campos editables. El mismo libro da dos reglas de diseño:

- Las etiquetas que vienen de **entradas reales** (un pulsador, un final de carrera, una sonda) se configuran **de solo lectura** en la pantalla: si la pantalla pudiera escribirlas, se pelearía con la señal de campo.
- **Nunca más de un elemento escribe en el mismo dato.** Si el programa del controlador y un botón de la pantalla escriben a la vez en el mismo bit, uno gana y otro pierde, con resultados extraños. Es una condición de carrera.

Añade que la pantalla puede restringir lo que ve y cambia cada usuario según sus privilegios, y que una buena interfaz parte de saber **la información mínima** que el usuario necesita ver y manejar. Existen normas específicas sobre diseño de pantallas de proceso, pero son de pago y ningún documento gratuito leído para esta lección las reproduce, así que aquí no se dan sus reglas.

### El historiador por dentro: cuatro columnas
Kuphaldt explica que guardar datos durante mucho tiempo ocupa mucha memoria, así que el controlador solo «sirve» el valor actual y la pantalla o el historiador guardan el pasado. Piensa en una tabla de series temporales con cuatro columnas:

| Etiqueta | Marca de tiempo | Valor | Calidad |
|---|---|---|---|
| R204_TI204A | 22/11/2026 10:14:20 | 70,2 | Buena |
| R204_TI204A | 22/11/2026 10:14:30 | 70,3 | Buena |
| R204_TI204A | 22/11/2026 10:14:40 | 70,3 | Dudosa |

La **calidad** (*quality* o *status*) dice si el valor es de fiar. Kuphaldt lo explica con los instrumentos de bus de campo: cada señal viaja con su estado, buena, mala o dudosa (*good, bad, uncertain*), y un estado más fino da el motivo, como «fallo del sensor». Ojo: ante una entrada mala, un bloque puede estar configurado para mantener el último valor bueno, y eso, en una tendencia, parece una línea plana. La FDA (guía de 2018 *Data Integrity and Compliance With Drug CGMP*, pregunta 1b) recuerda que un dato no significa nada sin sus metadatos.

### Muestreo: lo que pasa entre dos fotos no existe
Kuphaldt lo explica con una imagen: muestrear una señal es como seguir un objeto en movimiento haciéndole fotos fijas. **Lo que cambia entre dos muestras no lo detecta el sistema** y no aparece en los datos. Da además dos reglas:

- El teorema de Nyquist fija como mínimo absoluto **dos muestras** por ciclo de la oscilación que quieres ver.
- Lo realista es **diez o más** muestras por ciclo.

Con muy pocas muestras aparece el **solapamiento** (*aliasing*): el sistema «ve» una oscilación mucho más lenta de la real. Kuphaldt subraya lo peligroso: el dato es completamente falso pero completamente creíble.

**Cuenta 1.** Una temperatura oscila con un periodo de 2 min, es decir, 120 s. Con la regla de diez muestras por ciclo hace falta guardar un punto cada 120 / 10 = **12 s** como mucho. El mínimo de Nyquist sería 120 / 2 = 60 s, y con él la oscilación apenas se distinguiría.

**Cuenta 2.** Con un punto por minuto (10:00:00 y 10:01:00), un pico que va de las 10:00:10 a las 10:00:50 no cae en ninguna muestra: en la tendencia **no ha ocurrido**.

### Compresión por banda muerta: el pico que se queda en el camino
Aunque se muestree deprisa, el historiador no suele guardarlo todo. La forma más sencilla de compresión funciona así: se guarda un valor nuevo **solo si se aleja del último guardado más que la banda muerta** (*deadband*). Si no, se descarta. Hay variantes, como la puerta giratoria (*swinging door*) de más arriba; aquí va el principio, calculado a mano.

**Cuenta 3.** Valores de ejemplo. El último punto guardado es 60,0 °C. La hoja pide no pasar de 61,0 °C. La sonda da una lectura cada 10 s:

| Segundo | Lectura | Banda de 1,5 °C | Banda de 0,5 °C |
|---|---|---|---|
| 10 | 60,2 | Descarta | Descarta |
| 20 | 60,6 | Descarta | Guarda 60,6 |
| 30 | 61,1 | Descarta | Descarta |
| 40 | 61,4 | Descarta | Guarda 61,4 |
| 50 | 61,3 | Descarta | Descarta |
| 60 | 60,9 | Descarta | Descarta |
| 70 | 60,4 | Descarta | Guarda 60,4 |
| 80 | 60,1 | Descarta | Descarta |

1. Con banda de 1,5 °C, una lectura solo se guarda si pasa de 60,0 + 1,5 = 61,5 °C o baja de 60,0 − 1,5 = 58,5 °C. Ninguna lo hace: la tendencia dibuja una línea plana en 60,0 °C.
2. Pero tres lecturas (61,1; 61,4 y 61,3 °C) superaron el límite de 61,0 °C durante unos 30 s, con un máximo de 61,4 °C. El registro dice «todo bien» y no es verdad.
3. Con banda de 0,5 °C se guardan tres puntos y el máximo, 61,4 °C, queda registrado.

La regla que te llevas: **con compresión, la tendencia puede esconder cualquier subida menor que la banda**. Por eso la banda de las variables críticas se elige, se justifica y se prueba en la validación, y se cambia solo con control de cambios (anexo 11 de las GMP europeas, las normas de correcta fabricación, punto 10). No la toca el operador. Si una alarma saltó y la tendencia no lo muestra, ese desacuerdo se comunica: apunta a compresión o muestreo mal ajustados.

### La hora: el dato que ordena todos los demás
El historiador recibe datos de varios controladores, y las alarmas, las acciones del operador y el MES (sistema de ejecución de fabricación) tienen cada uno su reloj. Si no coinciden, la historia del lote se desordena.

**Cuenta 4.** El reloj del controlador del reactor va 4 min por detrás de la hora oficial. La alarma de temperatura alta aparece con hora 10:14. El cambio de consigna de la camisa, registrado por el servidor con la hora correcta, aparece a las 10:16. Leído tal cual, la alarma saltó **antes** de su causa. Corregido: 10:14 + 4 min = **10:18**: primero el cambio de consigna y dos minutos después la alarma. Sin corregir, la investigación buscaría otra causa.

Lo que piden las guías:

- PIC/S PI 041-1 (2021; PIC/S es la cooperación internacional de inspecciones farmacéuticas), apartado 9.5: el reloj del sistema operativo debe estar **sincronizado** con el de los sistemas conectados, y el acceso a todos los relojes, restringido a personal autorizado.
- La guía de la FDA de 2003 sobre el alcance de Part 11 (*Scope and Application*) pide que las marcas de tiempo se usen sabiendo con claridad qué referencia horaria emplean, y que la documentación del sistema lo explique. El ejemplo de UTC frente a hora local lo tienes en [Audit trail y firma electrónica](/leccion/audit-trail-y-firma-electronica).

Para ALCOA+ (los principios de integridad de datos: atribuible, legible, contemporáneo, original y exacto, más completo, coherente, duradero y disponible), la hora sostiene dos atributos: **contemporáneo** (se registró cuando pasó) y **coherente** (los hechos aparecen en orden lógico). Lo tienes desarrollado en [ALCOA+: datos en los que se puede confiar](/leccion/alcoa-plus).

### Leer una tendencia para diagnosticar
En la lección del sistema de control viste las escalas, la rampa, el escalón y la lectura congelada. Tres hábitos más:

**Elige la ventana de tiempo.** Una ventana corta (30 min, 2 h) enseña el detalle (una oscilación); una larga (8 h o el lote entero), la forma del lote (una rampa lenta).

**Mira PV, SP y OUT juntas.** Kuphaldt explica que un registro con las tres es muy útil para diagnosticar. Una salida que se mueve mucho mientras la PV sigue a la consigna **no es un problema**: el controlador está compensando perturbaciones. Lo sospechoso es otra cosa: la PV se separa de la consigna y la salida está ya al 100 %. El controlador pide todo lo que puede y no basta: falta capacidad (camisa sucia, poco caudal del fluido térmico, una válvula que no abre del todo).

**Compara con un lote de referencia.** La forma más potente de leer una tendencia es superponerla a la del lote anterior o a una curva de referencia de lotes buenos, que en la industria suele llamarse **curva dorada** (*golden batch*). Lo que cambia entre ambas es tu pista.

**Cuenta 5.** En [El reactor y sus servicios](/leccion/reactor-y-servicios) calculaste que calentar 2610 kg de 20 a 70 °C pide 221850 kJ y que, con 50 kW de media, se tarda 221850 / 50 = 4437 s, unos **74 min**. La pendiente media es 50 / 74 = 0,68 °C/min. Hoy la camisa solo entrega 40 kW de media (valor de ejemplo): 221850 / 40 = 5546 s, unos **92 min**, y la pendiente baja a 50 / 92 = 0,54 °C/min. La rampa tarda un 25 % más. La causa no está escrita en la curva, pero la lista de sospechosos sí:

| Lo que ves en la tendencia | Qué puede ser | Qué compruebas |
|---|---|---|
| Rampa más lenta que en los lotes anteriores, camisa más caliente de lo habitual respecto a la masa | Pared sucia: el coeficiente U baja y pasa menos calor con la misma diferencia | El tiempo de calentamiento de los últimos lotes: si se alarga lote a lote, algo se ensucia |
| Rampa más lenta y camisa que no llega a su consigna | Poco caudal o poca potencia del fluido térmico | Salida del lazo de camisa, bombas y válvulas del servicio |
| Rampa más lenta tras un cambio en el agitador | Agitación baja: también baja U | Velocidad del agitador frente a la hoja |

En el simulador de planta lo puedes practicar: la avería «Sonda de temperatura congelada» deja fija TI-501A mientras TI-501B sigue moviéndose (alarma TDA-501), y con «Falta de vapor» la masa apenas se calienta.

### El historiador como registro GMP
No todo lo que guarda el historiador es registro del lote, pero mucho sí. La guía de la FDA de 2018 (pregunta 12) lo resume: cuando se generan para cumplir un requisito GMP, **todos los datos pasan a ser registro GMP**. ICH Q7, la guía de GMP del Consejo Internacional de Armonización para principios activos, pide en el registro de lote (6.52) los **resultados reales de los parámetros críticos del proceso**, las fechas y horas y toda desviación observada. El anexo 11 (punto 1) pide basar en una evaluación de riesgos documentada el alcance de la validación y de los controles de integridad de datos; en la práctica, esa evaluación dice qué etiquetas son críticas.

| Dato del sistema | ¿Registro del lote? |
|---|---|
| Tendencia de la temperatura de reacción, si es parámetro crítico | Sí |
| Registro de alarmas y eventos del periodo del lote | Sí: muestra lo que pasó aunque nadie lo escribiera |
| Cambios de consigna y de modo, con usuario, hora y motivo | Sí: es el audit trail |
| Temperatura de un servicio sin impacto en el producto | Según la evaluación de riesgos |

**El audit trail de las consignas.** Cada cambio de consigna o de modo deja la entrada anterior, quién y cuándo (ICH Q7, 5.43; Part 11, 11.10(e)) y su motivo (anexo 11, punto 9). Cómo se revisa lo tienes en [Audit trail y firma electrónica](/leccion/audit-trail-y-firma-electronica).

**Quién puede cambiar qué.** Part 11 pide limitar el acceso a personas autorizadas (11.10(d)), comprobar que cada persona solo hace las operaciones para las que tiene permiso (11.10(g)) y comprobaciones del sistema que impongan el orden permitido de pasos (11.10(f)). La FDA (pregunta 4) recomienda limitar **por medios técnicos** la capacidad de cambiar parámetros de proceso y datos, y dar el papel de administrador a personas independientes de quienes generan el contenido. Un reparto típico, de ejemplo:

| Papel | Puede | No puede |
|---|---|---|
| Operador | Consignas dentro de los límites de la hoja, modos que permita el procedimiento, reconocer alarmas | Límites de alarma, banda muerta del historiador, pantallas, relojes |
| Ingeniería | Cambiar la configuración con control de cambios | Liberar lotes |
| Administrador | Usuarios y permisos | Generar o aprobar datos de lote |

Un caso útil: la FDA (pregunta 5) admite **cuentas compartidas de solo lectura** para ver datos, porque no permiten modificar nada; para cualquier acción, en cambio, cada persona usa su usuario.

### Si ves un dato raro
| Lo que ves | Qué haces | Qué no haces nunca |
|---|---|---|
| Lectura congelada: plana mientras el proceso cambia, o con calidad dudosa | Comparas con otra sonda o un indicador local, avisas, anotas hora y valores | Seguir el lote fiándote de ella |
| Hueco en la tendencia | Anotas desde cuándo y hasta cuándo, registras a mano lo que pida el procedimiento de contingencia y avisas | Rellenarlo de memoria o copiar valores de otro lote |
| Hora mal en una pantalla o en un equipo | Avisas y anotas la diferencia con el reloj de referencia | Cambiar tú el reloj |

ICH Q7 pide controles contra la omisión de datos, con el ejemplo de un sistema apagado que no captura (5.43), admite un segundo medio de registro (5.49) y pide registrar e investigar los incidentes (5.46), igual que el anexo 11 (punto 13). Un hueco o un reloj desajustado no los arreglas tú: los haces visibles.

Los códigos, valores y repartos de permisos de esta lección son ejemplos. En planta manda siempre el procedimiento vigente (SOP): él dice qué pantallas usas, qué datos son críticos y cómo se exportan y se archivan en tu empresa.
`,
  plant: `
En el lote 26-0412 la temperatura de reacción debía mantenerse en 55–60 °C. El gráfico impreso muestra una línea plana a 58 °C. Pero el registro de alarmas del SCADA tiene una alarma de alta temperatura a las 10:14, reconocida a las 10:15 por el usuario "mgarcia". Al revisar, se ve que la banda muerta de esa variable estaba en 5 °C: el historiador no guardó el pico de 61,8 °C. Se abre una desviación y se corrige la compresión con control de cambios.

---

**A fondo.**

Planta de vidrio, reactor R-501, lote LT-2611-09 del intermedio ficticio AX-22. Turno de mañana. Al empezar el calentamiento con vapor, Andrés abre la tendencia de 8 h y superpone la del lote anterior, como pide la hoja. El lote anterior llegó de 20 a 70 °C en 74 min; este va por 45 °C a los 47 min, con una pendiente de unos 0,53 °C/min. La presión de la camisa está en la consigna de PCV-501, pero la temperatura de camisa TI-501J va por debajo de la de saturación de ese vapor.

No sube la presión del vapor: la hoja fija su límite, y en un reactor vitrificado un escalón grande es un choque térmico. Avisa a la jefa de turno, que llama a mantenimiento. La red de vapor está bien: el purgador de la camisa no saca el condensado, que se acumula abajo y tapa superficie. Lo cambian cuando el reactor queda libre. Andrés anota en la hoja la hora de inicio y fin del calentamiento y la referencia del aviso.

A las 11:32, ya en la adición, la sonda de masa TI-501A marca 72,0 °C durante seis minutos sin moverse ni una décima; TI-501B sube de 72,1 a 73,4 °C. La calidad de TI-501A pasa a dudosa. Andrés cambia el control a TI-501B, como indica el procedimiento, avisa a instrumentación y anota las dos lecturas con su hora.

Por la tarde, calidad pide la temperatura de la adición para la revisión. Un compañero propone mandar una captura de la tendencia. La supervisora genera en su lugar el informe validado del historiador con las etiquetas, el periodo y la calidad de cada punto, y lo adjunta al expediente con la referencia de la consulta. La captura queda solo como ilustración.
`,
  batchRecord: `
- **Tendencias** de temperatura, presión y agitación del historiador, adjuntas al lote o revisadas en pantalla.
- **Informe de alarmas y eventos** del periodo del lote.
- En la hoja: tu reconocimiento y comentario de cada alarma relevante.

---

**A fondo.**

- **Tendencias** de los parámetros críticos que indique la hoja (por ejemplo, temperatura de masa y camisa durante el calentamiento y la adición), como informe del historiador con sus etiquetas, periodo y referencia, no como captura.
- **Hora de inicio y fin** de cada calentamiento o enfriamiento, para compararla con los lotes anteriores.
- **Cambios de consigna y de modo** que hayas hecho, con su motivo, que deben coincidir con el audit trail del sistema.
- **Lecturas comprobadas** en otra sonda o en un indicador local cuando una medida parezca congelada, con su hora.
- **Incidencias de datos**: huecos en la tendencia (desde y hasta), relojes desajustados (diferencia observada), calidad dudosa o mala de una etiqueta crítica, con la referencia del aviso.
- Si hubo contingencia, los valores tomados a mano en el formato de papel, con la hora del reloj de referencia.
`,
  esencial: { minutes: 15, quiz: 3, summary: "Qué pasa con una medida desde el sensor hasta el gráfico del lote, y dónde puede perderse o falsearse." },
  terms: [
    { es: "Variable de proceso", en: "Tag", def: "Nombre con el que el SCADA identifica una medida o una orden, con su valor, hora y calidad." },
    { es: "Marca de tiempo", en: "Timestamp", def: "Fecha y hora asociadas a un dato." },
    { es: "Banda muerta", en: "Deadband", def: "Variación mínima para que el sistema guarde un nuevo valor." },
    { es: "Tendencia", en: "Trend", def: "Gráfico de una variable a lo largo del tiempo." },
    { es: "Reconocer una alarma", en: "Acknowledge an alarm", def: "Confirmar en el sistema que el operador ha visto la alarma; queda registrado con usuario y hora." },
    { es: "Consigna", en: "Setpoint", def: "Valor que el sistema de control intenta mantener." },
    { es: "Historiador de proceso", en: "Process historian", def: "Base de datos de series temporales que guarda, para cada etiqueta, el valor, la marca de tiempo y la calidad durante años." },
    { es: "Etiqueta", en: "Tag", def: "Nombre de un dato del sistema de control (una medida, una consigna, un estado) al que se asocian los objetos de la pantalla y los registros del historiador." },
    { es: "Base de datos de etiquetas", en: "Tag database", def: "Tabla de la pantalla que relaciona cada etiqueta con un dato de la memoria del controlador y con su permiso de lectura o escritura." },
    { es: "Calidad del dato", en: "Data quality (status)", def: "Metadato que indica si un valor es de fiar: buena, dudosa o mala, por ejemplo por sensor roto o fallo de comunicación." },
    { es: "Periodo de muestreo", en: "Sampling interval", def: "Tiempo entre dos lecturas guardadas. Lo que ocurre entre ellas no queda registrado." },
    { es: "Solapamiento", en: "Aliasing", def: "Error por muestrear demasiado despacio: el sistema ve una oscilación más lenta que la real, falsa pero creíble." },
    { es: "Compresión por banda muerta", en: "Deadband compression", def: "Técnica del historiador que solo guarda un valor nuevo si se aleja del último guardado más que la banda; puede esconder subidas menores que ella." },
    { es: "Salida del controlador", en: "Controller output (OUT)", def: "Lo que el controlador pide al elemento final, de 0 a 100 %. Si está al 100 % y la medida no llega, falta capacidad." },
    { es: "Curva dorada", en: "Golden batch", def: "Tendencia de referencia de uno o varios lotes buenos con la que se compara el lote en curso." },
    { es: "Sincronización horaria", en: "Time synchronisation", def: "Ajuste de los relojes de todos los sistemas conectados a una misma referencia, con acceso restringido." },
    { es: "Registro dinámico", en: "Dynamic record", def: "Registro electrónico que permite interactuar con el dato (ampliar, reprocesar, buscar); una captura o un papel son estáticos." },
    { es: "Cuenta de solo lectura", en: "Read-only account", def: "Usuario que puede ver datos pero no modificar nada; la FDA la admite compartida solo para consultar." },
  ],
  quiz: [
    {
      kind: "choice",
      q: "¿Qué riesgo tiene una banda muerta demasiado ancha en el historiador?",
      options: ["Que el historiador guarde demasiados datos y se llene el disco","Que se pierdan picos o cambios reales del proceso","Que la HMI vaya lenta al dibujar las tendencias","Ninguno"],
      answer: 1,
      explain: "El historiador descarta los cambios menores que la banda; un pico corto puede no quedar guardado.",
    },
    {
      kind: "choice",
      q: "Una HMI solo tiene un usuario «OPERADOR» para todo el turno. ¿Qué principio ALCOA+ incumple?",
      options: ["Legible","Atribuible","Duradero","Disponible"],
      answer: 1,
      explain: "Con un usuario compartido no se sabe quién hizo cada acción.",
    },
    {
      kind: "choice",
      q: "Una señal de 4–20 mA está escalada a 0–150 °C. ¿Qué temperatura corresponde a 12 mA?",
      options: ["60 °C","75 °C","90 °C","120 °C"],
      answer: 1,
      explain: "12 mA está a mitad del rango de 4 a 20 mA, así que corresponde a la mitad de 0–150 °C: 75 °C.",
    },
    {
      kind: "number",
      q: "Una presión oscila con un periodo de 3 min. Siguiendo la regla práctica de guardar al menos 10 muestras por ciclo, ¿cada cuántos segundos como máximo debe guardar el historiador un punto?",
      answer: 18,
      tolerance: 0.02,
      unit: "s",
      explain: "3 min son 180 s. Con 10 muestras por ciclo: 180 / 10 = 18 s como máximo entre muestras.",
    },
    {
      kind: "choice",
      q: "En la tendencia, la temperatura de reacción es una línea plana en 60,0 °C, pero el registro de alarmas muestra una alarma de temperatura alta a las 03:10. ¿Qué haces?",
      options: ["Lo comunico: la compresión o el muestreo pueden estar escondiendo el pico","Doy por buena la tendencia, porque el historiador guarda todos los valores","Borro la alarma del registro para que el lote quede coherente con la curva","Pido a ingeniería que me deje bajar yo la banda muerta de esa etiqueta"],
      answer: 0,
      explain: "Con compresión por banda muerta o un muestreo lento, una subida corta o menor que la banda puede no guardarse. El desacuerdo entre alarma y tendencia se comunica; la banda la cambia ingeniería con control de cambios.",
    },
    {
      kind: "number",
      q: "El último valor guardado de una temperatura es 70,0 °C y la banda muerta de compresión es 2,0 °C. Con la compresión simple de la lección, ¿qué temperatura tiene que superar la lectura para que el historiador guarde un punto nuevo hacia arriba?",
      answer: 72,
      tolerance: 0.001,
      unit: "°C",
      explain: "Solo se guarda un valor que se aleje del último guardado más que la banda: 70,0 + 2,0 = 72 °C. Cualquier subida que no pase de ahí queda fuera de la tendencia.",
    },
    {
      kind: "number",
      q: "El reloj del controlador va 3 min por detrás de la hora oficial. Una alarma aparece en su registro a las 14:20. ¿A qué hora oficial ocurrió? Da la respuesta como minutos después de las 14:00.",
      answer: 23,
      tolerance: 0.001,
      unit: "min",
      explain: "Si el reloj va retrasado, la hora real es la registrada más el retraso: 14:20 + 3 min = 14:23, es decir, 23 min después de las 14:00.",
    },
    {
      kind: "choice",
      q: "Calentando, la temperatura de masa se separa poco a poco de su consigna y la salida del lazo de la camisa lleva diez minutos al 100 %. ¿Qué indica la tendencia?",
      options: ["Que el controlador está mal sintonizado y hay que pasarlo a manual","Que falta capacidad de calentar: camisa sucia, poco caudal o válvula","Que la sonda de masa está congelada y la lectura no sirve de nada","Que todo es normal, porque una salida que se mueve no es un problema"],
      answer: 1,
      explain: "Con la salida al máximo, el controlador ya pide todo lo que puede y no basta. La causa está en la capacidad de transmitir calor: pared sucia, poco caudal o potencia del fluido térmico, una válvula que no abre del todo.",
    },
    {
      kind: "number",
      q: "Un calentamiento de 20 a 70 °C suele tardar 74 min. Hoy la tendencia muestra una pendiente media de 0,5 °C/min. Si se mantiene, ¿cuántos minutos tardará en total?",
      answer: 100,
      tolerance: 0.02,
      unit: "min",
      explain: "Hay que subir 70 − 20 = 50 °C. A 0,5 °C/min: 50 / 0,5 = 100 min, 26 min más que lo habitual: motivo para comparar con los lotes anteriores y avisar.",
    },
    {
      kind: "choice",
      q: "La tendencia de un reactor tiene un hueco de 25 minutos esta madrugada por una caída de comunicación. ¿Qué haces?",
      options: ["Copio los valores del mismo tramo del lote anterior, que es muy parecido","Dibujo a mano una línea recta entre los dos extremos del hueco","No hago nada, porque lo que no guarda el sistema no forma parte del lote","Anoto desde y hasta cuándo, uso el registro de contingencia y aviso"],
      answer: 3,
      explain: "ICH Q7 (5.43) pide controles contra la omisión de datos y (5.46) registrar e investigar los incidentes; el anexo 11 (13) pide comunicarlos y evaluarlos. El hueco se hace visible, nunca se rellena.",
    },
    {
      kind: "choice",
      q: "Un técnico de procesos quiere consultar tendencias desde la oficina con una cuenta compartida del historiador. ¿Qué dice la guía de la FDA de 2018?",
      options: ["Que nunca se admiten cuentas compartidas, ni siquiera para ver datos","Que se admiten si la cuenta es de solo lectura y no permite modificar","Que se admiten siempre que la contraseña se cambie cada semana","Que se admiten para cualquier acción si lo autoriza el supervisor"],
      answer: 1,
      explain: "La FDA (pregunta 5) admite cuentas compartidas de solo lectura para ver datos, porque no permiten modificar nada; cualquier acción tiene que ser atribuible a una persona con su propio usuario.",
    },
    {
      kind: "choice",
      q: "En la pantalla del reactor ves que la hora del sistema va 6 minutos adelantada respecto al reloj de referencia de la sala. ¿Qué haces?",
      options: ["Aviso y anoto la diferencia; no cambio el reloj","Corrijo yo la hora del sistema para que cuadre","Anoto en la hoja la hora del móvil a partir de ahora","Resto 6 min de memoria a todo lo que anote hoy"],
      answer: 0,
      explain: "PIC/S PI 041-1 (9.5) pide relojes sincronizados y acceso a ellos restringido a personal autorizado. El operador avisa y deja constancia de la diferencia para que se pueda reconstruir el orden de los hechos.",
    },
  ],
};
