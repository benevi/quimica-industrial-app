// Ayudas al alcance de la mano para quien empieza: qué significa cada alarma e interlock del R-204 y qué se hace.
// Material didáctico sobre un equipo ficticio: en planta manda el procedimiento vigente (SOP).

export type Ayuda = { significa: string; hacer: string };

export const AYUDA_ALARMA: Record<string, Ayuda> = {
  TAHH: {
    significa: "La masa ha llegado a 80 °C con adición: la reacción está dando más calor del que la camisa puede quitar.",
    hacer: "El interlock I-02 ya ha parado la dosificadora y puesto frío al máximo. No vuelvas a adicionar hasta que la masa esté en 68–75 °C. Avisa al jefe de turno.",
  },
  TAH: {
    significa: "La masa pasa de 75 °C durante la adición: te acercas al límite de la hoja.",
    hacer: "Baja el caudal de B o para la dosificadora hasta que la masa vuelva por debajo de 75 °C. Comprueba que la camisa está enfriando.",
  },
  TAL: {
    significa: "La masa está por debajo de 68 °C con adición: el reactivo B reacciona despacio y se acumula.",
    hacer: "Para la dosificadora y deja que la masa recupere temperatura. No subas el caudal para «compensar»: acumularías más.",
  },
  TDA: {
    significa: "Las dos sondas de la masa (TI-204A y TI-204B) marcan distinto: una de las dos miente.",
    hacer: "Compara con la camisa y la tendencia: la que no se mueve suele ser la mala. Pasa el control a la sonda buena (TT-204B en TIC-204) y avisa a instrumentación.",
  },
  DTH: {
    significa: "La camisa y la masa se diferencian en más de 50 °C: el vidrio puede agrietarse por choque térmico.",
    hacer: "Usa el control en cascada, que no deja pasar de 50 °C. En manual, acerca la camisa a la temperatura de la masa.",
  },
  PAH: {
    significa: "La presión del reactor pasa de 0,5 bar g.",
    hacer: "Mira por qué: ¿hierve sin condensador?, ¿venteo cerrado?, ¿nitrógeno abierto a mano? Quita calor y comprueba el condensador y el PIC-204.",
  },
  PAHH: {
    significa: "La presión llega a 1,5 bar g. El interlock I-03 corta calor, adición y nitrógeno.",
    hacer: "No rearmes nada hasta saber la causa. Avisa ya al jefe de turno. Si sigue subiendo, el disco de ruptura actuará a 3 bar g.",
  },
  PAL: {
    significa: "El reactor está por debajo de la presión atmosférica con producto dentro: puede entrar aire.",
    hacer: "Pon el control de presión PIC-204 en automático: mete nitrógeno hasta la consigna.",
  },
  PDH: {
    significa: "Hay presión entre el disco de ruptura y la válvula de seguridad: el disco ya no cierra bien.",
    hacer: "Avisa a mantenimiento. El disco tendrá que cambiarse; hasta entonces no se debe presurizar más de lo normal.",
  },
  LAH: { significa: "El nivel pasa del 85 %.", hacer: "Para la carga: con esta receta el reactor debe quedar a la mitad." },
  LAHH: { significa: "Nivel del 90 %: el interlock I-04 cierra la carga.", hacer: "Comprueba cuánto has cargado (FQ-204) y avisa: hay más líquido del previsto." },
  OAH: {
    significa: "Hay más de un 2 % de oxígeno con disolvente dentro: la atmósfera puede arder.",
    hacer: "Para cualquier carga, pon el PIC-204 en automático para meter nitrógeno y avisa. Busca por dónde entra aire.",
  },
  SAL: {
    significa: "El agitador está parado o va lento mientras se adiciona. El interlock I-01 para la dosificadora.",
    hacer: "No adiciones sin agitación: el reactivo se acumularía sin mezclarse. Averigua por qué está parado.",
  },
  AGT: {
    significa: "El motor del agitador ha disparado por sobreintensidad.",
    hacer: "Deja la adición parada. No rearmes el motor sin comprobar la causa y sin permiso del jefe de turno. Avisa.",
  },
  FAH: {
    significa: "El caudal de B pasa de 720 kg/h (12 kg/min): más de lo que la camisa puede enfriar.",
    hacer: "Baja la consigna del FIC-205 a 600 kg/h como pide la hoja.",
  },
  CWL: {
    significa: "La unidad de la camisa se ha quedado sin agua de torre: no puede enfriar.",
    hacer: "Si estás adicionando, para la dosificadora o pasa el frío a glicol en TIC-204J. Avisa a mantenimiento.",
  },
  CCL: {
    significa: "El condensador no tiene agua y la masa está caliente: el vapor no se condensa.",
    hacer: "Quita calor (baja la consigna de masa o pon la camisa en manual al 0 %) y avisa. Comprueba el agua del E-204.",
  },
  N2L: {
    significa: "La red de nitrógeno ha perdido presión: el reactor no puede mantenerse inerte.",
    hacer: "Avisa enseguida. No hagas vacío ni nada que meta aire; mantén el reactor cerrado.",
  },
  BAL: {
    significa: "Baja el líquido de barrera del cierre del agitador.",
    hacer: "Rellénalo con la bomba manual del M-204S y avisa: si baja solo, el cierre pierde.",
  },
  EMI: {
    significa: "Sale vapor de tolueno por el venteo: el condensador no da abasto o hay demasiado calor.",
    hacer: "Quita calor y comprueba el agua del condensador E-204. Cada kilo que sale es una emisión y disolvente perdido.",
  },
  PSV: {
    significa: "El disco de ruptura se ha roto o la válvula de seguridad está abierta: el reactor ha descargado presión.",
    hacer: "Corta calor y adición, avisa al jefe de turno y sigue la instrucción de emergencia.",
  },
  SAM: {
    significa: "El agitador gira con menos de 500 L dentro: la turbina no está cubierta y vibra.",
    hacer: "Para el agitador (o no lo arranques) hasta que haya líquido suficiente.",
  },
  ENE: {
    significa: "Falta la corriente: motores, bombas y unidad de camisa están parados.",
    hacer: "Espera a que vuelva y entonces arranca en orden: primero el agitador, luego el control de temperatura. Avisa.",
  },
  FPS: {
    significa: "El caudalímetro de B marca caudal con la dosificadora parada: está entrando reactivo sin querer.",
    hacer: "Cierra la válvula manual de aislamiento XV-205 en el FIC-205 y avisa.",
  },
  JDV: {
    significa: "La camisa no sigue la consigna que le pide su controlador: algo falla en la unidad de la camisa.",
    hacer: "Compara la salida del TIC-204J con la temperatura de camisa. Si no responde, avisa a mantenimiento y no empieces la adición.",
  },
};

export const AYUDA_INTERLOCK: Record<string, string> = {
  "I-01": "Averigua por qué se paró el agitador. Si el motor ha disparado, no lo rearmes sin permiso del jefe de turno y avisa. Si solo estaba parado, arráncalo a 90 rpm y, con la masa entre 68 y 75 °C, vuelve a poner en marcha la dosificadora.",
  "I-02": "Espera a que la masa baje de 80 °C; luego vuelve a la cascada y retoma la adición solo con la masa entre 68 y 75 °C.",
  "I-03": "Se rearma cuando la presión baja de 1,5 bar g. Antes de volver a calentar, encuentra la causa.",
  "I-04": "Se rearma cuando el nivel baja del 90 %. No sigas cargando.",
  "I-05": "Termina la inertización (oxígeno por debajo del 2 %) antes de cargar.",
};
