// Casos «¿Qué harías si…?» de la planta de vidrio (R-501, la misma del simulador de planta): una situación de turno
// con varias decisiones seguidas. Cada opción explica por qué es buena o mala. Todo es ficticio (equipos, cantidades,
// límites); lo que se enseña sale de las lecciones enlazadas, que tienen sus fuentes en docs/fuentes/.
// Ids estables: se guardan en quimica-app:casos-planta:v1. Para añadir un caso, añádelo al final con id nueva.

export type OpcionCaso = {
  texto: string;
  /** Por qué es buena o mala. Se muestra al elegirla. */
  porque: string;
};

export type DecisionCaso = {
  /** Lo que pasa ahora (puede quedar vacío si sigue directamente de la decisión anterior) */
  situacion: string;
  pregunta: string;
  opciones: OpcionCaso[];
  /** Índice de la mejor opción */
  buena: number;
};

export type CasoPlanta = {
  id: string;
  titulo: string;
  /** Equipo o fase del lote, para la lista */
  equipo: string;
  /** Planteamiento: cada elemento es un párrafo */
  planteamiento: string[];
  decisiones: DecisionCaso[];
  /** Lo que hay que llevarse del caso */
  recuerda: string[];
  /** Lecciones donde se explica (slugs) */
  lecciones: string[];
};

export const casosPlanta: CasoPlanta[] = [
  {
    id: "centrifuga-vibra",
    titulo: "La centrífuga vibra en la segunda carga",
    equipo: "Centrífuga C-552",
    planteamiento: [
      "Turno de noche. Estás descargando la suspensión del R-501 a la centrífuga C-552 en varias cargas. La primera fue bien: torta uniforme, aguas madres claras hacia el T-541.",
      "En la segunda carga, al subir a 800 rpm para escurrir, notas que la centrífuga vibra más que antes y el ruido cambia. En el panel aparece el aviso de vibración alta.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué haces primero?",
        opciones: [
          { texto: "Subir a 1000 rpm: con más fuerza la torta se reparte sola", porque: "Al revés: una torta mal repartida desequilibra la cesta y, a más velocidad, la fuerza del desequilibrio crece. Subir rpm es lo más peligroso que puedes hacer." },
          { texto: "Bajar la velocidad o parar, como diga la SOP, y avisar", porque: "Con la cesta desequilibrada se reduce la velocidad (en el simulador, a 300 rpm o menos) o se para, como diga la SOP, y se avisa. Las vibraciones pueden dañar rodamientos, eje y anclajes." },
          { texto: "Seguir hasta acabar la carga y avisar al terminar", porque: "Una vibración que crece no se deja para luego: el daño mecánico puede ser rápido y la centrífuga gira con mucha energía." },
          { texto: "Abrir la tapa un momento para ver cómo ha quedado repartida la torta", porque: "Nunca se abre una centrífuga en movimiento. Las tapas tienen enclavamiento por algo." },
        ],
        buena: 1,
      },
      {
        situacion: "Has bajado a 300 rpm y la vibración ha bajado. El jefe de turno viene y te pregunta qué crees que ha pasado.",
        pregunta: "¿Cuál es la causa más probable?",
        opciones: [
          { texto: "La torta ha quedado más gruesa en un lado de la cesta al entrar la suspensión", porque: "Es la causa típica: la alimentación tiene que entrar a la velocidad de carga y repartirse por igual. Una torta desigual es una masa descentrada que gira." },
          { texto: "Las aguas madres salen más claras que en la primera carga", porque: "Que el filtrado salga claro es buena señal, no causa de vibración." },
          { texto: "El T-541 está casi lleno y frena la salida del filtrado", porque: "El nivel del depósito de aguas madres no desequilibra la cesta. Sí habría que vigilarlo para no rebosar, pero es otro tema." },
        ],
        buena: 0,
      },
      {
        situacion: "Mantenimiento revisa la centrífuga y, con el visto bueno del jefe de turno, se sigue a velocidad baja hasta acabar la carga.",
        pregunta: "¿Qué anotas en la hoja?",
        opciones: [
          { texto: "Nada: al final no se rompió nada", porque: "Todo lo que se sale de lo normal es un dato del lote. Si no se anota, nadie puede investigarlo ni evitar que se repita." },
          { texto: "Hora, velocidad, qué hiciste, a quién avisaste y qué se decidió", porque: "Con hora y firma, en el momento. Calidad decide después si es una desviación y qué impacto tiene." },
          { texto: "Solo «vibración» en el margen, para no llenar la hoja de notas largas", porque: "Una nota sin hora ni detalle no sirve para investigar. Las observaciones van completas y en su sitio." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "Vibración en una centrífuga: se baja la velocidad o se para, nunca se sube.",
      "Nunca se abre la tapa con la cesta girando.",
      "La incidencia se anota con hora en la hoja, aunque no haya roto nada.",
    ],
    lecciones: ["centrifuga", "buenas-practicas-documentacion"],
  },
  {
    id: "filtrado-turbio",
    titulo: "Las aguas madres salen turbias",
    equipo: "Filtro-secador FN-551",
    planteamiento: [
      "Estás filtrando en el FN-551. Por el visor de la línea de aguas madres hacia el T-541 el líquido debería salir claro, como en los lotes anteriores.",
      "A los diez minutos ves que sale turbio, con sólido blanco en suspensión. La presión del filtro es normal y el caudal de filtrado es incluso algo mayor de lo habitual.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué indica, sobre todo, que salga sólido con el filtrado y que el caudal sea mayor?",
        opciones: [
          { texto: "Que la tela está colmatada y hay que limpiarla con disolvente", porque: "Una tela colmatada hace lo contrario: el caudal cae y el filtrado sigue claro." },
          { texto: "Que la tela puede estar rota o mal asentada en su junta", porque: "Sólido en el filtrado y más caudal apuntan a un paso por la tela: rotura, junta mal asentada o tela mal montada." },
          { texto: "Que la cristalización ha dado cristales muy finos, que es buena señal", porque: "El rendimiento se mide en la torta, no en el filtrado. Producto en las aguas madres es producto perdido." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Qué haces?",
        opciones: [
          { texto: "Seguir filtrando: luego se recupera el sólido del T-541", porque: "Recuperar producto de las aguas madres es un reproceso que decide calidad, no el operador. Seguir solo aumenta la pérdida y mezcla el problema." },
          { texto: "Subir la presión de nitrógeno para acabar antes de que se pierda más", porque: "Más presión empuja más sólido por la rotura y puede agrandarla." },
          { texto: "Parar la filtración, avisar al jefe de turno y no tocar las aguas madres del T-541", porque: "Se para, se avisa al jefe de turno y se deja todo como está: el T-541 tiene producto y su destino lo decide calidad." },
        ],
        buena: 2,
      },
      {
        situacion: "Mantenimiento abre el filtro con el permiso de trabajo y encuentra la tela rasgada junto a la junta.",
        pregunta: "¿Qué pasa con el lote?",
        opciones: [
          { texto: "Calidad abre una desviación y decide qué se hace con el producto", porque: "Es una desviación: calidad evalúa el impacto (pérdida, posible contaminación con fibras de la tela) y decide el reproceso, si se puede." },
          { texto: "Se cambia la tela y se sigue filtrando, porque la pérdida ha sido pequeña", porque: "La tela se cambia, pero el lote ha tenido un hecho anormal que hay que documentar y evaluar." },
          { texto: "Se rechaza el lote sin más: el operador lo marca como no conforme", porque: "Puede que sí, pero no lo decide el operador ni se hace sin investigar: a veces el producto se puede recuperar con un procedimiento aprobado." },
        ],
        buena: 0,
      },
    ],
    recuerda: [
      "Filtrado turbio y más caudal: tela rota o mal asentada. Filtrado claro y caudal que cae: tela colmatada.",
      "Lo que hay en el depósito de aguas madres no se toca hasta que calidad decida.",
      "Recuperar o refiltrar es un reproceso: lo aprueba calidad.",
    ],
    lecciones: ["filtros", "desviaciones"],
  },
  {
    id: "secado-no-llega",
    titulo: "El secado no llega a la humedad pedida",
    equipo: "Filtro-secador FN-551",
    planteamiento: [
      "Llevas seis horas secando en el FN-551 con vacío y la camisa caliente. La hoja pide LOD (pérdida por secado, *loss on drying*) de 0,5 % o menos. La muestra de hace una hora dio 1,8 % y la de ahora, 1,7 %.",
      "En los lotes anteriores, a estas alturas ya estaba por debajo del 1 %. Miras el vacuómetro: el vacío es peor que otras veces y la temperatura del producto ha subido más deprisa.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué te dicen el vacío peor y la temperatura que sube, con la humedad casi parada?",
        opciones: [
          { texto: "Que el producto ya está seco: la temperatura sube porque no queda disolvente", porque: "La temperatura sube cuando se evapora poco, pero eso no dice que esté seco. Lo dice la LOD, y la LOD sigue en 1,7 %." },
          { texto: "Que puede estar entrando aire y el vacío ya no basta para evaporar", porque: "Una entrada de aire (junta de la tapa, válvula) estropea el vacío: el disolvente ya no hierve a la temperatura de la camisa y el secado casi se para." },
          { texto: "Que hay que esperar más: el secado siempre va lento al final", porque: "Al final va más lento, sí, pero aquí hay un síntoma claro de otra cosa: el vacío es peor que en los lotes buenos." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Subes la temperatura de la camisa por encima de lo que dice la hoja para compensar?",
        opciones: [
          { texto: "Sí, unos grados más no hacen daño y el lote recupera el retraso", porque: "El límite de temperatura protege al producto: por encima puede degradarse, cambiar de forma cristalina o fundir. No se cambia por tu cuenta." },
          { texto: "No: aviso para que se busque la fuga y sigo sin salirme de la hoja", porque: "Se corrige la causa (la entrada de aire), no el síntoma. En el simulador, subir la camisa por encima de 60 °C con esta avería es un error." },
          { texto: "Sí, pero solo si lo anoto después en las observaciones con la hora", porque: "Anotarlo no lo hace correcto. Un cambio de parámetro necesita autorización antes, no después." },
        ],
        buena: 1,
      },
      {
        situacion: "Mantenimiento encuentra la junta de la tapa mal asentada. Se repara, el vacío vuelve a su valor y dos horas después la LOD da 0,4 %.",
        pregunta: "¿Qué haces con el producto?",
        opciones: [
          { texto: "Envasar ya: está dentro de límite y el lote va con retraso", porque: "Casi: primero hay que dejarlo todo anotado y seguir lo que diga la hoja (enfriar, romper el vacío con nitrógeno, muestra final)." },
          { texto: "Anotar la incidencia y seguir los pasos de la hoja", porque: "La LOD cumple, pero la entrada de aire es una incidencia: con disolvente inflamable, el aire que entra sube el oxígeno dentro del filtro. Calidad decide si es desviación." },
          { texto: "Repetir la LOD un par de veces hasta que salga más baja", porque: "Repetir hasta que salga lo que quieres no es aceptable. El resultado válido se registra tal cual." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "Que el producto esté seco lo dice la LOD, no la temperatura.",
      "Si el secado se para, mira el vacío: una entrada de aire es una causa típica.",
      "No se suben temperaturas fuera de la hoja para compensar: se corrige la causa.",
    ],
    lecciones: ["secaderos", "filtros", "aire-y-nitrogeno"],
  },
  {
    id: "vidrio-desconchado",
    titulo: "Ves un punto oscuro en el vidrio del reactor",
    equipo: "Reactor vitrificado R-501",
    planteamiento: [
      "Paso 1 del lote: comprobaciones previas. Con la linterna por la mirilla revisas el interior del R-501, que está limpio y seco.",
      "Cerca de la boca de carga ves una pequeña mancha oscura con borde irregular en el vidrio. No la recuerdas de otras veces. La hoja pide cargar ácido acético y anhídrido acético dentro de una hora.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué puede ser y por qué importa?",
        opciones: [
          { texto: "Suciedad del lote anterior que saldrá en la próxima limpieza", porque: "Puede ser suciedad, pero no lo sabes. Si es un desconchado, el acero queda al descubierto." },
          { texto: "Un desconchado del vidrio: el acero queda al aire y el ácido lo ataca", porque: "El vidrio protege el acero. Donde falta, el ácido ataca el acero: corrosión del equipo y hierro en el producto." },
          { texto: "Un reflejo de la linterna en la curva del fondo del reactor", porque: "Puede ser, pero ante la duda se avisa. Un reflejo no tiene borde irregular." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Qué haces?",
        opciones: [
          { texto: "Empezar a cargar: si es un desconchado, ya lo verán al acabar", porque: "Cargar ácido sobre un desconchado puede agrandarlo y contaminar el lote. Las comprobaciones previas existen para parar aquí." },
          { texto: "Rascar la mancha con una varilla para ver si sale", porque: "Nunca se golpea ni se rasca el vidrio con nada metálico: es justo así como se hacen los desconchados." },
          { texto: "No cargar, avisar y anotar lo que has visto", porque: "El reactor no se usa hasta que mantenimiento lo revise. Lo anotas con hora y lo describes." },
        ],
        buena: 2,
      },
      {
        situacion: "Mantenimiento consigna el reactor y hace el ensayo de chispa: salta chispa en ese punto.",
        pregunta: "¿Quién decide qué se hace ahora?",
        opciones: [
          { texto: "Tú, porque lo has encontrado y sabes exactamente dónde está", porque: "Tu trabajo era encontrarlo y avisar. La reparación y el uso del equipo los deciden otros." },
          { texto: "Mantenimiento con el fabricante, y calidad para los lotes", porque: "La reparación, por ejemplo con un tapón de tantalio, la deciden mantenimiento y el fabricante. Calidad evalúa si afecta a lotes anteriores." },
          { texto: "Nadie: se tapa con cinta de PTFE y se sigue", porque: "Un parche improvisado no está cualificado. Un equipo GMP solo se usa reparado y aprobado." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "En un reactor vitrificado, un desconchado deja el acero al aire: corrosión y metal en el producto.",
      "Nada metálico contra el vidrio: ni varillas, ni golpes con herramientas.",
      "Si ves un daño en las comprobaciones previas, no se carga: se avisa y se anota.",
    ],
    lecciones: ["materiales-y-corrosion-a-fondo", "reactor-y-servicios", "mantenimiento-gmp"],
  },
  {
    id: "choque-termico",
    titulo: "Prisa por calentar un reactor de vidrio",
    equipo: "Camisa del R-501",
    planteamiento: [
      "La masa del R-501 está a 20 °C y la hoja pide calentar a 60 °C con vapor por escalones de presión. Vas con retraso y un compañero te dice: «Abre el bypass de la reductora y meterás vapor a tope, que llega en nada».",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Por qué no se mete vapor a tope en una camisa de un reactor vitrificado con la masa fría?",
        opciones: [
          { texto: "Porque se gasta mucho vapor y se descompensa la red de la planta", porque: "Se gasta más, pero no es el motivo. El problema es el vidrio." },
          { texto: "Porque el vidrio se puede romper por choque térmico", porque: "El vidrio se dilata distinto que el acero. Con mucha diferencia de temperatura entre las dos caras, se puede agrietar o saltar. El fabricante da los límites en una gráfica." },
          { texto: "Porque la masa empieza a hervir junto a la pared y se evapora", porque: "A 20 °C la masa no hierve. El riesgo está en la pared del reactor." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Qué haces?",
        opciones: [
          { texto: "Abrir el bypass solo un momento y cerrarlo antes de que suba mucho", porque: "Un momento basta: la camisa se llena de vapor en segundos (en el simulador, con τ = 5 s) y el choque se produce enseguida." },
          { texto: "Calentar por escalones, como dice la hoja, aunque tarde más", porque: "Los escalones mantienen la diferencia de temperatura dentro de lo que permite el vidrio. El retraso se gestiona hablando, no saltándose la hoja." },
          { texto: "Meter agua caliente primero y luego vapor a tope", porque: "Ayuda al principio, pero después el salto a vapor a tope vuelve a ser un choque. Y no es lo que dice la hoja." },
        ],
        buena: 1,
      },
      {
        situacion: "Ya en caliente, al acabar la reacción, toca pasar de vapor a agua de torre para enfriar.",
        pregunta: "¿Qué es lo correcto?",
        opciones: [
          { texto: "Cerrar el vapor y abrir el agua de torre directamente sobre la camisa caliente", porque: "Agua fría sobre una camisa a más de 100 °C es otro choque térmico, ahora en frío. Además, el condensado mezclado puede dar golpes de ariete." },
          { texto: "Cerrar el vapor, drenar el condensado, soplar con N₂ y meter el agua despacio", porque: "Es el cambio de servicio a mano de la planta de vidrio: cerrar, drenar, soplar y entrar con el nuevo servicio con cuidado." },
          { texto: "Dejar que se enfríe sola toda la noche con la camisa vacía", porque: "Sería seguro para el vidrio, pero no es lo que pide la hoja y el lote tiene sus tiempos." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "En un reactor vitrificado se calienta y se enfría por escalones: el choque térmico rompe el vidrio.",
      "Nunca se abre el bypass de la reductora para ir más deprisa.",
      "El cambio de servicio de la camisa se hace cerrando, drenando y soplando con nitrógeno.",
    ],
    lecciones: ["reactor-y-servicios", "calor-vapor-intercambiadores", "materiales-y-corrosion-a-fondo"],
  },
  {
    id: "agitador-parado",
    titulo: "Se para el agitador en mitad de la adición",
    equipo: "R-501 y esfera HV-511",
    planteamiento: [
      "Estás en la adición: el anhídrido acético baja de la esfera HV-511 al R-501 por la reguladora FV-511, despacio, y la temperatura de la masa sube poco a poco, como debe.",
      "De repente el consumo del agitador cae a cero y salta la alarma de agitador parado. Llevas entrado aproximadamente la mitad del reactivo.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué es lo primero?",
        opciones: [
          { texto: "Cerrar la adición y comprobar que no entra más", porque: "Sin agitación, el reactivo que entra no se mezcla ni reacciona al ritmo normal: se acumula. Lo primero es dejar de añadir." },
          { texto: "Rearmar el motor del agitador enseguida, antes de que se acumule nada", porque: "Es el error peligroso: si hay reactivo acumulado sin reaccionar, al volver a mezclar puede reaccionar todo de golpe y desbocar la temperatura." },
          { texto: "Abrir más la adición para terminar antes de que pase algo", porque: "Echar más reactivo sin mezclar es aumentar lo acumulado. Es lo contrario de lo que hay que hacer." },
        ],
        buena: 0,
      },
      {
        situacion: "La adición está cerrada. La temperatura de la masa sigue estable y la camisa está fría.",
        pregunta: "¿Y ahora?",
        opciones: [
          { texto: "Rearrancar el agitador yo, porque la temperatura está bien", porque: "Que la temperatura esté estable ahora no dice cuánto reactivo queda sin reaccionar. El rearranque lo decide el responsable según el procedimiento." },
          { texto: "Avisar al jefe de turno, vigilar temperatura y presión y anotarlo todo con su hora", porque: "Avisas, vigilas (sin agitación el frío de la camisa apenas llega a la masa) y anotas cuándo se paró y cuánto había entrado." },
          { texto: "Vaciar el reactor por el fondo al T-541 para no correr riesgos", porque: "Descargar una masa a medio reaccionar sin un plan es otro riesgo. Las decisiones de emergencia siguen el procedimiento." },
        ],
        buena: 1,
      },
      {
        situacion: "Mantenimiento repara el agitador. El responsable de proceso revisa los datos y da la orden de rearrancar a baja velocidad contigo vigilando.",
        pregunta: "¿Qué vigilas al rearrancar?",
        opciones: [
          { texto: "Que el motor gire sin ruidos raros y sin subir de consumo", porque: "El motor es lo de menos: lo importante es cómo responde la masa." },
          { texto: "La temperatura y la presión de la masa, con la refrigeración preparada", porque: "Con la refrigeración preparada y el procedimiento a mano. Todo queda en la hoja y se abre una desviación." },
          { texto: "El nivel de la esfera HV-511, por si la válvula no cierra bien", porque: "La adición está cerrada: el nivel no debería moverse. Lo crítico es la masa del reactor." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "Agitador parado en una adición: primero se corta la adición.",
      "No rearranques el agitador por tu cuenta: puede haber reactivo acumulado.",
      "Vigila temperatura y presión, avisa y anota con hora.",
    ],
    lecciones: ["agitacion-a-fondo", "calor-vapor-intercambiadores", "alarmas-y-enclavamientos"],
  },
  {
    id: "limpieza-no-cumple",
    titulo: "La limpieza del reactor no cumple",
    equipo: "R-501, limpieza entre lotes",
    planteamiento: [
      "El lote ha terminado y has hecho la limpieza del R-501 con reflujo de disolvente, como dice el procedimiento. Has tomado la muestra del último enjuague y la has llevado al laboratorio.",
      "El laboratorio llama: el resto de producto en el enjuague está por encima del límite de limpieza. Mañana el reactor tiene programado otro producto.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué estado tiene ahora el reactor?",
        opciones: [
          { texto: "Limpio: ya se ha hecho la limpieza", porque: "Se ha hecho, pero no ha cumplido. Un equipo está limpio cuando la comprobación lo dice, no cuando se termina de limpiar." },
          { texto: "No apto hasta que una limpieza cumpla", porque: "La etiqueta de estado del equipo debe decirlo: no está listo." },
          { texto: "Apto, si el siguiente producto es parecido o del mismo cliente", porque: "Los límites de limpieza se fijan para evitar la contaminación cruzada de cualquier producto siguiente. «Parecido» no es un criterio." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Qué haces?",
        opciones: [
          { texto: "Repetir la limpieza según el procedimiento, tomar otra muestra y avisar", porque: "Se repite según el procedimiento, se vuelve a muestrear y se avisa, porque afecta a la planificación." },
          { texto: "Pedir al laboratorio que repita el análisis de la misma muestra, por si acaso", porque: "Repetir un análisis buscando otro resultado sin investigar es inaceptable. Si el laboratorio duda del resultado, lo investiga él según su procedimiento." },
          { texto: "Tomar la muestra de otro punto del reactor donde esté más limpio", porque: "El punto de muestreo está fijado en el procedimiento para ver lo peor. Cambiarlo es falsear el resultado." },
        ],
        buena: 0,
      },
      {
        situacion: "La segunda limpieza cumple.",
        pregunta: "¿Hay que contar a calidad lo de la primera?",
        opciones: [
          { texto: "No: lo que vale es el resultado final, que es el que cumple", porque: "Ocultar un resultado fuera de límite es grave. Quizá indica que el procedimiento de limpieza no basta y hay que revisarlo." },
          { texto: "Sí: los dos resultados quedan registrados", porque: "Todos los resultados quedan registrados. Si pasa a menudo, la limpieza no está validada de verdad y hay que mejorarla." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "Un equipo está limpio cuando la comprobación lo dice, no cuando se termina de limpiar.",
      "Ni se repite el análisis buscando otro resultado ni se cambia el punto de muestreo.",
      "Todos los resultados quedan registrados, también los que no cumplen.",
    ],
    lecciones: ["limpieza-de-equipos", "desviaciones", "alcoa-plus"],
  },
  {
    id: "relevo-no-cuadra",
    titulo: "Un dato del relevo no cuadra",
    equipo: "Relevo de turno, carga de disolvente",
    planteamiento: [
      "Entras de turno. En la hoja, el turno anterior firmó «Carga de ácido acético: 1200 L» en el paso 3. El compañero ya se ha ido.",
      "Al revisar el reactor ves que el nivel del R-501 te parece bajo para 1200 L, y el contador de la carga marca 1050 L.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué haces primero?",
        opciones: [
          { texto: "Corregir la hoja a 1050 L, que es lo que marca el contador", porque: "No puedes corregir un dato que no registraste tú: el principio de atribuible lo prohíbe. Y aún no sabes cuál es el dato bueno." },
          { texto: "Seguir el lote: lo firmó otro y la responsabilidad es suya", porque: "Si sigues con una carga que puede ser incorrecta, el error pasa a ser también tuyo. Los datos se comprueban en el relevo para esto." },
          { texto: "No seguir, avisar y comprobar el dato", porque: "Antes de seguir, se aclara. El jefe de turno puede localizar al compañero y revisar el registro del contador." },
        ],
        buena: 2,
      },
      {
        situacion: "El jefe de turno llama al compañero: dice que cargó en dos veces y que la segunda la apuntó antes de terminarla porque se acababa el turno.",
        pregunta: "¿Qué problema de integridad de datos hay?",
        opciones: [
          { texto: "Ninguno, solo ha sido un despiste de final de turno", porque: "El despiste es comprensible, pero rompe un principio básico." },
          { texto: "Se registró una cantidad antes de cargarla de verdad", porque: "ALCOA+ pide registrar en el momento lo que se ha hecho de verdad, nunca por adelantado." },
          { texto: "Que la hoja está en papel y no en el sistema", porque: "En papel o en electrónico, el principio es el mismo." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Cómo se arregla en la hoja?",
        opciones: [
          { texto: "Tachado que deje leer el dato, con fecha, firma y motivo", porque: "La corrección la hace quien registró el dato, o quien diga el procedimiento de correcciones, con una raya que deje leer el valor viejo. Y se abre una desviación: calidad decide si el lote se puede seguir y cómo se completa la carga." },
          { texto: "Con típex y el valor correcto encima, firmado por el jefe de turno", porque: "El dato original siempre tiene que poder leerse." },
          { texto: "Arrancando la página y rehaciéndola limpia con los datos buenos", porque: "Destruir un registro es de lo más grave que se puede hacer con una hoja GMP." },
        ],
        buena: 0,
      },
    ],
    recuerda: [
      "En el relevo se comprueban los datos; si algo no cuadra, no se sigue.",
      "No se corrige ni se firma un dato que hizo otro.",
      "Nada se registra antes de hacerlo.",
    ],
    lecciones: ["turno-y-factor-humano-a-fondo", "alcoa-plus", "buenas-practicas-documentacion"],
  },
  {
    id: "junta-condensador",
    titulo: "Huele a disolvente junto al condensador",
    equipo: "Condensador de vidrio E-521",
    planteamiento: [
      "Durante el reflujo del R-501, pasando junto al condensador de vidrio E-521 notas olor a ácido acético. Mirando con la linterna ves una gota que cae de una brida entre el condensador y el tubo SG-522.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Qué haces primero?",
        opciones: [
          { texto: "Apretar la brida con una llave para cortar la fuga", porque: "En equipos de vidrio las bridas se aprietan con un par y una secuencia fijados. Apretar en caliente y a ojo puede romper el vidrio. Es trabajo de mantenimiento." },
          { texto: "Alejarte, ponerte el EPI y avisar", porque: "Primero tu seguridad: es un vapor corrosivo e inflamable. Luego se avisa y se sigue el procedimiento." },
          { texto: "Poner un cubo debajo y seguir con el reflujo hasta acabar el paso", porque: "Un cubo recoge la gota, pero no quita el vapor del ambiente ni el riesgo de que la fuga crezca." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Qué decisión de proceso es razonable mientras llega el jefe de turno?",
        opciones: [
          { texto: "Subir el vapor para acabar antes el reflujo y parar después", porque: "Más vapor es más presión y más caudal de vapores por la brida que pierde: la fuga empeora." },
          { texto: "Bajar el calentamiento, como diga el procedimiento, mientras se decide qué hacer", porque: "Con menos vapores por el condensador, la fuga se reduce mientras se decide." },
          { texto: "Abrir la boca de hombre para que no suba la presión", porque: "Abrir el reactor con vapores inflamables dentro es crear una atmósfera explosiva fuera. Nunca." },
        ],
        buena: 1,
      },
      {
        situacion: "Mantenimiento cambia la junta de PTFE con el equipo frío y consignado.",
        pregunta: "¿Qué queda pendiente antes de seguir?",
        opciones: [
          { texto: "Nada: con la junta nueva ya no hay fuga y se puede seguir con el reflujo", porque: "Faltan cosas: comprobar que no hay fuga, registrar la intervención y que calidad valore el lote." },
          { texto: "Prueba de estanqueidad, registro y aviso a calidad", porque: "Una intervención de mantenimiento en un equipo con producto se registra y se evalúa." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "Ante una fuga: primero tu seguridad (alejarte y EPI), después avisar.",
      "En el vidrio no se aprieta nada a ojo: par y secuencia, y lo hace mantenimiento.",
      "Con vapores inflamables dentro, nunca se abre el reactor.",
    ],
    lecciones: ["tuberias-y-valvulas", "emergencias-y-residuos", "destilacion"],
  },
  {
    id: "etiqueta-materia-prima",
    titulo: "La etiqueta del contenedor no coincide",
    equipo: "Carga de materia prima",
    planteamiento: [
      "Vas a cargar el ácido salicílico. La hoja indica el lote de materia prima L-2611 y dice que está aprobado. En la zona de carga hay dos contenedores: uno con etiqueta de estado «Aprobado» y lote L-2611, y otro con etiqueta «Cuarentena» y lote L-2614.",
      "El primero está casi vacío. Con lo que tiene no llegas a la cantidad de la hoja.",
    ],
    decisiones: [
      {
        situacion: "",
        pregunta: "¿Puedes completar la carga con el contenedor L-2614?",
        opciones: [
          { texto: "Sí: es el mismo producto del mismo proveedor", porque: "El producto puede ser el mismo, pero el lote no está aprobado. En cuarentena no se usa, sea lo que sea." },
          { texto: "No: está en cuarentena y no es el lote de la hoja", porque: "Dos motivos: el estado (cuarentena) y la trazabilidad (no es el lote asignado al lote de producción)." },
          { texto: "Sí, si apunto el número de lote en la hoja junto al otro", porque: "Apuntarlo deja constancia del error, pero no lo hace aceptable. El material sigue sin aprobar." },
        ],
        buena: 1,
      },
      {
        situacion: "",
        pregunta: "¿Qué haces?",
        opciones: [
          { texto: "Cargar lo que hay del L-2611, parar y avisar", porque: "Si el lote se puede parar con carga parcial, se para según la hoja, se anota lo cargado y se avisa." },
          { texto: "Quitar la etiqueta de cuarentena, porque seguramente ya está analizado", porque: "Solo calidad cambia el estado de un material. Quitar o cambiar una etiqueta de estado es una falta muy grave." },
          { texto: "Cargar menos y no decir nada: el rendimiento saldrá algo más bajo", porque: "Cambiar la cantidad de la fórmula sin autorización es una desviación oculta. Las cantidades de la hoja no se tocan." },
        ],
        buena: 0,
      },
      {
        situacion: "Calidad libera otro contenedor aprobado del L-2611 y el jefe de turno te lo trae.",
        pregunta: "¿Qué compruebas antes de cargar?",
        opciones: [
          { texto: "Que el contenedor está cerrado y lo ha traído el jefe de turno", porque: "Hace falta, pero no basta." },
          { texto: "Material, lote, estado aprobado, fecha de reanálisis y envase, frente a la hoja", porque: "Es la comprobación de identidad que se hace en cada carga, aunque te lo traiga el jefe de turno." },
        ],
        buena: 1,
      },
    ],
    recuerda: [
      "Material en cuarentena no se usa nunca.",
      "Se carga el lote de materia prima que dice la hoja, no otro parecido.",
      "Solo calidad cambia el estado de un material.",
    ],
    lecciones: ["recepcion-y-cuarentena", "carga-e-inertizacion", "trazabilidad-y-distribucion"],
  },
];

export const getCasoPlanta = (id: string) => casosPlanta.find((c) => c.id === id);
