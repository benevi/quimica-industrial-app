/**
 * Segundo proceso del simulador: aislamiento del producto didáctico FX-202 en un filtro-secador Nutsche (FD-401).
 * En un solo equipo se filtra con presión de N₂, se lava la torta, se sopla, se seca a vacío y se descarga.
 * Incluye un modo «relevo de turno»: recibes el lote a medias, con una nota del turno anterior que no cuadra.
 * Todo es ficticio y simplificado: equipos, códigos, lotes y números.
 */

import type { TrendPt } from "./engine";

export type NValve = "XV-401" | "XV-402" | "XV-403" | "XV-404" | "XV-405" | "XV-406";

export const N_VALVES: Record<NValve, string> = {
  "XV-401": "Del fondo del R-201 al FD-401 (suspensión)",
  "XV-402": "Nitrógeno a presión al FD-401",
  "XV-403": "Salida de filtrado al tanque de aguas madres",
  "XV-404": "Etanol frío de lavado al FD-401",
  "XV-405": "Vacío del FD-401 (por el condensador)",
  "XV-406": "Válvula de descarga lateral",
};
export const N_VALVE_IDS = Object.keys(N_VALVES) as NValve[];

/** Lecciones del aula que explican cada parte del Nutsche (slug comprobado en check-sim). */
export const N_LESSONS = {
  filtros: { slug: "filtros", title: "Filtros: Nutsche y filtro-secador" },
  filtrosFondo: { slug: "filtros-a-fondo", title: "Filtros a fondo: el filtro Nutsche y el filtro-secador agitado" },
  secado: { slug: "secado-a-fondo", title: "El secado a fondo: la curva de secado y cuándo está seco" },
  inertizacion: { slug: "carga-e-inertizacion", title: "Carga de materiales e inertización" },
  atex: { slug: "atex-a-fondo", title: "Atmósferas explosivas a fondo" },
  turno: { slug: "turno-y-factor-humano-a-fondo", title: "El turno y el factor humano a fondo: relevo y comunicación" },
  hoja: { slug: "hoja-de-produccion-a-fondo", title: "La hoja de producción a fondo" },
  desviaciones: { slug: "desviaciones", title: "Desviaciones e investigaciones" },
} as const;
export type NLesson = (typeof N_LESSONS)[keyof typeof N_LESSONS];

export type NStepId = "carga" | "filtrado" | "lavado1" | "lavado2" | "soplado" | "secado" | "enfriado" | "descarga";

/**
 * Enfriado antes de descargar (lecciones secado-a-fondo y filtros-a-fondo): producto por debajo de 30 °C antes de
 * romper el vacío. El agua de torre a 15 °C es el mismo valor de ejemplo que usa el reactor R-204
 * (docs/simulador-reactor.md). Las constantes de tiempo son del modelo didáctico, no de un equipo real.
 */
export const COOL_MAX_T = 30;
export const COOL_WATER_T = 15;
const TAU_AGIT = 60; // min, agitador abajo y girando: el polvo se renueva contra la pared fría
const TAU_STILL = 180; // min, sin agitar: el calor tiene que atravesar la torta, que aísla

/** Pasos de la hoja del FD-401, con lo que pide cada uno. */
export const N_STEPS: { id: NStepId; title: string; spec: string; why: string; lesson: NLesson }[] = [
  {
    id: "carga", title: "1. Cargar la suspensión del R-201",
    spec: "Antes de nada: equipo inertizado (O₂ ≤ 2 %) y toma de tierra conectada, porque la suspensión va en etanol, que es inflamable. Después, 800 L. Agitador arriba. Abrir XV-401; cerrarla al terminar.",
    why: "La suspensión (*slurry*) es líquido con los cristales de producto flotando. El etanol desprende vapores que arden: con poco oxígeno dentro y el equipo a tierra (para que no salte una chispa de electricidad estática) no puede empezar un fuego. El agitador va arriba para que la suspensión no lo bloquee al caer.",
    lesson: N_LESSONS.inertizacion,
  },
  {
    id: "filtrado", title: "2. Filtrar con N₂",
    spec: "XV-402 y XV-403 abiertas. Presión 0,5–1,5 barg. Parar cuando el líquido llegue a la torta: no dejar que se seque.",
    why: "El nitrógeno empuja el líquido a través de la tela del fondo; los cristales se quedan encima y forman la torta (*cake*). El líquido que sale son las aguas madres (*mother liquor*). Si sigues soplando cuando ya no queda líquido encima, la torta se seca por arriba y se agrieta.",
    lesson: N_LESSONS.filtros,
  },
  {
    id: "lavado1", title: "3. Primer lavado",
    spec: "100 L de etanol frío (≤ 5 °C) por la XV-404 y filtrar.",
    why: "La torta sigue mojada de aguas madres, que llevan las impurezas. El etanol limpio las desplaza al atravesar la torta (lavado por desplazamiento, *displacement wash*). Va frío para disolver lo menos posible del producto.",
    lesson: N_LESSONS.filtrosFondo,
  },
  {
    id: "lavado2", title: "4. Segundo lavado",
    spec: "Otros 100 L y filtrar. La torta no debe agrietarse entre lavados.",
    why: "Dos lavados pequeños limpian más que uno grande. Entre uno y otro no se sopla: si la torta pierde líquido se encoge, se agrieta y el lavado se escapa por las grietas sin limpiar el resto.",
    lesson: N_LESSONS.filtrosFondo,
  },
  {
    id: "soplado", title: "5. Soplar la torta con N₂",
    spec: "Dos soplados de 10 min para escurrir el etanol.",
    why: "Ahora sí se sopla: el nitrógeno arrastra el etanol que queda entre los cristales. Cuanto más líquido salga por la tela, menos habrá que evaporar en el secado, que es más lento.",
    lesson: N_LESSONS.filtrosFondo,
  },
  {
    id: "secado", title: "6. Secar a vacío",
    spec: "Cerrar N₂ y filtrado. Abrir vacío XV-405. Camisa 45–50 °C. Las 2 primeras horas sin agitar; agitar a ratos cuando la torta ya no esté pastosa (LOD < 12 %). LOD final ≤ 0,5 %.",
    why: "Con vacío el etanol hierve a menos temperatura, así que se evapora sin calentar mucho el producto, que se degrada con calor. El LOD (pérdida por secado, *loss on drying*) es el % de peso que pierde una muestra al secarla del todo: dice cuánto líquido queda. Si agitas la torta pastosa se forman bolas que no secan por dentro.",
    lesson: N_LESSONS.secado,
  },
  {
    id: "enfriado", title: "7. Enfriar el producto",
    spec: `Con el vacío todavía puesto, camisa con agua de torre (${COOL_WATER_T} °C) y agitador girando a ratos hasta que el producto (TI-402) marque ${COOL_MAX_T} °C o menos. Anotar la temperatura del producto.`,
    why: "No se descarga producto caliente, ni por las personas ni por el producto: un sólido caliente quema a quien lo maneja, desprende más vapor de etanol y, cuanto más rato pasa caliente, más se estropea (el FX-202 se degrada con calor). Además, se enfría antes de romper el vacío: meter gas en un equipo caliente con vapores y polvo es peligroso. El agitador lleva el polvo contra la pared fría de la camisa (*jacket*), y así se enfría antes.",
    lesson: N_LESSONS.secado,
  },
  {
    id: "descarga", title: "8. Romper vacío y descargar",
    spec: "Cerrar XV-405, romper vacío con N₂ a 0 barg, agitador abajo girando, abrir XV-406. Al terminar, cerrar todas las válvulas.",
    why: "Si abres la descarga a vacío entra aire de golpe y arrastra polvo; si la abres con presión, el polvo sale a chorro. Por eso primero se deja el equipo a presión atmosférica (0 barg) con nitrógeno. El agitador girando empuja el producto hacia la boca de descarga.",
    lesson: N_LESSONS.filtrosFondo,
  },
];

export type NFinding = {
  sev: "crítico" | "mayor" | "menor";
  text: string;
  /** Qué se hace bien la próxima vez. */
  fix?: string;
  lesson?: NLesson;
};

export type NState = {
  version: 1;
  mode: "normal" | "relevo";
  lot: string;
  clock: number; // minutos desde las 06:00 del 20/11
  valves: Record<NValve, boolean>;
  sp: number; // consigna del regulador de N₂ (barg)
  p: number; // presión en el FD-401 (barg; negativo = vacío)
  r201L: number; // suspensión que queda en el R-201
  liquidL: number; // líquido por encima de la torta
  cakeL: number; // volumen de torta formada
  filtrateL: number; // FQ-403
  washL: number; // FQ-404
  washes: number;
  cracked: boolean;
  compacted: boolean;
  blows: number;
  agitDown: boolean;
  agitOn: boolean;
  lumps: boolean;
  Tj: number;
  hours: number;
  lod: number;
  imp: number;
  samples: { time: number; value: number }[];
  discharged: boolean;
  productKg: number;
  supervisorTold: boolean;
  findings: NFinding[];
  /** Equipo inertizado y con toma de tierra comprobada antes de recibir la suspensión en etanol */
  inerted?: boolean;
  /** TI-402 con retraso: se fija al cambiar la camisa con el secado empezado y se acerca a su valor de equilibrio con el tiempo. */
  Tprod?: number;
  /** Reloj al terminar la última hora de secado (una muestra de LOD solo vale si es posterior). */
  lastDryAt?: number;
  /** Minutos enfriando con la camisa fría. */
  coolMin?: number;
  /** Temperatura del producto anotada en la hoja al terminar de enfriar (paso 7). */
  coolRec?: { value: number; time: number } | null;
  log: { t: number; who: string; text: string }[];
  history: TrendPt[];
  handover: { answers: Record<string, string> | null } | null;
  closed: boolean;
};

const CRACK_TEXT = (w: number) => `Torta agrietada antes de terminar los lavados (${w} de 2 hechos): el lavado pasa por las grietas y no limpia las impurezas.`;

const SLURRY_L = 800;
const CAKE_L = 200; // ~120 kg de sólido
const SOLID_KG = 120;

export function fmtClock(min: number) {
  const total = 6 * 60 + Math.round(min);
  const day = 20 + Math.floor(total / 1440);
  const m = total % 1440;
  return `${day}/11 ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
export const fmt = (x: number, d = 1) => x.toFixed(d).replace(".", ",");

function log(s: NState, text: string, who = "OP") {
  s.log.push({ t: s.clock, who, text });
}
function find(s: NState, sev: NFinding["sev"], text: string, fix?: string, lesson?: NLesson) {
  if (!s.findings.some((f) => f.text === text)) s.findings.push({ sev, text, ...(fix ? { fix } : {}), ...(lesson ? { lesson } : {}) });
}
function note(s: NState, text: string, who = "Sistema de control") {
  log(s, text, who);
}

/** Ebullición del etanol a una presión dada (Antoine, mbar → °C). */
export function ethanolBoilT(mbar: number) {
  const mmHg = Math.max(1, mbar) * 0.75006;
  return 1642.89 / (8.20417 - Math.log10(mmHg)) - 230.3;
}

export const mbarAbs = (p: number) => Math.round((p + 1.013) * 1000);

/** TI-402: temperatura del producto. Mientras hay etanol que evaporar se queda cerca de su ebullición; luego sube hacia la camisa. */
export function productT(s: NState) {
  if (s.hours === 0) return 5;
  return s.Tprod ?? steadyT(s);
}

/** Temperatura a la que tiende el producto con la camisa y el LOD de ahora. */
function steadyT(s: NState) {
  const plateau = Math.min(s.Tj, ethanolBoilT(mbarAbs(s.p)));
  return s.Tj - (s.Tj - plateau) * Math.min(1, s.lod / 3);
}

function blank(mode: NState["mode"]): NState {
  return {
    version: 1, mode, lot: mode === "relevo" ? "26-0207" : "26-0205", clock: 0,
    valves: Object.fromEntries(N_VALVE_IDS.map((v) => [v, false])) as Record<NValve, boolean>,
    sp: 1.0, p: 0, r201L: SLURRY_L, liquidL: 0, cakeL: 0, filtrateL: 0, washL: 0, washes: 0,
    cracked: false, compacted: false, blows: 0, agitDown: false, agitOn: false, lumps: false,
    Tj: 20, hours: 0, lod: 35, imp: 0.4, samples: [], discharged: false, productKg: 0, supervisorTold: false,
    findings: [], log: [], history: [], handover: null, closed: false, inerted: false,
  };
}

function point(s: NState) {
  s.history.push({ t: s.clock, p: r2(s.p), Tp: r1(productT(s)), Tj: s.Tj });
}

/** Actualiza la presión según las válvulas abiertas. */
function settle(s: NState) {
  const n2 = s.valves["XV-402"];
  const vac = s.valves["XV-405"];
  if (n2 && vac) {
    s.p = -0.4;
    find(s, "mayor", "Nitrógeno (XV-402) y vacío (XV-405) abiertos a la vez: el N₂ se va a la bomba de vacío y no se controla la presión.",
      "Antes de abrir el vacío, cierra el nitrógeno; antes de meter nitrógeno, cierra el vacío. Una sola cosa a la vez.", N_LESSONS.filtrosFondo);
  } else if (vac) s.p = -0.96;
  else if (n2) s.p = s.sp;
}

/** Pasa el tiempo: si hay N₂ soplando sobre una torta sin líquido antes de terminar los lavados, se agrieta. */
function passTime(s: NState, min: number) {
  s.clock += min;
  settle(s);
  if (s.Tprod != null) {
    // El producto sigue a la camisa con retraso; con el agitador girando, mucho antes.
    const tau = s.agitDown && s.agitOn ? TAU_AGIT : TAU_STILL;
    const eq = steadyT(s);
    s.Tprod = r1(eq + (s.Tprod - eq) * Math.exp(-min / tau));
  }
  if (s.valves["XV-402"] && s.valves["XV-403"] && s.p > 0.2 && s.cakeL > 0 && s.liquidL <= 0 && s.washes < 2 && !s.cracked) {
    s.cracked = true;
    note(s, "La torta se ha quedado sin líquido con el N₂ soplando: se ha secado por arriba y se ha agrietado. Los lavados se irán por las grietas.");
    find(s, "mayor", CRACK_TEXT(s.washes),
      "Cuando el líquido llega a la torta (LI-401 a 0 L), cierra el N₂ (XV-402) y añade el lavado. Si ya está agrietada, bájale el agitador y gíralo para alisarla antes de lavar.", N_LESSONS.filtrosFondo);
  }
}

export function newNutsche(mode: NState["mode"] = "normal"): NState {
  const s = blank(mode);
  if (mode === "normal") {
    point(s);
    return s;
  }
  // Relevo: el turno de mañana dejó el lote a medias. Se reproduce lo que hizo.
  const who = "OP turno mañana";
  inert(s, who);
  s.valves["XV-401"] = true;
  for (let i = 0; i < 4; i++) transfer(s, who);
  s.valves["XV-401"] = false;
  s.valves["XV-402"] = true;
  s.valves["XV-403"] = true;
  settle(s);
  for (let i = 0; i < 20 && s.liquidL > 0; i++) filterStep(s, who);
  s.valves["XV-404"] = true;
  wash(s, who);
  s.valves["XV-404"] = false;
  for (let i = 0; i < 20 && s.liquidL > 0; i++) filterStep(s, who);
  // …y se fue con el N₂ abierto. La nota dice otra cosa.
  // El turno de mañana hizo antes otras tareas: se desplaza lo hecho para que su última operación sea a las 13:50.
  const shift = 8 * 60 - 10 - s.clock;
  s.log.forEach((l) => (l.t += shift));
  s.history.forEach((h) => (h.t += shift));
  s.clock = 8 * 60;
  log(s, "Entrega el turno. Nota de relevo en el libro.", who);
  s.handover = { answers: null };
  s.history = s.history.slice(-6);
  return s;
}

export const HANDOVER_NOTE = [
  "Lote 26-0207 en el FD-401.",
  "Filtrado hecho y 2 lavados hechos.",
  "Falta soplar con N₂, secar y enfriar.",
  "N₂ (XV-402) cerrado. Todo OK, sin incidencias.",
];

export const HANDOVER_QUESTIONS: { id: string; q: string; options: string[]; correct: string; why: string }[] = [
  {
    id: "lavados",
    q: "¿Cuántos lavados lleva de verdad la torta?",
    options: ["2, como dice la nota", "1", "Ninguno"],
    correct: "1",
    why: "El totalizador de lavado FQ-404 marca 100 L y el registro solo tiene un lavado. Cada lavado es de 100 L: falta el segundo. Manda lo que dicen el registro y los instrumentos, no la nota.",
  },
  {
    id: "valvula",
    q: "¿Qué no coincide con la nota en el panel?",
    options: ["La XV-402 de N₂ está abierta y hay 1 bar en el filtro", "La XV-401 está abierta", "Nada, todo coincide"],
    correct: "La XV-402 de N₂ está abierta y hay 1 bar en el filtro",
    why: "La nota dice N₂ cerrado, pero la XV-402 está abierta y el PI-401 marca 1,0 barg. Con la torta sin líquido por encima, el N₂ la está secando y puede agrietarla antes del segundo lavado.",
  },
  {
    id: "primero",
    q: "¿Qué haces primero?",
    options: [
      "Seguir la nota: soplar y empezar a secar",
      "Cerrar la XV-402, avisar al supervisor de la discrepancia y hacer el 2.º lavado",
      "No tocar nada hasta que vuelva el compañero",
    ],
    correct: "Cerrar la XV-402, avisar al supervisor de la discrepancia y hacer el 2.º lavado",
    why: "Primero se pone el equipo en un estado seguro (cerrar el N₂ para que la torta no se agriete). Después se avisa: una nota de relevo que no cuadra con el registro es una incidencia. Y se sigue la hoja: falta el segundo lavado.",
  },
];

export function answerHandover(s: NState, answers: Record<string, string>) {
  if (!s.handover) return;
  s.handover.answers = answers;
  const ok = HANDOVER_QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
  log(s, `Recibe el relevo: revisa nota, registro y panel (${ok}/${HANDOVER_QUESTIONS.length} bien)`);
}

// ---------- Acciones ----------

export function toggleValve(s: NState, v: NValve) {
  s.valves[v] = !s.valves[v];
  log(s, `${s.valves[v] ? "Abre" : "Cierra"} la ${v} (${N_VALVES[v]})`);
  if (v === "XV-402" && s.valves[v] && s.p < -0.1 && !s.valves["XV-405"] && s.hours > 0 && !s.discharged && productT(s) > COOL_MAX_T)
    note(s, `Estás rompiendo el vacío con el producto a ${fmt(productT(s))} °C. Primero se enfría por debajo de ${COOL_MAX_T} °C (camisa con agua de torre y agitador girando) y después se rompe el vacío: meter gas en un equipo caliente con vapores y polvo es peligroso.`, "Supervisor");
  // Al cerrar el vacío la presión se queda donde está hasta romperlo con N₂.
  if (v === "XV-406" && s.valves[v] && (s.p < -0.1 || s.p > 0.2)) {
    s.valves[v] = false;
    note(s, s.p < 0
      ? "La descarga no se abre con el equipo a vacío: entraría aire de golpe y el polvo iría hacia la bomba. Cierra la XV-405, pon el regulador PCV-402 a 0 barg y abre la XV-402: el N₂ rompe el vacío hasta 0 barg."
      : `Con ${fmt(s.p)} barg dentro, al abrir la descarga el polvo sale a chorro. Pon el regulador PCV-402 a 0 barg para dejar el equipo a presión atmosférica antes de abrir.`, "Supervisor");
  }
  settle(s);
}

export function setSp(s: NState, sp: number) {
  s.sp = sp;
  log(s, `Ajusta el regulador de N₂ PCV-402 a ${fmt(sp)} barg`);
  if (sp > 1.5 && !s.discharged) {
    find(s, "mayor", `Presión de N₂ de ${fmt(sp)} barg: la hoja permite 0,5–1,5 barg. Con más presión la torta se compacta y luego cuesta más lavarla y secarla.`,
      "Deja el regulador PCV-402 dentro del rango de la hoja. Ir más rápido no compensa: la torta compactada filtra y seca peor.", N_LESSONS.filtros);
  }
  settle(s);
}

/** Paso previo a la carga: inertizar el FD-401 y comprobar la toma de tierra. */
export function inert(s: NState, who = "OP") {
  if (s.inerted) return;
  s.inerted = true;
  passTime(s, 15);
  log(s, "Inertiza el FD-401 con ciclos de vacío y nitrógeno (O₂ 1,2 %) y comprueba la toma de tierra", who);
}

export function transfer(s: NState, who = "OP") {
  if (s.r201L <= 0) return;
  if (!s.inerted) {
    note(s, "No cargues todavía: la suspensión va en etanol, que es inflamable. Primero se inertiza el equipo con nitrógeno, se comprueba el oxígeno y se conecta la toma de tierra.", "Supervisor");
    return;
  }
  if (!s.valves["XV-401"]) {
    note(s, "La bomba del R-201 gira pero no llega nada: la XV-401 está cerrada.");
    return;
  }
  if (s.agitDown) {
    note(s, "Sube el agitador antes de cargar: si está abajo, la suspensión lo bloquea y se puede doblar la pala.", "Supervisor");
    return;
  }
  const l = Math.min(200, s.r201L);
  s.r201L -= l;
  s.liquidL += l * ((SLURRY_L - CAKE_L) / SLURRY_L);
  s.cakeL += l * (CAKE_L / SLURRY_L);
  passTime(s, 10);
  log(s, `Transfiere ${l} L de suspensión del R-201 al FD-401`, who);
  point(s);
}

/** Filtra 10 minutos con N₂ (o sopla si ya no queda líquido). */
export function filterStep(s: NState, who = "OP") {
  if (!s.valves["XV-403"]) {
    passTime(s, 10);
    note(s, "La presión sube pero no sale filtrado: la XV-403 está cerrada.");
    point(s);
    return;
  }
  if (!s.valves["XV-402"] || s.p <= 0.2) {
    note(s, s.valves["XV-402"]
      ? "Sin presión de N₂ el filtrado casi no avanza: el regulador PCV-402 está a 0 barg. Ponlo entre 0,5 y 1,5 barg."
      : "Sin presión de N₂ el filtrado casi no avanza. Abre la XV-402 (con el regulador PCV-402 entre 0,5 y 1,5 barg).");
    return;
  }
  if (s.sp > 1.5) s.compacted = true;
  const rate = 120 * Math.min(1.5, s.p) * (s.compacted ? 0.7 : 1);
  if (s.liquidL > 0) {
    const out = Math.min(s.liquidL, rate);
    s.liquidL = r1(s.liquidL - out);
    s.filtrateL = r1(s.filtrateL + out);
    // Lavado: al pasar el etanol por la torta arrastra las impurezas
    log(s, `Filtra 10 min a ${fmt(s.p)} barg: salen ${Math.round(out)} L`, who);
    s.clock += 10;
    settle(s);
    if (s.liquidL <= 0) note(s, "LI-401: el líquido ha llegado a la superficie de la torta.");
  } else {
    passTime(s, 10);
    if (s.washes >= 2) {
      s.blows += 1;
      s.lod = s.blows === 1 ? 26 : s.compacted ? 24 : 20;
      log(s, `Sopla la torta con N₂ 10 min (soplado ${s.blows})`, who);
    } else {
      log(s, "Sopla N₂ sobre la torta sin líquido", who);
    }
  }
  point(s);
}

export function wash(s: NState, who = "OP") {
  if (!s.valves["XV-404"]) {
    note(s, "No entra etanol: la XV-404 está cerrada.");
    return;
  }
  if (s.cakeL <= 0 || s.washes >= 2) return;
  // Se puede, pero el lavado entra con el N₂ empujando: se avisa (después de anotarlo) para que se haga en orden.
  const conN2 = s.valves["XV-402"];
  if (s.liquidL > 20) {
    note(s, "Todavía hay aguas madres por encima de la torta. Filtra hasta que el líquido llegue a la torta y entonces lava.", "Supervisor");
    return;
  }
  s.washes += 1;
  s.washL += 100;
  s.liquidL += 100;
  s.imp *= s.cracked ? 0.9 : 0.35;
  passTime(s, 10);
  log(s, `Lavado ${s.washes}: añade 100 L de etanol frío`, who);
  if (conN2 && who === "OP") note(s, "Has lavado con el N₂ abierto: el etanol entra y el gas lo empuja a la vez, sin tiempo para empapar la torta. Lo normal es cerrar la XV-402, añadir el lavado y volver a abrirla para filtrar.", "Supervisor");
  point(s);
}

export function setTj(s: NState, t: number) {
  // Con el secado empezado el producto no cambia de golpe: a partir de aquí sigue a la camisa con retraso.
  if (s.hours > 0 && s.Tprod == null) s.Tprod = r1(steadyT(s));
  s.Tj = t;
  log(s, t === COOL_WATER_T ? `Pasa la camisa del FD-401 a agua de torre (${t} °C)` : `Fija la camisa del FD-401 a ${t} °C`);
}

/** Paso 7: enfriar 30 min con la camisa fría. */
export function cool(s: NState) {
  if (s.hours === 0 || s.discharged) return;
  if (s.Tj > 25) {
    note(s, `La camisa sigue a ${s.Tj} °C: así el producto no se enfría. Pulsa «Agua de torre ${COOL_WATER_T} °C» en Camisa TI-401.`, "Supervisor");
    return;
  }
  if (s.Tprod == null) s.Tprod = r1(steadyT(s));
  s.coolMin = (s.coolMin ?? 0) + 30;
  passTime(s, 30);
  log(s, `Enfría 30 min con agua de torre por la camisa${s.agitOn ? " y el agitador girando" : ", sin agitar"}: TI-402 ${fmt(productT(s))} °C`);
  if (!s.agitOn) note(s, "Sin agitar, el producto se enfría muy despacio: la torta seca aísla y solo se enfría la capa que toca la pared. Baja el agitador y ponlo a girar a ratos.");
  point(s);
}

/** Anota en la hoja la temperatura del producto al terminar de enfriar. */
export function recordCoolT(s: NState, value: number) {
  if (!Number.isFinite(value)) return;
  const real = productT(s);
  s.coolRec = { value: r1(value), time: s.clock };
  log(s, `Anota en la hoja: temperatura del producto al enfriar ${fmt(value)} °C`);
  if (Math.abs(value - real) > 0.5)
    find(s, "menor", `Temperatura de enfriado anotada (${fmt(value)} °C) distinta de la que marcaba el TI-402 (${fmt(real)} °C).`,
      "Copia el valor tal como lo marca el instrumento en ese momento, sin redondear ni estimar: el dato tiene que ser exacto y contemporáneo (ALCOA+).", N_LESSONS.hoja);
  if (value > COOL_MAX_T)
    note(s, `${fmt(value)} °C no cumple la hoja (${COOL_MAX_T} °C o menos). Sigue enfriando y vuelve a anotar cuando cumpla.`, "Supervisor");
}

export function setAgit(s: NState, down: boolean, on: boolean) {
  if (on && !down) {
    note(s, "El agitador solo gira abajo, dentro de la torta. Pulsa «Bajar» primero.", "Supervisor");
    return;
  }
  s.agitDown = down;
  s.agitOn = on;
  log(s, `Agitador ${down ? "abajo" : "arriba"}${on ? ", girando a 5 rpm a ratos" : ", parado"}`);
  if (on && s.cracked && s.washes < 2 && !s.discharged) {
    // Alisado (lección filtros-a-fondo): el agitador se apoya en la torta y gira para cerrar las grietas antes de lavar.
    s.cracked = false;
    passTime(s, 10);
    note(s, "Alisado: el agitador se apoya en la torta y cierra las grietas. Ya se puede seguir lavando. Súbelo o páralo antes de filtrar.");
    const i = s.findings.findIndex((f) => f.text === CRACK_TEXT(s.washes));
    if (i >= 0) {
      s.findings[i] = {
        sev: "menor",
        text: `Torta agrietada antes de terminar los lavados (${s.washes} de 2 hechos); se alisó con el agitador antes de seguir lavando.`,
        fix: "Bien resuelto: se alisa y se anota en la hoja (cuántas veces y por qué). Para que no vuelva a pasar, cierra el N₂ cuando el líquido llega a la torta.",
        lesson: N_LESSONS.filtrosFondo,
      };
    }
    point(s);
  }
  if (on && s.blows > 0 && s.lod > 12 && !s.discharged && !s.lumps) {
    s.lumps = true;
    note(s, "SI-401: el par del agitador se dispara. La torta todavía está pastosa y se están formando bolas que luego no secan por dentro.");
    find(s, "menor", "Se agitó la torta cuando aún estaba pastosa (LOD > 12 %): se forman bolas y el secado se alarga.",
      "Toma una muestra de LOD antes de agitar. Hasta que baje del 12 %, el agitador abajo pero parado.", N_LESSONS.secado);
  }
}

export function dryHour(s: NState) {
  if (s.blows < 2) {
    note(s, `Antes de secar hay que terminar los lavados (${s.washes} de 2) y soplar la torta dos veces (${s.blows} de 2). Mira en la hoja el paso que te toca.`, "Supervisor");
    return;
  }
  if (!s.valves["XV-405"]) {
    note(s, s.valves["XV-402"]
      ? "PI-401 sin vacío. Cierra primero el N₂ (XV-402) y el filtrado (XV-403), y después abre el vacío (XV-405). Sin vacío el etanol apenas se evapora."
      : "PI-401 sin vacío: abre la XV-405. Sin vacío el etanol apenas se evapora.");
    return;
  }
  if (s.valves["XV-403"]) find(s, "menor", "Se secó con la salida de filtrado XV-403 abierta: el vacío tira también del tanque de aguas madres.",
    "Al pasar a secado, cierra el N₂ (XV-402) y el filtrado (XV-403) y luego abre el vacío (XV-405).", N_LESSONS.filtrosFondo);
  s.hours += 1;
  let k = 0.6 * Math.pow(2, (s.Tj - 50) / 15);
  if (!s.agitOn) k *= 0.6;
  if (s.lumps) k *= 0.5;
  if (s.compacted) k *= 0.8;
  s.lod = r2(s.lod * Math.exp(-k));
  if (s.Tj > 50) {
    s.imp += 0.008 * (s.Tj - 50);
    find(s, s.Tj >= 60 ? "crítico" : "mayor", `Secado con la camisa a ${s.Tj} °C (la hoja permite 45–50 °C): el FX-202 se degrada con calor.`,
      "Fija la camisa entre 45 y 50 °C. Con vacío el etanol se evapora igual; subir la temperatura acorta poco y estropea el producto.", N_LESSONS.secado);
  }
  passTime(s, 60);
  s.lastDryAt = s.clock;
  log(s, "Seca 1 hora a vacío");
  point(s);
}

export function lodSample(s: NState) {
  if (s.hours === 0) return;
  const v = r2(Math.max(0.05, s.lod * (0.96 + Math.random() * 0.08)));
  s.samples.push({ time: s.clock, value: v });
  passTime(s, 20);
  log(s, `Muestra de LOD: ${fmt(v, 2)} %`);
  point(s);
}

export function tellSupervisor(s: NState, text: string) {
  s.supervisorTold = true;
  log(s, `Avisa al supervisor: ${text}`);
  log(s, "Recibido. Lo anoto como incidencia del relevo. Sigue la hoja y deja todo registrado.", "Supervisor");
}

export function discharge(s: NState) {
  if (!s.valves["XV-406"]) {
    note(s, "Abre la válvula de descarga XV-406.", "Supervisor");
    return;
  }
  if (!s.agitDown || !s.agitOn) {
    note(s, "Baja el agitador y ponlo a girar: es el que empuja el producto hacia la descarga.", "Supervisor");
    return;
  }
  const last = s.samples[s.samples.length - 1];
  if (!last) find(s, "crítico", "Se descargó sin muestra de LOD: no hay prueba de que el producto estuviera seco.",
    "Antes de descargar, toma una muestra de LOD y comprueba que da 0,5 % o menos. Sin resultado no se da el secado por terminado.", N_LESSONS.secado);
  else if (last.value > 0.5) find(s, "crítico", `Se descargó con LOD ${fmt(last.value, 2)} % (límite 0,5 %): producto húmedo.`,
    "Si el LOD no cumple, se sigue secando y se repite la muestra. Nunca se descarga con un resultado fuera de especificación.", N_LESSONS.secado);
  const T = productT(s);
  if (T > COOL_MAX_T)
    find(s, "mayor", `Se descargó el producto a ${fmt(T)} °C (la hoja pide ${COOL_MAX_T} °C o menos): quema a quien lo maneja, desprende vapor de etanol y el calor lo sigue estropeando.`,
      `Al terminar el secado, pon la camisa con agua de torre, deja el agitador girando y pulsa «Enfriar 30 min» hasta que el TI-402 marque ${COOL_MAX_T} °C o menos. Anótalo y, después, rompe el vacío con N₂ y descarga.`, N_LESSONS.secado);
  else if (!s.coolRec)
    find(s, "menor", "No se anotó en la hoja la temperatura del producto al enfriar.",
      "Antes de romper el vacío, lee el TI-402 y escribe la temperatura del producto en el paso 7 de la hoja: es la prueba de que se descargó frío.", N_LESSONS.hoja);
  s.discharged = true;
  s.productKg = r1(SOLID_KG * 0.985 * (1 + s.lod / 100));
  passTime(s, 40);
  log(s, `Descarga ${fmt(s.productKg)} kg de FX-202 en bidones`);
  point(s);
}

export function closeBatch(s: NState) {
  const open = N_VALVE_IDS.filter((v) => s.valves[v]);
  if (open.length) find(s, "menor", `Válvulas abiertas al cerrar el lote: ${open.join(", ")}.`,
    "Al terminar una operación se cierran las válvulas que se abrieron. Una válvula olvidada puede mezclar líneas en el siguiente lote.", N_LESSONS.hoja);
  if (s.mode === "relevo" && !s.supervisorTold) find(s, "mayor", "La nota de relevo no cuadraba con el registro y no se avisó al supervisor.",
    "Si la nota del turno anterior no cuadra con el registro o con el panel, se avisa al supervisor en el momento, aunque lo hayas arreglado tú.", N_LESSONS.turno);
  s.closed = true;
  log(s, "Cierra el registro del FD-401 y lo envía a QA");
}

/** Paso de la hoja en el que está el lote. */
export function currentStep(s: NState): NStepId {
  if (s.r201L > 0) return "carga";
  if (s.washes === 0) return s.liquidL > 0 ? "filtrado" : "lavado1";
  if (s.washes === 1) return s.liquidL > 0 ? "lavado1" : "lavado2";
  if (s.liquidL > 0) return "lavado2";
  if (s.blows < 2) return "soplado";
  if (!s.discharged) {
    if (!dryDone(s)) return "secado";
    return coolDone(s) ? "descarga" : "enfriado";
  }
  return "descarga";
}

/** Secado terminado: la última muestra cumple y es posterior a la última hora de secado. */
export function dryDone(s: NState) {
  const last = s.samples[s.samples.length - 1];
  return !!last && last.value <= 0.5 && last.time >= (s.lastDryAt ?? s.clock - 20);
}

/** Enfriado hecho: está anotada en la hoja una temperatura de producto dentro de especificación. */
export function coolDone(s: NState) {
  return !!s.coolRec && s.coolRec.value <= COOL_MAX_T;
}

export function results(s: NState) {
  const imp = r2(s.imp);
  const lod = s.samples.length ? s.samples[s.samples.length - 1].value : r2(s.lod);
  const aspect = s.Tj >= 60 ? "Amarillento" : s.lumps ? "Polvo blanco con grumos" : "Polvo blanco fino";
  return [
    { name: "Impurezas totales (HPLC)", spec: "≤ 0,10 %", value: `${fmt(imp, 2)} %`, ok: imp <= 0.1 },
    { name: "Pérdida por secado", spec: "≤ 0,5 %", value: `${fmt(lod, 2)} %`, ok: lod <= 0.5 },
    { name: "Aspecto", spec: "Polvo blanco", value: aspect, ok: aspect.startsWith("Polvo blanco") && !s.lumps },
  ];
}

export function migrateN(s: NState): NState {
  s.history ??= [];
  s.findings ??= [];
  // partidas guardadas antes de existir este paso: si ya había empezado la carga, se da por hecho
  s.inerted ??= s.r201L < SLURRY_L;
  s.coolRec ??= null;
  return s;
}

// ---------- Pistas: qué hacer ahora y por qué ----------

export type NHintAct =
  | { kind: "handover" | "inert" | "transfer" | "filter" | "wash" | "dry" | "lod" | "cool" | "discharge" | "close" | "tell" }
  | { kind: "rec"; v: number }
  | { kind: "valve"; v: NValve }
  | { kind: "sp"; v: number }
  | { kind: "tj"; v: number }
  | { kind: "agit"; down: boolean; on: boolean };

export type NHint = { text: string; why: string; act: NHintAct };

/** Mensaje modelo para el supervisor cuando el relevo no cuadra (lo usa la pista y la prueba automática). */
export const RELEVO_AVISO =
  "La nota de relevo dice 2 lavados y N₂ cerrado, pero el FQ-404 marca 100 L (1 lavado) y la XV-402 estaba abierta. He cerrado el N₂ y hago el 2.º lavado.";

const lastSample = (s: NState) => s.samples[s.samples.length - 1];
const valveHint = (s: NState, v: NValve, open: boolean, why: string): NHint | null =>
  s.valves[v] === open ? null : { text: `${open ? "Abre" : "Cierra"} la ${v}: ${N_VALVES[v][0].toLowerCase() + N_VALVES[v].slice(1)}.`, why, act: { kind: "valve", v } };

/**
 * Siguiente acción según la hoja, explicada para alguien que empieza. No hace nada por sí sola: la UI la enseña
 * y check-sim comprueba que, siguiéndolas, el lote sale sin observaciones.
 */
export function nextHint(s: NState): NHint | null {
  if (s.closed) return null;
  const first = (...hs: (NHint | null)[]) => hs.find((h) => h) ?? null;
  if (s.handover && !s.handover.answers)
    return { text: "Compara la nota con el registro de eventos y con el panel, y responde a las tres preguntas del relevo.", why: "Hasta que no sabes en qué estado está de verdad el equipo, no tocas nada: la nota la escribió otra persona y puede estar mal.", act: { kind: "handover" } };

  if (s.r201L > 0) {
    if (!s.inerted) return { text: "Pulsa «Inertizar y comprobar tierra» en Mandos.", why: "El etanol de la suspensión desprende vapores inflamables. Se cambia el aire del equipo por nitrógeno hasta que el oxígeno baja del 2 % y se conecta la pinza de tierra para que no salte una chispa de electricidad estática.", act: { kind: "inert" } };
    if (s.agitDown) return { text: "Sube el agitador (Mandos, «Subir»).", why: "Si la suspensión cae sobre la pala, la bloquea y la puede doblar.", act: { kind: "agit", down: false, on: false } };
    return first(
      valveHint(s, "XV-401", true, "Es la línea que trae la suspensión desde el fondo del R-201."),
      { text: `Pulsa «Transferir 200 L». Quedan ${s.r201L} L en el R-201.`, why: "Cada pulsación pasa 200 L de suspensión. Mira cómo sube el nivel dentro del FD-401 en el dibujo.", act: { kind: "transfer" } },
    );
  }
  const close401 = valveHint(s, "XV-401", false, "La carga ha terminado: una válvula de proceso que no se usa se cierra.");
  if (close401) return close401;

  if (s.handover && s.valves["XV-402"] && s.liquidL <= 0 && s.washes < 2)
    return { text: "Cierra la XV-402 (nitrógeno) antes de nada.", why: "Primero, el equipo en estado seguro: con la torta sin líquido encima, el N₂ la seca por arriba y la agrieta antes del segundo lavado.", act: { kind: "valve", v: "XV-402" } };
  if (s.mode === "relevo" && !s.supervisorTold)
    return { text: "Escribe al supervisor qué no cuadra y pulsa «Avisar al supervisor» (abajo en Mandos).", why: "Una nota de relevo que no cuadra con el registro es una incidencia: se comunica en el momento aunque ya lo hayas arreglado. Di qué dice la nota, qué ves tú y qué has hecho.", act: { kind: "tell" } };

  const spOk = s.sp >= 0.5 && s.sp <= 1.5;
  const spHint: NHint | null = spOk ? null : { text: "Pon el regulador PCV-402 a 1,0 barg.", why: "La hoja pide filtrar entre 0,5 y 1,5 barg: con menos casi no avanza y con más la torta se compacta.", act: { kind: "sp", v: 1 } };

  if (s.washes < 2 || s.liquidL > 0) {
    if (s.liquidL > 0) {
      return first(
        valveHint(s, "XV-404", false, "El lavado ya está dentro: la línea de etanol se cierra."),
        spHint,
        valveHint(s, "XV-403", true, "Por la XV-403 sale el líquido filtrado hacia el tanque de aguas madres."),
        valveHint(s, "XV-402", true, "El nitrógeno da la presión que empuja el líquido a través de la torta y la tela."),
        { text: `Pulsa «Filtrar 10 min» hasta que el LI-401 marque 0 L (ahora ${Math.round(s.liquidL)} L).`, why: "Vigila el nivel de líquido: en cuanto llega a la superficie de la torta hay que parar el N₂, o la torta se seca y se agrieta.", act: { kind: "filter" } },
      );
    }
    if (s.cracked)
      return first(
        valveHint(s, "XV-402", false, "No se sigue soplando una torta agrietada."),
        !s.agitDown ? { text: "Baja el agitador hasta la torta.", why: "Vas a alisarla: la pala se apoya en la torta y, al girar, cierra las grietas.", act: { kind: "agit", down: true, on: false } } : null,
        { text: "Pulsa «Girar a ratos» para alisar la torta.", why: "Si lavas una torta agrietada, el etanol se va por las grietas y no limpia. El alisado la deja plana y sin grietas.", act: { kind: "agit", down: true, on: true } },
      );
    return first(
      valveHint(s, "XV-402", false, "El líquido ha llegado a la torta: se para el N₂ para que no la seque ni la agriete mientras añades el lavado."),
      s.agitDown ? { text: "Sube el agitador.", why: "Durante el lavado y el filtrado el agitador va arriba, fuera de la torta.", act: { kind: "agit", down: false, on: false } } : null,
      valveHint(s, "XV-404", true, "Por la XV-404 entra el etanol frío de lavado."),
      { text: `Pulsa «Añadir 100 L de etanol frío» (lavado ${s.washes + 1} de 2).`, why: "El etanol limpio desplaza las aguas madres, que llevan las impurezas. Después cerrarás la XV-404 y filtrarás otra vez.", act: { kind: "wash" } },
    );
  }

  if (s.blows < 2)
    return first(
      spHint,
      valveHint(s, "XV-403", true, "El etanol que escurre sale por la línea de filtrado."),
      valveHint(s, "XV-402", true, "El soplado es nitrógeno pasando a través de la torta."),
      { text: `Pulsa «Soplar N₂ 10 min» (soplado ${s.blows + 1} de 2).`, why: "Ya están hechos los dos lavados: ahora sí interesa sacar con gas todo el etanol posible, porque escurrirlo es mucho más rápido que evaporarlo.", act: { kind: "filter" } },
    );

  if (!s.discharged) {
    const last = lastSample(s);
    const fresh = last && last.time >= (s.lastDryAt ?? s.clock - 20);
    const seco = dryDone(s);
    if (!seco) {
      const pre = first(
        valveHint(s, "XV-402", false, "Para secar a vacío hay que cerrar antes el nitrógeno: si no, el N₂ se va directo a la bomba de vacío."),
        valveHint(s, "XV-403", false, "Con la salida de filtrado abierta, el vacío tiraría también del tanque de aguas madres."),
        valveHint(s, "XV-405", true, "El vacío baja la presión y el etanol hierve a menos temperatura: seca sin calentar mucho el producto."),
        s.Tj < 45 || s.Tj > 50 ? { text: "Pon la camisa TI-401 a 50 °C.", why: "La hoja pide 45–50 °C. El calor de la camisa es el que evapora el etanol; por encima de 50 °C el FX-202 se degrada.", act: { kind: "tj", v: 50 } } : null,
        !s.agitDown ? { text: "Baja el agitador hasta la torta, sin girar.", why: "Abajo está listo para cuando toque agitar. Las dos primeras horas no se gira: la torta todavía está pastosa.", act: { kind: "agit", down: true, on: false } } : null,
      );
      if (pre) return pre;
      if (s.hours < 2) return { text: `Pulsa «Secar 1 hora» (${s.hours} de 2 horas sin agitar).`, why: "Mira la gráfica: el producto (TI-402) se queda frío mientras se evapora el etanol, porque evaporar le quita calor. Cuando ya no queda líquido, sube hacia la camisa.", act: { kind: "dry" } };
      if (!fresh) return { text: "Pulsa «Muestra de LOD».", why: "El LOD dice cuánto líquido queda. Lo necesitas para decidir si ya se puede agitar (por debajo del 12 %) y si ya está seco (0,5 % o menos).", act: { kind: "lod" } };
      if (last.value < 12 && !s.agitOn) return { text: "Pulsa «Girar a ratos».", why: `El LOD es ${fmt(last.value, 2)} %: la torta ya no está pastosa. Removerla deja salir el etanol de dentro y reparte el calor.`, act: { kind: "agit", down: true, on: true } };
      return { text: `El LOD es ${fmt(last.value, 2)} % y el límite es 0,5 %: pulsa «Secar 1 hora» y luego vuelve a tomar muestra.`, why: "Se sigue secando hasta que la muestra cumple. Nunca se descarga producto húmedo.", act: { kind: "dry" } };
    }
    if (!coolDone(s)) {
      const T = productT(s);
      if (T > COOL_MAX_T)
        return first(
          s.Tj > 25 ? { text: `El LOD cumple: el secado ha terminado. Pulsa «Agua de torre ${COOL_WATER_T} °C» en Camisa TI-401 (no cierres todavía el vacío).`, why: `Toca enfriar el producto por debajo de ${COOL_MAX_T} °C antes de romper el vacío y descargar. Un producto caliente quema, desprende vapor de etanol y se sigue estropeando con el calor. El agua de torre por la camisa le quita el calor.`, act: { kind: "tj", v: COOL_WATER_T } } : null,
          !s.agitDown || !s.agitOn ? { text: "Agitador abajo y girando («Bajar» y «Girar a ratos»).", why: "El agitador lleva el polvo caliente del centro contra la pared fría. Sin agitar, la torta seca aísla y el centro tarda horas en enfriarse.", act: { kind: "agit", down: true, on: true } } : null,
          { text: `Pulsa «Enfriar 30 min» hasta que el TI-402 (producto) marque ${COOL_MAX_T} °C o menos. Ahora marca ${fmt(T)} °C.`, why: "Mira el TI-402, no el TI-401: la camisa se enfría enseguida, pero lo que importa es la temperatura del producto, que va por detrás.", act: { kind: "cool" } },
        );
      return { text: "Lee el TI-402 (producto) y escribe su temperatura en la casilla del paso 7 de la hoja; luego pulsa «Anotar».", why: "Es la prueba de que el producto se descargó frío. Se anota en el momento y tal como lo marca el instrumento.", act: { kind: "rec", v: r1(T) } };
    }
    return first(
      valveHint(s, "XV-405", false, "El producto ya está frío: se cierra el vacío para romperlo con nitrógeno."),
      s.sp !== 0 ? { text: "Pon el regulador PCV-402 a 0,0 barg.", why: "Vas a romper el vacío con nitrógeno, y quieres que se quede a presión atmosférica (0 barg), ni a vacío ni con presión.", act: { kind: "sp", v: 0 } } : null,
      valveHint(s, "XV-402", true, "Entra nitrógeno hasta 0 barg: el equipo deja de estar a vacío sin que entre aire."),
      !s.agitDown || !s.agitOn ? { text: "Agitador abajo y girando («Bajar» y «Girar a ratos»).", why: "La pala empuja el polvo seco hacia la boca de descarga.", act: { kind: "agit", down: true, on: true } } : null,
      valveHint(s, "XV-406", true, "Es la válvula de descarga lateral, por donde sale el producto al bidón."),
      { text: "Pulsa «Descargar a bidones».", why: "El producto seco sale al bidón. Anota el peso: con él se calcula el rendimiento del lote.", act: { kind: "discharge" } },
    );
  }

  const open = N_VALVE_IDS.find((v) => s.valves[v]);
  if (open) return valveHint(s, open, false, "Al terminar se cierran todas las válvulas que se abrieron.");
  return { text: "Pulsa «Cerrar el lote» para enviar el registro a QA.", why: "QA revisa el registro y el laboratorio analiza el producto. Verás las observaciones y qué repasar.", act: { kind: "close" } };
}

/** Ejecuta una acción de pista (para pruebas automáticas). */
export function applyHint(s: NState, a: NHintAct) {
  switch (a.kind) {
    case "handover": return answerHandover(s, Object.fromEntries(HANDOVER_QUESTIONS.map((q) => [q.id, q.correct])));
    case "inert": return inert(s);
    case "transfer": return transfer(s);
    case "filter": return filterStep(s);
    case "wash": return wash(s);
    case "dry": return dryHour(s);
    case "lod": return lodSample(s);
    case "cool": return cool(s);
    case "rec": return recordCoolT(s, a.v);
    case "discharge": return discharge(s);
    case "close": return closeBatch(s);
    case "tell": return tellSupervisor(s, RELEVO_AVISO);
    case "valve": return toggleValve(s, a.v);
    case "sp": return setSp(s, a.v);
    case "tj": return setTj(s, a.v);
    case "agit": return setAgit(s, a.down, a.on);
  }
}

/** Nota de relevo modelo con el estado actual: qué paso, cómo está el equipo y qué incidencias hay. */
export function modelHandover(s: NState): string[] {
  const step = N_STEPS.find((x) => x.id === currentStep(s))!;
  const open = N_VALVE_IDS.filter((v) => s.valves[v]);
  const last = lastSample(s);
  const out = [
    `Lote ${s.lot} de FX-202 en el FD-401, ${fmtClock(s.clock)}.`,
    s.closed ? "Lote descargado y registro enviado a QA." : `Paso de la hoja: ${step.title.replace(/^\d+\.\s*/, "")}.`,
    `Lavados: ${s.washes} de 2 (FQ-404 ${s.washL} L). Soplados: ${s.blows} de 2. Horas de secado: ${s.hours}.`,
    `Válvulas abiertas: ${open.length ? open.join(", ") : "ninguna"}. PI-401: ${s.p < 0 ? `${mbarAbs(s.p)} mbar abs` : `${fmt(s.p)} barg`}. Camisa ${s.Tj} °C.`,
  ];
  if (last) out.push(`Último LOD: ${fmt(last.value, 2)} % a las ${fmtClock(last.time).slice(6)}.`);
  if (s.hours > 0) out.push(`Producto TI-402: ${fmt(productT(s))} °C${s.coolRec ? ` (anotado ${fmt(s.coolRec.value)} °C a las ${fmtClock(s.coolRec.time).slice(6)})` : ""}.`);
  const inc = s.findings.map((f) => f.text.split(":")[0]);
  if (s.mode === "relevo") inc.unshift(`la nota de relevo recibida no cuadraba (decía 2 lavados y N₂ cerrado; había 1 lavado y la XV-402 abierta)${s.supervisorTold ? ", avisado el supervisor" : ", sin avisar todavía al supervisor"}`);
  else if (s.supervisorTold) inc.push("hay avisos al supervisor en el registro");
  out.push(inc.length ? `Incidencias: ${inc.join("; ")}.` : "Sin incidencias.");
  return out;
}
