// Guía paso a paso del lote del R-204 para quien empieza: para cada paso de la hoja, qué conseguir, qué mandos
// tocar y con qué valores, qué mirar en pantalla, por qué se hace así y a qué velocidad de tiempo conviene ir.
// Los números cuadran con el modelo (model.ts) y con docs/simulador-reactor.md. Material didáctico sobre un
// equipo ficticio: en planta manda el procedimiento vigente (SOP).
import { type State, P, feedIndicado, fmt, nivel, o2, pAbs, pGauge, tmControl, volLiquido } from "./model";
import type { PasoId } from "./hoja";

export type Lectura = { tag: string; texto: string; ok: boolean | null };

export type PasoGuia = {
  /** Lo que hay que conseguir en este paso, en una frase. */
  objetivo: string;
  /** Acciones concretas: qué mando y qué valor. */
  hacer: string[];
  /** Por qué se hace así. */
  porque: string;
  /** Velocidad del tiempo recomendada y cuándo frenar. */
  tiempo?: string;
  /** Lecturas que hay que vigilar, con su valor actual y si ya cumplen (null si no aplica). */
  mirar: (s: State) => Lectura[];
  leccion?: { slug: string; titulo: string };
};

const L = {
  reactor: { slug: "reactor-y-servicios", titulo: "El reactor y sus servicios" },
  inert: { slug: "carga-e-inertizacion", titulo: "Carga de materiales e inertización" },
  calor: { slug: "frio-y-refrigeracion", titulo: "Intercambio de calor y frío" },
  termo: { slug: "calor-de-reaccion", titulo: "Calor de reacción y reacciones descontroladas" },
  lazos: { slug: "lazos-de-control", titulo: "Lazos de control y controladores PID" },
  instr: { slug: "medidas-de-proceso", titulo: "Medidas de proceso: temperatura, presión, nivel y caudal" },
};

const between = (v: number, lo: number, hi: number) => v >= lo && v <= hi;
/** La sonda de masa que usa el control (la que haya elegido el operador en TIC-204). */
const masaTag = (s: State) => (s.inputs.sondaB ? "TI-204B" : "TI-204A");

export const GUIA_PASOS: Record<PasoId, PasoGuia> = {
  previas: {
    objetivo: "Comprobar que el reactor y sus servicios están listos antes de tocar nada.",
    hacer: [
      "Lee cada dato en el sinóptico (el dibujo oscuro del reactor) y anótalo en la hoja con «Anotar».",
      "La etiqueta de estado la verías colgada en el equipo: en este lote el R-204 llega limpio y liberado.",
      "La válvula de fondo XV-204F, debajo del reactor, tiene que estar cerrada (en el sinóptico pone «cerrada»).",
      "Cuando todo cuadre, pulsa «Firmar el paso». Si algo no cuadra, no firmes: avisa.",
    ],
    porque:
      "Si el disco de ruptura ya tiene presión detrás, si falta líquido de barrera o si no hay nitrógeno, el lote empieza con un fallo escondido. Comprobar antes es más barato que parar a mitad.",
    mirar: (s) => [
      { tag: "PI-204D", texto: `${fmt(s.pDisco, 2)} bar g (debe ser 0,00)`, ok: s.pDisco <= 0.02 },
      { tag: "LI-204S", texto: `${fmt(s.barrera, 0)} % (40 a 80)`, ok: between(s.barrera, 40, 80) },
      { tag: "PI-N2", texto: `nitrógeno de red, debe ser 4,0 bar g o más`, ok: null },
      { tag: "XV-204F", texto: s.inputs.fondo ? "abierta" : "cerrada", ok: !s.inputs.fondo },
    ],
    leccion: L.reactor,
  },
  inertizacion: {
    objetivo: "Sacar el aire del reactor y dejarlo lleno de nitrógeno, con menos de un 2 % de oxígeno.",
    hacer: [
      "En el mando PIC-204: arranca la bomba de vacío P-206 y espera a que la presión baje a 200 mbar abs o menos.",
      "Para la bomba de vacío y abre el nitrógeno manual XV-204N hasta volver a unos 1000 mbar abs; entonces ciérralo.",
      "Eso es un ciclo. Repite hasta tener tres («ciclos hechos: 3» en el mando). Anota la presión mínima de cada uno.",
      "Anota el oxígeno final (AI-204) y pon el control automático del PIC-204 en marcha: mantendrá 0,05 bar g con nitrógeno.",
    ],
    porque:
      "Vas a cargar tolueno, que arde. Sin oxígeno no hay fuego. Cada ciclo diluye el aire: al bajar a 200 mbar queda una quinta parte del gas, y al rellenar con nitrógeno el oxígeno pasa de 21 % a 4,2 %, luego a 0,84 % y a 0,17 %.",
    tiempo: "×10 va bien: cada ciclo dura unos 8 minutos de planta.",
    mirar: (s) => [
      { tag: "PIC-204", texto: `${fmt(pAbs(s) * 1000, 0)} mbar abs`, ok: null },
      { tag: "AI-204", texto: `O₂ ${fmt(o2(s), 2)} % (menos de 2,0)`, ok: o2(s) < 2 },
      { tag: "Ciclos", texto: `${s.ciclos.length} de 3`, ok: s.ciclos.length >= 3 },
    ],
    leccion: L.inert,
  },
  carga: {
    objetivo: "Meter 2610 kg de solución de AX-21 en tolueno desde el tanque T-210.",
    hacer: [
      "En P-210, comprueba que la preselección es 2610 kg y pon en marcha la bomba y válvula de carga. Entran unos 1,45 kg cada segundo (media hora en total).",
      "La bomba para sola cuando el totalizador FQ-204 llega a la preselección. Comprueba que se ha parado y que el total está entre 2600 y 2620 kg.",
      "Anota los kilos y el nivel LI-204: con 3000 L el reactor queda a la mitad, un 50 %.",
    ],
    porque:
      "La receta está calculada para esa cantidad: si cargas de más o de menos, cambia la proporción con el reactivo B. El interlock I-05 no deja cargar si el oxígeno pasa del 2 %.",
    tiempo: "×60: la preselección para la bomba aunque vayas deprisa.",
    mirar: (s) => [
      { tag: "FQ-204", texto: `${fmt(s.solCargada, 0)} kg (2600 a 2620)`, ok: between(s.solCargada, 2600, 2620) },
      { tag: "LI-204", texto: `nivel ${fmt(nivel(s))} %`, ok: null },
      { tag: "AI-204", texto: `O₂ ${fmt(o2(s), 2)} %`, ok: o2(s) < 2 },
    ],
    leccion: L.reactor,
  },
  agitacion: {
    objetivo: "Arrancar el agitador M-204 a 90 rpm.",
    hacer: [
      "En M-204, deja la consigna en 90 rpm y pon el motor en marcha.",
      "Espera unos segundos a que la lectura SI-204 llegue a 90 rpm y anótala.",
    ],
    porque:
      "Sin agitar, la camisa apenas pasa calor (la U baja mucho) y el reactivo B no se reparte: se acumularía. Por eso el interlock I-01 para la adición si el agitador va por debajo de 45 rpm.",
    mirar: (s) => [
      { tag: "SI-204", texto: `${fmt(s.rpm, 0)} rpm (85 a 95)`, ok: between(s.rpm, 85, 95) },
      { tag: "Volumen", texto: `${fmt(volLiquido(s) * 1000, 0)} L (mínimo 500 para agitar)`, ok: volLiquido(s) >= P.volMinAgitacion },
    ],
    leccion: L.reactor,
  },
  calentamiento: {
    objetivo: "Llevar la masa de 20 a 70 °C con el control en cascada.",
    hacer: [
      "En TIC-204 (masa): consigna 70 °C y control automático en marcha.",
      "En TIC-204J (camisa): modo «Cascada». Así TIC-204 decide a qué temperatura tiene que ir la camisa.",
      "Anota la hora en que la masa llega a 68 °C y, cuando se estabilice cerca de 70, la temperatura.",
    ],
    porque:
      "El calor pasa de la camisa a la masa según Q = U·A·ΔT. La camisa sube primero, hasta 50 °C por encima de la masa como mucho (más podría agrietar el vidrio), y la unidad da 60 kW como máximo: calentar 2610 kg de 20 a 70 °C lleva más de una hora.",
    tiempo: "×300 mientras calienta (unos 70 minutos de planta). Baja a ×10 hacia los 65 °C.",
    mirar: (s) => [
      { tag: masaTag(s), texto: `masa ${fmt(tmControl(s))} °C (68 a 75)`, ok: between(tmControl(s), 68, 75) },
      { tag: "TI-204J", texto: `camisa ${fmt(s.tj)} °C · diferencia ${fmt(s.tj - s.tm)} °C (máximo 50)`, ok: Math.abs(s.tj - s.tm) <= P.dTmax },
    ],
    leccion: L.calor,
  },
  adicion: {
    objetivo: "Añadir 600 kg de reactivo B en una hora o más, con la masa entre 68 y 75 °C.",
    hacer: [
      "En FIC-205: consigna 600 kg/h (no más), preselección 600 kg y dosificadora P-205 en marcha.",
      "Vigila la masa: si se acerca a 75 °C baja el caudal; si baja de 68 °C para la dosificadora y espera a que recupere.",
      "La dosificadora para sola al llegar FQ-205 a 600 kg. Compara con la báscula del depósito WI-205: debe haber bajado lo mismo. Anota horas, kilos y la temperatura mínima y máxima (salen en el mando FIC-205).",
    ],
    porque:
      "La reacción desprende calor: cada kilo de B suelta 150 kJ netos y la camisa solo puede retirar unos 30 kW a 70 °C. A 600 kg/h salen unos 25 kW: la camisa da abasto. Más deprisa, la masa se calienta sola. Y si la masa está fría, B no reacciona y se acumula: al calentarla después reacciona todo de golpe y puede desbocarse.",
    tiempo: "×60 durante la adición (una hora de planta), sin perder de vista la temperatura.",
    mirar: (s) => [
      { tag: masaTag(s), texto: `masa ${fmt(tmControl(s))} °C (68 a 75)`, ok: between(tmControl(s), 68, 75) },
      { tag: "FI-205", texto: `${fmt(feedIndicado(s), 0)} kg/h (600 como máximo)`, ok: feedIndicado(s) <= 605 },
      { tag: "FQ-205", texto: `${fmt(s.bIndicado, 0)} kg de 600`, ok: s.bIndicado >= 597 },
      { tag: "B sin reaccionar", texto: `${fmt(s.mB, 0)} kg acumulados`, ok: s.mB < 60 },
    ],
    leccion: L.termo,
  },
  reflujo: {
    objetivo: "Hervir la masa 2 horas con el condensador devolviendo el disolvente al reactor.",
    hacer: [
      "Comprueba en E-204 que el agua del condensador está en marcha y el retorno en «Reflujo».",
      "En TIC-204 sube la consigna de masa a 120 °C, algo por encima de la ebullición, para que la camisa dé calor de sobra.",
      "La masa se quedará plantada en unos 115 °C aunque la camisa siga más caliente: eso es que hierve. El contador «Reflujo acumulado» empieza a correr.",
      "Anota la hora de inicio y la temperatura. Cuando el contador llegue a 120 min, anota la hora de fin.",
    ],
    porque:
      "Mientras hierve, la temperatura no sube: el calor que entra se gasta en evaporar tolueno, que el condensador vuelve líquido y devuelve al reactor. Así la reacción termina a temperatura constante sin perder disolvente. Si el condensador falla, el vapor sale por el venteo o sube la presión.",
    tiempo: "×300: tarda más de una hora en llegar a hervir y luego dos horas de reflujo.",
    mirar: (s) => [
      { tag: masaTag(s), texto: `masa ${fmt(tmControl(s))} °C`, ok: null },
      { tag: "PI-204", texto: `${fmt(pGauge(s), 3)} bar g (alarma a 0,5)`, ok: pGauge(s) < 0.5 },
      { tag: "Reflujo", texto: `${fmt(s.tiempoReflujo / 60, 0)} min de 120`, ok: s.tiempoReflujo >= 7200 },
      { tag: "Venteo", texto: `${fmt(s.vaporVenteo, 0)} kg/h de vapor (debe ser 0)`, ok: s.vaporVenteo < 1 },
    ],
    leccion: L.reactor,
  },
  ipc: {
    objetivo: "Comprobar con el laboratorio que la reacción ha terminado antes de seguir.",
    hacer: [
      "Con el agitador en marcha, pulsa «Tomar muestra IPC» en «Laboratorio y avisos» y anota la hora.",
      "El laboratorio tarda unos 30 min. Mientras, mantén el reflujo.",
      "Anota B residual e impureza. Si alguno no cumple, no sigas: avisa al jefe de turno.",
    ],
    porque:
      "El control en proceso (IPC, In-Process Control) dice si queda reactivo sin convertir o si se ha formado demasiada impureza. Seguir sin el resultado es decidir a ciegas.",
    tiempo: "×300 mientras esperas al laboratorio.",
    mirar: (s) => {
      const m = s.samples.at(-1);
      if (!m) return [{ tag: "IPC", texto: "sin muestra todavía", ok: null }];
      if (m.ready > s.t) return [{ tag: "IPC", texto: `en el laboratorio, resultado hacia las ${horaDe(m.ready)}`, ok: null }];
      return [
        { tag: "B residual", texto: `${fmt(m.bResidual, 2)} % (0,5 como máximo)`, ok: m.bResidual <= 0.5 },
        { tag: "Impureza", texto: `${fmt(m.impureza, 2)} % (0,30 como máximo)`, ok: m.impureza <= 0.3 },
      ];
    },
    leccion: { slug: "reactor-y-servicios", titulo: "El reactor y sus servicios" },
  },
  enfriamiento: {
    objetivo: "Bajar la masa a 25 °C (entre 20 y 30) sin pasar de 50 °C de diferencia con la camisa.",
    hacer: [
      "En TIC-204 baja la consigna de masa a 25 °C (sigue en automático y la camisa en cascada).",
      "En TIC-204J cambia el medio de frío a «Glicol» (−10 °C): con agua de torre, a 15 °C, tardaría el doble: cerca de la temperatura del frío, la diferencia es pequeña y pasa poco calor.",
      "Cuando la masa esté en 25 ± 5 °C, anota la temperatura.",
    ],
    porque:
      "Enfriar también va por Q = U·A·ΔT: cuanto más se acerca la masa a la temperatura del frío, menos calor sale y más despacio baja. El control no deja que la camisa vaya más de 50 °C por debajo de la masa para no dañar el vidrio.",
    tiempo: "×300: lleva unas cuatro horas de planta.",
    mirar: (s) => [
      { tag: masaTag(s), texto: `masa ${fmt(tmControl(s))} °C (20 a 30)`, ok: between(tmControl(s), 20, 30) },
      { tag: "Medio", texto: s.inputs.medio === "glicol" ? "glicol" : "agua de torre", ok: s.inputs.medio === "glicol" },
    ],
    leccion: L.calor,
  },
  descarga: {
    objetivo: "Pasar todo el contenido al reactor R-205 y dejar el R-204 identificado como sucio.",
    hacer: [
      "En P-207, abre la válvula de fondo y la bomba de descarga.",
      "Cuando el volumen del M-204 baje de 500 L, para el agitador: ya no cubre la turbina.",
      "Cuando el reactor quede vacío, cierra la válvula de fondo y anota los kilos descargados y la etiqueta «Sucio».",
    ],
    porque:
      "Un agitador girando sin líquido que lo cubra vibra y daña el cierre. La etiqueta de estado evita que otro turno use un equipo sucio.",
    tiempo: "×60: la descarga dura unos 30 min.",
    mirar: (s) => [
      { tag: "Volumen", texto: `${fmt(volLiquido(s) * 1000, 0)} L`, ok: null },
      { tag: "SI-204", texto: `agitador ${s.rpm > 1 ? "en marcha" : "parado"}`, ok: volLiquido(s) >= P.volMinAgitacion || s.rpm < 1 },
      { tag: "Descargado", texto: `${fmt(s.mDescargado, 0)} kg`, ok: null },
    ],
    leccion: L.reactor,
  },
  cierre: {
    objetivo: "Dejar constancia de todo lo que pasó y firmar la hoja.",
    hacer: [
      "Escribe en incidencias cualquier avería, aviso, alarma o dato fuera de hoja, con la hora y lo que hiciste.",
      "Reconoce las alarmas que queden y firma. Después pulsa «Terminar y revisar» para ver la revisión de calidad.",
    ],
    porque:
      "Lo que no está escrito no ha pasado (ALCOA+). Calidad decide si el lote se libera con lo que hay en la hoja: una desviación explicada se evalúa; una escondida es un problema mucho mayor.",
    mirar: (s) => [{ tag: "Alarmas", texto: `${s.alarms.filter((a) => !a.acked).length} sin reconocer`, ok: s.alarms.every((a) => a.acked) }],
    leccion: { slug: "desviaciones", titulo: "Desviaciones, investigaciones y CAPA" },
  },
};

function horaDe(t: number) {
  const tot = Math.floor(t / 60) + 6 * 60;
  return `${String(Math.floor(tot / 60) % 24).padStart(2, "0")}:${String(tot % 60).padStart(2, "0")}`;
}

/** Glosario del panel: qué significa cada letra de las etiquetas (norma ISA 5.1) y cada equipo. */
export const LETRAS: [string, string][] = [
  ["T", "temperatura"],
  ["P", "presión"],
  ["L", "nivel (del inglés level)"],
  ["F", "caudal (flow)"],
  ["A", "análisis: aquí, oxígeno"],
  ["S", "velocidad (speed) del agitador"],
  ["W", "peso (weight), de una báscula"],
  ["I (segunda letra)", "indicador: solo muestra el valor"],
  ["C", "controlador: tiene consigna y actúa (TIC, PIC, FIC)"],
  ["Q (segunda letra)", "totalizador: cantidad acumulada (FQ-204, FQ-205)"],
  ["AH, AL, AHH", "alarma alta, baja y muy alta"],
];

export const EQUIPOS: [string, string][] = [
  ["R-204", "el reactor vitrificado (acero por fuera, vidrio por dentro) de 6000 L"],
  ["M-204", "motor del agitador; M-204S es su cierre con líquido de barrera"],
  ["E-204", "condensador: enfría el vapor de tolueno y lo devuelve líquido"],
  ["T-210 y P-210", "tanque de la solución de AX-21 y su bomba de carga"],
  ["P-205", "bomba dosificadora del reactivo B desde el depósito D-205"],
  ["P-206", "bomba de vacío"],
  ["P-207", "bomba de descarga hacia el reactor R-205"],
  ["XV", "válvula todo o nada (abierta o cerrada), como XV-204N de nitrógeno"],
  ["TCU", "unidad de termorregulación: calienta o enfría el fluido de la camisa"],
  ["Consigna (setpoint)", "el valor que quieres que mantenga un controlador"],
  ["Cascada", "un controlador (TIC-204, masa) da la consigna a otro (TIC-204J, camisa)"],
  ["Interlock (enclavamiento)", "parada automática de seguridad: actúa sola, sin esperar al operador"],
  ["Reconocer una alarma", "decir «la he visto»; no la apaga ni arregla la causa"],
  ["bar g y mbar abs", "bar g es presión sobre la atmósfera (0 = abierto al aire); mbar abs cuenta desde el vacío total (1013 = atmósfera)"],
];
