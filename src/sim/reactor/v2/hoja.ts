// Reactor R-204 v2: hoja de producción (batch record) de la etapa completa del AX-22 y revisión de Calidad
// (docs/plan/reactor-v2.md, apartado 6). Misma forma que la hoja de v1 (Campo, Hoja, anotar, revisar) para que la
// pantalla reutilice `HojaPanel` y `Review`. Proceso, producto y equipos ficticios; en planta manda el SOP vigente.

import { PASOS_V2 } from "./planta";
import { P2, fmt, fmtHora, kgTotal, o2, tmControl, tmReal, volumen } from "./nucleo";
import { solidoDe } from "./aislamiento";
import { lecturas } from "./model";
import { GUIA_V2 } from "./guia";
import type { PasoId, State } from "./tipos";

export type Campo = {
  id: string;
  paso: PasoId;
  label: string;
  unit?: string;
  spec?: string;
  kind: "number" | "time" | "select" | "text";
  options?: string[];
  min?: number;
  max?: number;
  /** Valor real en el momento de anotar, para comprobar la exactitud (ALCOA+). */
  real?: (s: State) => number | string | null;
  /** Tolerancia admitida entre lo anotado y lo real. */
  tol?: number;
  /** Momento en que ocurrió lo que se anota, para comprobar que la anotación es contemporánea. */
  cuando?: (s: State) => number | null;
  /** Dónde se lee el dato en la pantalla. */
  donde?: string;
  /** Cambio n.º 5. Solo para un camino (FN-210 directo o C-215 y secado en FN-210); sin él, siempre. */
  aplica?: (s: State) => boolean;
};

/** Instrucciones de cada paso (6.2): «Qué se hace» de 1.2 y «Operador» de 5, con sus especificaciones. */
const INSTR: Record<PasoId, string[]> = {
  previas: [
    "Reactor R-204 limpio y liberado (etiqueta «Limpio»); válvula de fondo XV-204F cerrada.",
    "PI-204D sin presión; barrera LI-204S entre el 40 y el 80 %; nitrógeno PI-N2 a 4,0 bar g o más.",
    "HT-211 con 2640–2660 kg (WI-211), HT-213 con 790–810 kg, HT-214 con 295–305 kg a ≤ 10 °C, HT-205 con ≥ 605 kg; etiquetas «Aprobado».",
    "D-204 vacío (LI-204R 0 %); espacio libre en T-207 y T-208; P-204J en marcha con FI-204J ≥ 6 kg/s; XV-CC abierta.",
  ],
  inertizacion: [
    "Tres ciclos: PIC-204 en vacío con consigna 200 mbar abs y P-206 hasta ≤ 200 mbar abs; parar P-206 y romper con N₂ por XV-204N hasta 1000 mbar abs.",
    "Oxígeno final (AI-204) por debajo del 2,0 %. Después, PIC-204 en presión a 0,05 bar g.",
  ],
  carga: [
    "Cargar 2610 kg de solución de AX-21 en tolueno desde HT-211 por gravedad. Cantidad objetivo WQ-211 = 2610 kg con preaviso de 50 kg: el DCS avisa, pero cierras tú XV-211 al llegar (WI-211).",
    "Los primeros 300 L con HV-211 al 50 % (tubo buzo sin sumergir, ≤ 120 L/min, FI-211); después, HV-211 abierta del todo. El interlock I-05 no deja abrir XV-211 con oxígeno por encima del 2 %.",
  ],
  agitacion: ["Con más de 500 L, arrancar M-204 a 90 rpm (SI-204)."],
  calentamiento: ["TIC-204 en automático a 70 °C con TIC-204J en cascada; diferencia camisa-masa ≤ 50 °C (TDI-204)."],
  adicion: [
    "Preselección FQ-205 = 600 kg (para P-205 y cierra XV-205 sola); FIC-205 a 600 kg/h; abrir XV-205 y arrancar P-205.",
    "Masa entre 68 y 75 °C. Duración ≥ 60 min (el totalizador corta 0,5 kg antes: 59,9 min cuenta como 60).",
  ],
  reflujo: ["XV-CC y XV-204RF abiertas; consigna 120 °C; la masa hierve a unos 115 °C; 2 h de reflujo (cronómetro del DCS)."],
  ipc: ["Muestra de control con agitación (campo). B ≤ 0,5 %; impureza ≤ 0,30 % (30 min de laboratorio)."],
  enfriamiento: ["Medio de frío glicol; TIC-204 a 55 °C. Temperatura final 50–60 °C (TI-204)."],
  lavado1: [
    "PIC-204 en presión (ventea el CO₂). Objetivo WQ-213 = 800 kg; HV-213 al 25 % (campo) y XV-213; ≥ 20 min; presión ≤ 0,30 bar g (PI-204).",
    "Agitar 15 min a 80 rpm desde que se cierra XV-213 (cronómetro).",
  ],
  decantacion1: [
    "Parar el agitador y anotar la hora; reposo ≥ 30 min; pH de la acuosa ≥ 7,5 (campo).",
    "Abrir XV-207 y XV-204F; fase inferior a T-207 mirando SG-204F y AI-204C; la capa intermedia va con la acuosa; cerrar al ver la orgánica o con AAL-204C. Esperado: 950–1040 kg (LI-207).",
  ],
  lavado2: ["Llenar HT-212 desde la red (WQ-212A = 600 kg, cierras tú XV-212A). Cargar 600 kg (WQ-212) con HV-212 y XV-212; agitar 15 min."],
  decantacion2: [
    "Parar el agitador; reposo ≥ 10 min en el reactor; pasar la fase inferior y la banda a la bola S-206 (XV-206, XV-204F) hasta ver orgánica clara en SG-204F.",
    "Reposo ≥ 20 min en la bola (SG-206); fase inferior a T-207 (XV-206W, XV-206F), 620–660 kg; la orgánica de vuelta al R-204 con P-208 (XV-206R). La bola tiene que quedar vacía.",
  ],
  secado: ["Condensado por la bola S-204 (XV-204SP abierta, XV-204RF cerrada); consigna 120 °C; purgar el agua de S-204 a T-207 (XV-204S); hasta TI-204V ≥ 109 °C."],
  concentracion: [
    "TIC-204 a 70 °C; al llegar, XV-204SP cerrada y XV-204D abierta; PIC-204 en vacío a 400 mbar abs y escalones de 50 mbar cada 10 min hasta 200.",
    "Masa ≤ 75 °C; vigilar espuma (SG-204), LI-204 y LI-204R. Al llegar a 2200 L (2150–2250), TIC-204 a 60 °C y cerrar XV-204D. Destilado esperado 800–1000 L.",
  ],
  ipc2: ["Muestra para Karl Fischer (campo, con agitación): agua ≤ 0,05 %. Romper el vacío con nitrógeno (PIC-204 en presión), nunca con aire."],
  siembra: ["TIC-204 a 52 °C; con la masa estable, sembrar 3 kg (2,9–3,1) de AX-22 por la tolva SH-204 a 51–53 °C; anotar el lote de semilla; madurar 30 min."],
  cristalizacion: ["TIC-204 con límite camisa-masa de 15 °C y rampa a 3 °C a 16 °C/h (≥ 180 min); medio glicol; mantener ≥ 60 min a 0–5 °C."],
  preparacionFN: [
    "FN-210 limpio, tela revisada, palas arriba (ZI-210 ≥ 90 %), XV-210D, XV-210S y XV-210P cerradas; D-210 vacío; báscula WI-210E libre.",
    "Inertizar el FN-210: dos ciclos de vacío con P-211 por XV-210P hasta ≤ 200 mbar abs y N₂ por XV-210N hasta ≥ 950 mbar abs; O₂ (AI-210) ≤ 2,0 %. Dejar a 0 bar g (XV-210V) con el XI-210 «listo para recibir».",
    "Si la hoja del lote dice centrífuga: C-215 inertizada, en marcha a 800 rpm (XI-215 «lista para cargar»), y HT-214 rellenado a 420–430 kg desde T-210 (XV-210B, P-210) para los lavados de la cesta y el aclarado.",
  ],
  descarga: [
    "Destino según la hoja del lote (por defecto el filtro-secador FN-210; o la centrífuga C-215 por cargas), comprobando que está listo. Abrir XV-210F (o XV-210C), XV-210 y XV-204F; arrancar P-207 con agitación.",
    "Con C-215: cargas de unos 140 kg de cristal (hasta ≤ 300 L en la cesta, LI-215); parar P-207 entre cargas (ver «Filtración»).",
    "Aclarado con 300 kg (295–305) de tolueno a ≤ 10 °C de HT-214 por la bola de lavado. Vaciar D-204 a T-209 con P-209.",
  ],
  filtracion: [
    "FN-210: con toda la suspensión dentro, XV-210V cerrada, abrir XV-210S y presurizar con N₂ (XV-210N, PCV-210 a 1,0 bar g; máximo 1,3). Filtrar hasta que el líquido llegue a la torta (LI-210F ≤ 10 L): no dejar que la torta se quede seca.",
    "C-215: por cada carga, llenar a 800 rpm, escurrir, lavar (ver «Lavado de la torta»), escurrir a 1000 rpm 5 min, bajar a ≤ 100 rpm, abrir XV-215D y rasquetear (2 min) al FN-210. Filtrado claro en SG-215: si sale turbio, parar P-207 y avisar.",
  ],
  lavadoTorta: [
    "Tolueno frío (≤ 10 °C) de HT-214 por gravedad (HV-214 y XV-214F al FN-210, o XV-214C a la cesta). FN-210: rellenar HT-214 a 300 kg (XV-210B, P-210); dos lavados de 150 kg (145–155): ventear a 0 bar g, cargar, presurizar y filtrar hasta la torta.",
    "C-215: 30 kg (25–35) por carga con la cesta a 800 rpm. Antes de cada lavado la torta no debe quedarse seca: se agrieta y el lavado se va por las grietas.",
  ],
  soplado: ["FN-210: con el último lavado filtrado, soplar la torta con N₂ a 1,0 bar g y XV-210S abierta ≥ 30 min (cronómetro). Con C-215 la torta llega escurrida: no se sopla."],
  secadoFN: [
    "XV-210S y XV-210N cerradas; ventear a 0 bar g, cerrar XV-210V; abrir XV-210P y arrancar P-211 (≤ 100 mbar abs, PI-210). TIC-210 a 50 °C (máximo 55 °C en el producto, TI-210).",
    "La primera hora con las palas arriba (torta pastosa, LOD > 15 %: agitar hace bolas); después M-210 en marcha y palas abajo (ZI-210 ≤ 20 %). Vigilar II-210.",
  ],
  lod: ["Romper el vacío con N₂ hasta 0 bar g (nunca con aire), muestra por el tomamuestras con las palas arriba; LOD ≤ 0,5 % (20 min de laboratorio). Si no cumple, volver a hacer vacío y seguir secando."],
  enfriadoFN: ["TIC-210 a 15 °C con el FN-210 inerte y agitando; producto ≤ 30 °C en las dos sondas (TI-210 y TI-210B) antes de descargar."],
  envasado: [
    "Verificar WI-210E con la pesa patrón de 20 kg (19,9–20,1). FN-210 a 0 bar g, M-210 en marcha; bidón en la báscula (tara), abrir XV-210D y bajar las palas; cerrar XV-210D a 50 kg (WAH-210E avisa); cerrar y etiquetar cada bidón (50,0 ± 0,5 kg).",
    "Muestra del producto para Calidad del primer bidón. Al terminar, palas arriba y M-210 parado; queda un talón de unos 4 kg sobre la tela.",
  ],
  limpieza: ["Rellenar HT-211 con 260 kg desde T-210 (P-210); cargar 255–265 kg al R-204; 60 min a 55–65 °C; descargar a T-209; etiqueta «Sucio»."],
  cierre: ["Parte de relevo en cada cambio de turno, incidencias y firma."],
};

export const PASOS: { id: PasoId; title: string; instr: string[] }[] = PASOS_V2.map((p) => ({ id: p.id, title: `${p.n}. ${p.titulo}`, instr: INSTR[p.id] }));

const L = (s: State, tag: string) => {
  const v = lecturas(s)[tag]?.valor;
  return typeof v === "number" ? v : null;
};
const cron = (s: State, id: string) => s.cronometros.find((c) => c.id === id);
const muestra = (s: State, que: "ipc" | "ph" | "kf") => [...s.samples].reverse().find((x) => x.que === que && x.ready <= s.t) ?? null;
const tomada = (s: State, que: "ipc" | "ph" | "kf") => [...s.samples].reverse().find((x) => x.que === que)?.t ?? null;
const dec = (s: State, desde: "R-204" | "S-206") => [...s.registros.decantaciones].reverse().find((d) => d.desde === desde) ?? null;
const paro = (s: State, paso: PasoId) => [...s.registros.paroAgitador].reverse().find((p) => p.paso === paso)?.t ?? null;
const INTERFASE = ["Nítida", "Con capa intermedia fina", "Turbia", "Emulsión"];
const interfase = (s: State, id: "R-204" | "S-206") => {
  const fa = s.fases[id];
  if (fa.capaIntermedia > 30) return "Emulsión";
  if (fa.f < 0.9 && fa.reposoDesde !== null) return "Turbia";
  return fa.capaIntermedia > 1 ? "Con capa intermedia fina" : "Nítida";
};
export const DESTINO_TEXTO = { "C-215": "Centrífuga C-215", "FN-210": "Filtro FN-210" } as const;
/** Camino del aislamiento que sigue el lote (el que se usó o, si aún no se ha descargado, el de la hoja). */
const camino = (s: State) => s.registros.destinoUsado ?? s.destinoHoja;
const viaFN = (s: State) => camino(s) === "FN-210";
const viaC = (s: State) => camino(s) === "C-215";
const kgLavados = (s: State) => s.registros.lavadosTorta.reduce((a, l) => a + l.kg, 0);
/** Tolueno de HT-214 que fue al reactor (aclarado): todo lo que salió de HT-214 menos los lavados de la torta. */
export const kgAclarado = (s: State) => Math.max(0, s.totales["WQ-214"] - kgLavados(s));
const ultimaLod = (s: State) => {
  const m = [...s.muestrasSecado].reverse().find((x) => x.que === "lod" && x.ready <= s.t);
  return m && m.que === "lod" ? m : null;
};
/** Cristal envasado, en los equipos de aislamiento y derramado (kg). */
export const productoAislado = (s: State) => solidoDe(s.envasado.m) + solidoDe(s.recipientes["FN-210"].m) + solidoDe(s.recipientes["C-215"].m);

type C = Omit<Campo, "paso">;
const num = (id: string, label: string, unit: string, spec: string | undefined, min: number | undefined, max: number | undefined, real: Campo["real"], tol: number, donde: string, cuando?: Campo["cuando"]): C =>
  ({ id, label, unit, spec, kind: "number", min, max, real, tol, donde, cuando });
const hora = (id: string, label: string, real: (s: State) => number | null, donde: string): C =>
  ({ id, label, kind: "time", real, cuando: real, donde });
const sel = (id: string, label: string, options: string[], spec: string | undefined, real: Campo["real"], donde: string): C =>
  ({ id, label, kind: "select", options, spec, real, donde });
const txt = (id: string, label: string, donde: string): C => ({ id, label, kind: "text", donde });

const POR_PASO: Record<PasoId, C[]> = {
  previas: [
    sel("estado", "Etiqueta de estado del R-204", ["Limpio", "En uso", "Sucio"], "Limpio", (s) => s.inputs.etiqueta, "Etiqueta del equipo"),
    sel("fondo", "Válvula de fondo XV-204F", ["Abierta", "Cerrada"], "Cerrada", (s) => (s.valvulas["XV-204F"].pos > 5 ? "Abierta" : "Cerrada"), "Sinóptico, área Fondo"),
    num("pdisco", "PI-204D", "bar g", "0,00", undefined, 0.02, (s) => s.r.pDisco, 0.01, "Área Reactor"),
    num("barrera", "Líquido de barrera LI-204S", "%", "40–80", 40, 80, (s) => s.r.barrera, 2, "Área Reactor"),
    num("n2", "Nitrógeno de red PI-N2", "bar g", "≥ 4,0", 4, undefined, (s) => L(s, "PI-N2"), 0.2, "Área Servicios"),
    num("ht211", "Peso de HT-211 (WI-211)", "kg", "2640–2660", 2640, 2660, (s) => L(s, "WI-211"), 2, "Área Tanques de cabeza"),
    num("ht213", "Peso de HT-213 (WI-213)", "kg", "790–810", 790, 810, (s) => L(s, "WI-213"), 2, "Área Tanques de cabeza"),
    num("ht214", "Peso de HT-214 (WI-214)", "kg", "295–305", 295, 305, (s) => L(s, "WI-214"), 2, "Área Tanques de cabeza"),
    num("ht205", "Peso de HT-205 (WI-205)", "kg", "≥ 605", 605, undefined, (s) => L(s, "WI-205"), 2, "Área Tanques de cabeza"),
    num("d204", "Nivel de D-204 (LI-204R)", "%", "0", undefined, 0.5, (s) => L(s, "LI-204R.pct"), 0.5, "Área Cabeza"),
    num("tcu", "Circulación de la camisa FI-204J", "kg/s", "≥ 6", 6, undefined, (s) => s.r.circ, 0.2, "Faceplate de la TCU"),
  ],
  inertizacion: [
    ...[0, 1, 2].map((k) => num(`ciclo${k + 1}`, `Ciclo ${k + 1}: presión mínima`, "mbar abs", "≤ 200", undefined, 200, (s) => s.registros.ciclos[k]?.pMin ?? null, 5, "PIC-204 (lista de ciclos)")),
    num("o2", "Oxígeno final AI-204", "%", "< 2,0", undefined, 2, (s) => o2(s), 0.05, "Área Reactor"),
  ],
  carga: [
    num("cargado", "Solución cargada (WQ-211)", "kg", "2600–2620", 2600, 2620, (s) => s.registros.cargas["WQ-211"]?.kg ?? s.totales["WQ-211"], 2, "Faceplate de HT-211"),
    num("caudalIni", "Caudal máximo hasta 300 L (FI-211)", "L/min", "≤ 120", undefined, 120, (s) => s.registros.cargas["WQ-211"]?.caudalMaxIni ?? null, 5, "Faceplate de HT-211"),
    num("nivelCarga", "Nivel tras la carga LI-204", "%", "unos 50", 45, 55, (s) => L(s, "LI-204.pct"), 1, "Área Reactor"),
  ],
  agitacion: [num("rpm", "Agitador SI-204", "rpm", "85–95", 85, 95, (s) => s.r.rpm, 2, "Área Reactor")],
  calentamiento: [
    hora("horaCal", "Hora en que la masa llega a 70 °C", (s) => s.pausas.find((p) => p.tipo === "consigna")?.t ?? null, "Pausa «llega a la consigna»"),
    num("tmCal", "Temperatura de masa TI-204", "°C", "68–75", 68, 75, (s) => tmControl(s), 0.5, "Área Reactor"),
  ],
  adicion: [
    hora("iniAd", "Inicio de la adición", (s) => s.registros.inicioAdicion, "Registro de acciones"),
    hora("finAd", "Fin de la adición", (s) => s.registros.finAdicion, "Pausa de FQ-205"),
    num("kgB", "B dosificado (FQ-205)", "kg", "597–603", 597, 603, (s) => s.bIndicado, 1, "Faceplate de HT-205"),
    num("tminAd", "Temperatura mínima en la adición", "°C", "≥ 68", 68, undefined, (s) => s.registros.minTmAdicion, 0.5, "Tendencias"),
    num("tmaxAd", "Temperatura máxima en la adición", "°C", "≤ 75", undefined, 75, (s) => s.registros.maxTmAdicion, 0.5, "Tendencias"),
  ],
  reflujo: [
    hora("iniRef", "Inicio del reflujo", (s) => s.registros.inicioReflujo, "Tiempos de la hoja"),
    hora("finRef", "Fin del reflujo (2 h)", (s) => cron(s, "reflujo")?.cumplido ?? null, "Tiempos de la hoja"),
    num("tmRef", "Temperatura de reflujo TI-204", "°C", "113–117", 113, 117, (s) => tmControl(s), 0.5, "Área Reactor"),
  ],
  ipc: [
    hora("horaIpc", "Hora de la muestra", (s) => tomada(s, "ipc"), "Laboratorio y avisos"),
    num("bRes", "B residual", "%", "≤ 0,5", undefined, 0.5, (s) => { const m = muestra(s, "ipc"); return m && m.que === "ipc" ? m.bResidual : null; }, 0.01, "Laboratorio y avisos"),
    num("imp", "Impureza", "%", "≤ 0,30", undefined, 0.3, (s) => { const m = muestra(s, "ipc"); return m && m.que === "ipc" ? m.impureza : null; }, 0.01, "Laboratorio y avisos"),
  ],
  enfriamiento: [num("tmFin", "Temperatura final TI-204", "°C", "50–60", 50, 60, (s) => tmControl(s), 0.5, "Área Reactor")],
  lavado1: [
    num("kgBic", "Bicarbonato cargado (WQ-213)", "kg", "795–805", 795, 805, (s) => s.registros.cargas["WQ-213"]?.kg ?? null, 2, "Faceplate de HT-213"),
    hora("iniBic", "Inicio de la carga del bicarbonato", (s) => s.registros.cargas["WQ-213"]?.ini ?? null, "Registro de XV-213"),
    hora("finBic", "Fin de la carga (≥ 20 min)", (s) => s.registros.cargas["WQ-213"]?.fin ?? null, "Registro de XV-213"),
    num("pmaxBic", "Presión máxima en la carga", "bar g", "≤ 0,30", undefined, 0.3, (s) => s.registros.pmaxBic, 0.02, "Faceplate de PIC-204"),
    hora("paroAg1", "Hora de paro del agitador", (s) => paro(s, "decantacion1"), "Registro de acciones"),
  ],
  decantacion1: [
    sel("interfase1", "Aspecto de la interfase (SG-204)", INTERFASE, undefined, (s) => interfase(s, "R-204"), "Mirilla SG-204"),
    num("ph1", "pH de la fase acuosa", "", "≥ 7,5", 7.5, undefined, (s) => { const m = muestra(s, "ph"); return m && m.que === "ph" ? m.ph : null; }, 0.1, "Laboratorio y avisos"),
    hora("iniDec1", "Inicio de la decantación (≥ 30 min tras el paro)", (s) => dec(s, "R-204")?.ini ?? null, "Registro de XV-204F"),
    hora("finDec1", "Fin de la decantación", (s) => dec(s, "R-204")?.fin ?? null, "Registro de XV-204F"),
    num("kgAcuosa1", "Fase acuosa a T-207", "kg", "950–1040", 950, 1040, (s) => dec(s, "R-204")?.kgAcuosa ?? null, 5, "LI-207 (kg)"),
  ],
  lavado2: [
    num("kgAgua", "Agua cargada (WQ-212)", "kg", "595–605", 595, 605, (s) => s.registros.cargas["WQ-212"]?.kg ?? null, 2, "Faceplate de HT-212"),
    hora("paroAg2", "Hora de paro del agitador", (s) => paro(s, "decantacion2"), "Registro de acciones"),
  ],
  decantacion2: [
    num("reposoR2", "Reposo en el reactor antes de pasar a la bola", "min", "≥ 10", 10, undefined, (s) => (cron(s, "reposoR2")?.acumulado ?? 0) / 60, 1, "Tiempos de la hoja"),
    sel("interfase2", "Aspecto de la interfase en la bola (SG-206)", INTERFASE, undefined, (s) => interfase(s, "S-206"), "La bola S-206"),
    hora("iniBola", "Deja de entrar líquido en S-206", (s) => cron(s, "reposoBola")?.desde ?? null, "Tiempos de la hoja"),
    hora("finBola", "Empieza a vaciarse la bola (≥ 20 min)", (s) => dec(s, "S-206")?.ini ?? null, "Registro de XV-206F"),
    num("kgAcuosa2", "Fase acuosa de la bola a T-207", "kg", "620–660", 620, 660, (s) => dec(s, "S-206")?.kgAcuosa ?? null, 5, "LI-207 (kg)"),
    sel("bolaVacia", "Bola S-206 al terminar", ["Vacía", "Con líquido"], "Vacía", (s) => (volumen(s, "S-206") > 5 ? "Con líquido" : "Vacía"), "LI-206"),
  ],
  secado: [
    hora("iniSec", "Empieza a hervir", (s) => s.registros.iniSecado, "Área Cabeza"),
    num("purgas", "Agua purgada de S-204 (suma)", "kg", undefined, undefined, undefined, (s) => s.registros.kgAguaPurgada, 1, "Faceplate de S-204"),
    hora("horaTv", "TI-204V llega a 109 °C", (s) => s.registros.horaTv109, "Área Cabeza"),
    num("tvFin", "TI-204V al terminar", "°C", "≥ 109", 109, undefined, (s) => s.r.tv, 0.5, "Área Cabeza"),
  ],
  concentracion: [
    num("pmin", "Presión mínima", "mbar abs", "195–210", 195, 210, (s) => s.registros.pminConc, 5, "Faceplate de PIC-204"),
    num("tmaxConc", "Temperatura máxima de la masa", "°C", "≤ 75", undefined, 75, (s) => s.registros.tmaxConc, 0.5, "Faceplate de TIC-204"),
    num("volFinal", "Volumen final LI-204", "L", "2150–2250", 2150, 2250, (s) => L(s, "LI-204"), 10, "Área Reactor"),
    num("volDest", "Destilado en D-204 (LI-204R)", "L", "800–1000", 800, 1000, (s) => L(s, "LI-204R"), 10, "Área Cabeza"),
  ],
  ipc2: [
    hora("horaKf", "Hora de la muestra", (s) => tomada(s, "kf"), "Laboratorio y avisos"),
    num("kf", "Agua por Karl Fischer", "%", "≤ 0,05", undefined, 0.05, (s) => { const m = muestra(s, "kf"); return m && m.que === "kf" ? m.agua : null; }, 0.005, "Laboratorio y avisos"),
  ],
  siembra: [
    num("tSiembra", "Temperatura al sembrar", "°C", "51–53", 51, 53, (s) => s.registros.siembra?.tm ?? null, 0.3, "Área Reactor", (s) => s.registros.siembra?.t ?? null),
    num("kgSemilla", "Semilla", "kg", "2,9–3,1", 2.9, 3.1, (s) => s.registros.siembra?.kg ?? null, 0.05, "Tolva SH-204"),
    txt("loteSemilla", "Lote de la semilla", "Etiqueta del saco (campo)"),
    sel("aspecto", "Aspecto tras sembrar (SG-204)", ["Se enturbia poco a poco", "La semilla desaparece", "Espesa de golpe"], "Se enturbia poco a poco",
      (s) => (s.registros.semillaDisuelta ? "La semilla desaparece" : s.r.cristal.nucleacion === "espontanea" ? "Espesa de golpe" : "Se enturbia poco a poco"), "Mirilla SG-204"),
  ],
  cristalizacion: [
    hora("iniRampa", "Inicio de la rampa", (s) => s.registros.iniRampa, "Faceplate de TIC-204"),
    hora("finRampa", "Fin de la rampa (≥ 180 min)", (s) => s.registros.finRampa, "Faceplate de TIC-204"),
    num("tFinal", "Temperatura final TI-204", "°C", "0–5", 0, 5, (s) => tmControl(s), 0.5, "Área Reactor"),
    hora("finMant", "Fin del mantenimiento (≥ 60 min a 0–5 °C)", (s) => cron(s, "mantenimiento")?.cumplido ?? null, "Tiempos de la hoja"),
    num("maxDTcrist", "Diferencia camisa-masa máxima", "°C", "≤ 15", undefined, 15, (s) => s.registros.maxDTcrist, 0.5, "TDI-204"),
  ],
  descarga: [
    sel("destino", "Destino de la suspensión", ["Centrífuga C-215", "Filtro FN-210"], undefined, (s) => (s.registros.destinoUsado ? DESTINO_TEXTO[s.registros.destinoUsado] : null), "Hoja del lote y faceplate de P-207"),
    hora("iniDesc", "Inicio de la descarga", (s) => s.registros.iniDescarga, "Registro de P-207"),
    hora("finDesc", "Fin de la descarga", (s) => s.registros.finDescarga, "Registro de P-207"),
    num("kgAclarado", "Tolueno de aclarado (WQ-214, sin los lavados de la torta)", "kg", "295–305", 295, 305, (s) => kgAclarado(s), 2, "Faceplate de HT-214"),
    num("l208", "Aguas madres en T-208", "L", undefined, undefined, undefined, (s) => L(s, "LI-208.L"), 20, "Área Fondo"),
    num("kgDesc", "Masa descargada", "kg", undefined, undefined, undefined, (s) => s.mDescargado, 10, "Faceplate de P-207"),
    num("volD204", "Destilado vaciado a T-209", "L", undefined, undefined, undefined, (s) => s.registros.volDestilado, 20, "LI-204R antes y después"),
  ],
  preparacionFN: [
    num("ciclosFN", "Ciclos de vacío y N₂ en el FN-210", "", "≥ 2", 2, undefined, (s) => s.registros.ciclosFN.length, 0, "Faceplate del FN-210"),
    num("o2FN", "Oxígeno en el FN-210 (AI-210)", "%", "≤ 2,0", undefined, 2, (s) => s.fn.o2, 0.2, "Área Centrífuga y secador"),
    num("palasPrep", "Altura de las palas (ZI-210)", "%", "≥ 90", 90, undefined, (s) => s.fn.altura, 2, "Faceplate de M-210"),
  ],
  filtracion: [
    { ...hora("iniFiltr", "Inicio de la filtración con N₂", (s) => s.registros.iniFiltracion, "Faceplate del FN-210"), aplica: viaFN },
    { ...hora("finFiltr", "Fin de la filtración (líquido en la torta)", (s) => s.registros.finFiltracion, "LI-210F"), aplica: viaFN },
    { ...num("pmaxFN", "Presión máxima del FN-210 (PI-210)", "bar g", "≤ 1,3", undefined, 1.3, (s) => s.registros.pmaxFN, 0.05, "Tendencia de PI-210"), aplica: viaFN },
    { ...num("cargasC215", "Cargas de la centrífuga", "", undefined, undefined, undefined, (s) => s.registros.cargasC215.length, 0, "Registro de C-215"), aplica: viaC },
    { ...num("liqCesta", "Líquido máximo en la cesta (LI-215)", "L", "≤ 300", undefined, 300, (s) => s.registros.maxLiquidoCesta, 10, "Tendencia de LI-215"), aplica: viaC },
  ],
  lavadoTorta: [
    num("nLav", "Lavados de la torta", "", "≥ 2", 2, undefined, (s) => s.registros.lavadosTorta.length, 0, "Faceplate de HT-214"),
    num("kgLav", "Tolueno de los lavados de la torta", "kg", undefined, undefined, undefined, (s) => kgLavados(s), 2, "Faceplate de HT-214"),
    num("tLav", "Temperatura del tolueno de lavado (TI-214)", "°C", "≤ 10", undefined, 10, (s) => s.recipientes["HT-214"].T, 0.5, "Faceplate de HT-214"),
  ],
  soplado: [
    { ...num("minSoplado", "Tiempo de soplado con N₂", "min", "≥ 30", 30, undefined, (s) => (cron(s, "soplado")?.acumulado ?? 0) / 60, 2, "Tiempos de la hoja"), aplica: viaFN },
  ],
  secadoFN: [
    hora("iniSecFN", "Inicio del secado a vacío", (s) => s.registros.iniSecadoFN, "Faceplate del FN-210"),
    num("spCamisaFN", "Consigna de la camisa (TIC-210)", "°C", "≤ 55", undefined, 55, (s) => s.fn.spCamisa, 0.5, "Faceplate de TCU-210"),
    num("pSecado", "Vacío del secado (PI-210)", "mbar abs", "≤ 100", undefined, 100, (s) => s.fn.p * 1000, 5, "Faceplate del FN-210"),
  ],
  lod: [
    hora("horaLod", "Hora de la muestra de LOD", (s) => ultimaLod(s)?.t ?? null, "Tomamuestras del FN-210"),
    num("lod", "Pérdida por secado (LOD)", "%", "≤ 0,5", undefined, 0.5, (s) => ultimaLod(s)?.lod ?? null, 0.02, "Resultado del laboratorio"),
    num("tmaxProd", "Temperatura máxima del producto en el secado", "°C", "≤ 55", undefined, 55, (s) => s.registros.tmaxProducto, 0.5, "Tendencia de TI-210"),
  ],
  enfriadoFN: [
    num("tProdA", "Temperatura del producto TI-210", "°C", "≤ 30", undefined, 30, (s) => L(s, "TI-210"), 0.5, "Faceplate del FN-210"),
    num("tProdB", "Temperatura del producto TI-210B", "°C", "≤ 30", undefined, 30, (s) => L(s, "TI-210B"), 0.5, "Faceplate del FN-210"),
    num("pAntesDesc", "Presión del FN-210 antes de descargar (PI-210)", "bar g", "−0,05 a 0,05", -0.05, 0.05, (s) => s.fn.p - P2.pAtm, 0.02, "Faceplate del FN-210"),
  ],
  envasado: [
    num("verifBasc", "Verificación de WI-210E con la pesa de 20 kg", "kg", "19,9–20,1", 19.9, 20.1, (s) => s.registros.verificacionBascula?.leido ?? null, 0.05, "Báscula WI-210E"),
    num("nEnvases", "Envases llenados", "", undefined, undefined, undefined, (s) => s.envasado.cerrados.length, 0, "Etiquetas"),
    num("kgEnvasado", "Producto envasado (suma de las etiquetas)", "kg", undefined, undefined, undefined, (s) => s.envasado.cerrados.reduce((a, e) => a + e.indicado, 0), 1, "Etiquetas"),
    sel("muestraQC", "Muestra del producto para Calidad", ["Tomada", "No tomada"], "Tomada", (s) => (s.muestrasSecado.some((x) => x.que === "qc") ? "Tomada" : "No tomada"), "Registro de muestras"),
    hora("finEnv", "Fin del envasado", (s) => s.registros.finEnvasado, "Registro de envasado"),
  ],
  limpieza: [
    num("kgLimp", "Tolueno de limpieza (WQ-211)", "kg", "255–265", 255, 265, (s) => s.totales["WQ-211"], 2, "Faceplate de HT-211"),
    num("tLimp", "Temperatura de limpieza", "°C", "55–65", 55, 65, (s) => tmControl(s), 0.5, "Área Reactor"),
    num("minLimp", "Tiempo a 55–65 °C", "min", "≥ 60", 60, undefined, (s) => (cron(s, "limpieza")?.acumulado ?? 0) / 60, 2, "Tiempos de la hoja"),
    sel("estadoFin", "Etiqueta al terminar", ["Limpio", "En uso", "Sucio"], "Sucio", (s) => s.inputs.etiqueta, "Etiqueta del equipo"),
  ],
  cierre: [txt("relevo", "Parte de relevo (cambios de turno)", "Al cambiar de turno"), txt("incidencias", "Incidencias", "Lo que haya pasado")],
};

export const CAMPOS: Campo[] = (Object.keys(POR_PASO) as PasoId[]).flatMap((p) => POR_PASO[p].map((c) => ({ ...c, paso: p })));

export type Entry = { value: string; t: number; real: number | string | null; when: number | null };
export type Hoja = { entries: Record<string, Entry>; firmas: Partial<Record<PasoId, number>> };

export const newHoja = (): Hoja => ({ entries: {}, firmas: {} });

export function parseNum(v: string): number | null {
  const n = Number(v.replace(/\s/g, "").replace(",", "."));
  return v.trim() !== "" && Number.isFinite(n) ? n : null;
}

/** Convierte «hh:mm» en segundos de planta; el lote empieza a las 06:00 y puede pasar de medianoche. */
export function parseHora(v: string, cerca = 0): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  let min = Number(m[1]) * 60 + Number(m[2]) - 6 * 60;
  if (min < 0) min += 24 * 60;
  let t = min * 60;
  while (t + 12 * 3600 < cerca) t += 24 * 3600; // del día siguiente
  return t;
}

/** Anota un dato: guarda el valor, la hora y lo que marcaba el sistema en ese momento. */
export function anotar(h: Hoja, s: State, id: string, value: string) {
  const c = CAMPOS.find((x) => x.id === id);
  if (!c) return;
  h.entries[id] = { value, t: s.t, real: c.real ? c.real(s) : null, when: c.cuando ? c.cuando(s) : null };
}

/** Valor que el operador automático (y la guía) anotarían ahora: lo real, con el formato de la hoja. */
export function valorParaAnotar(s: State, id: string): string {
  const c = CAMPOS.find((x) => x.id === id);
  if (!c || !c.real) return "";
  const v = c.real(s);
  if (v === null) return "";
  if (typeof v === "string") return v;
  if (c.kind === "time") return fmtHora(v);
  const d = c.unit === "kg" || c.unit === "L" || c.unit === "mbar abs" || c.unit === "L/min" || c.unit === "rpm" ? 0
    : c.unit === "bar g" || (c.unit === "%" && id !== "barrera" && id !== "nivelCarga") ? 2 : 1;
  return fmt(v, d);
}

export function fueraDeSpec(c: Campo, v: string): boolean {
  if (c.kind === "select") return c.spec !== undefined && v !== c.spec;
  if (c.kind !== "number") return false;
  const n = parseNum(v);
  if (n === null) return false;
  return (c.min !== undefined && n < c.min) || (c.max !== undefined && n > c.max);
}

/* ───────────────────────────── Revisión de Calidad (6.3) ───────────────────────────── */

export type Gravedad = "crítica" | "mayor" | "menor";
export type Leccion = { slug: string; titulo: string };
export type Hallazgo = { grav: Gravedad; texto: string; porque?: string; leccion?: Leccion };

const lec = (slug: string, titulo: string): Leccion => ({ slug, titulo });
export const LEC = {
  fluidos: lec("fluidos-a-fondo", "Fluidos a fondo"),
  atex: lec("atex-a-fondo", "Atmósferas explosivas a fondo"),
  hoja: lec("hoja-de-produccion-a-fondo", "La hoja de producción a fondo"),
  esteq: lec("estequiometria-a-fondo", "Estequiometría a fondo"),
  inert: lec("inertizacion-a-fondo", "Inertización a fondo"),
  extr: lec("extraccion-a-fondo", "Extracción líquido-líquido a fondo"),
  ph: lec("acidos-bases-a-fondo", "Ácidos, bases y pH a fondo"),
  dest: lec("destilacion-a-fondo", "Destilación a fondo"),
  kf: lec("karl-fischer-a-fondo", "El agua en la muestra a fondo"),
  crist: lec("cristalizacion-a-fondo", "Cristalización a fondo"),
  calor: lec("calor-y-frio-a-fondo", "Intercambio de calor y frío a fondo"),
  reactor: lec("reactor-a-fondo", "El reactor a fondo"),
  centr: lec("centrifuga-a-fondo", "La centrífuga a fondo"),
  filtros: lec("filtros-a-fondo", "Filtros a fondo"),
  balance: lec("balance-a-fondo", "Rendimiento y balance de materia a fondo"),
  alarmas: lec("alarmas-y-seguridad-a-fondo", "Alarmas, enclavamientos y sistemas de seguridad a fondo"),
  turno: lec("turno-y-factor-humano-a-fondo", "El turno y el factor humano a fondo"),
  alcoa: lec("normas-integridad-a-fondo", "Integridad de datos a fondo"),
  desv: lec("desviaciones-y-capa-a-fondo", "Desviaciones y CAPA a fondo"),
  termo: lec("termoquimica-a-fondo", "Calor de reacción a fondo"),
  cinetica: lec("cinetica-a-fondo", "Velocidad de reacción a fondo"),
};

const CARGAS_HT = [
  { id: "WQ-211", ht: "HT-211", min: 2600, max: 2620 },
  { id: "WQ-213", ht: "HT-213", min: 795, max: 805 },
  { id: "WQ-212", ht: "HT-212", min: 595, max: 605 },
] as const;

/** Masa que ha entrado en el lote hasta ahora (para el balance, 1.3). */
function entradas(s: State) {
  const t = s.totales;
  const c = s.registros.cargas;
  return (c["WQ-211"]?.kg ?? 0) + s.bAlimentado + (c["WQ-213"]?.kg ?? 0) + (c["WQ-212"]?.kg ?? 0) + (s.registros.siembra?.kg ?? 0)
    + (s.registros.iniDescarga !== null ? t["WQ-214"] : 0) + (s.registros.finDescarga !== null && c["WQ-211"] && c["WQ-211"].kg !== t["WQ-211"] ? t["WQ-211"] : 0);
}

export function revisar(s: State, h: Hoja): { hallazgos: Hallazgo[]; veredicto: string; resumen: string[] } {
  const out: Hallazgo[] = [];
  const add = (grav: Gravedad, texto: string, porque?: string, leccion?: Leccion) => out.push({ grav, texto, porque, leccion });
  const r = s.registros;
  const incidencias = (h.entries.incidencias?.value ?? "").trim();
  const desvCarga = "Qué haría Calidad: abrir una desviación, evaluar el exceso o el defecto (estequiometría, nivel, lavado) y decidir si el lote sigue.";

  // Cargas desde los HT (decisión 12.3: las corta el operador)
  if (r.o2AlCargar !== null && r.o2AlCargar > 2) add("crítica", `Se cargó disolvente con un ${fmt(r.o2AlCargar)} % de oxígeno.`, "Vapor de tolueno con oxígeno por encima del límite: atmósfera inflamable dentro del reactor.", LEC.inert);
  const c211 = r.cargas["WQ-211"];
  if (c211 && c211.caudalMaxIni > 120) add("mayor", `Carga a ${fmt(c211.caudalMaxIni, 0)} L/min con el tubo buzo sin cubrir (máximo 120).`, "Un chorro de disolvente que cae sin cubrir el tubo genera electricidad estática y vapores: hay que ir despacio hasta sumergirlo.", LEC.fluidos);
  for (const x of CARGAS_HT) {
    const c = r.cargas[x.id];
    if (!c) continue;
    if (c.kg > x.max) add("mayor", `Carga desde ${x.ht} por encima de la hoja: ${x.id} = ${fmt(c.kg, 0)} kg (máximo ${x.max}). El operador no cortó a tiempo.`, desvCarga, LEC.hoja);
    else if (c.kg < x.min && c.fin !== null) add("mayor", `Carga desde ${x.ht} por debajo de la hoja: ${x.id} = ${fmt(c.kg, 0)} kg (mínimo ${x.min}).`, desvCarga, LEC.esteq);
  }
  if (!c211) add("crítica", "No se cargó la solución de AX-21.");
  // Reacción (como v1)
  if (r.inicioAdicion === null) add("crítica", "No se hizo la adición del reactivo B.");
  else {
    const dur = ((r.finAdicion ?? s.t) - r.inicioAdicion) / 60;
    if (r.finAdicion === null) add("crítica", `La adición no se completó: ${fmt(s.bAlimentado, 0)} kg de 600.`);
    else if (dur < 59.5) add("mayor", `Adición en ${fmt(dur, 0)} min, menos de los 60 que pide la hoja.`, "Adicionar deprisa libera el calor de reacción más rápido de lo que la camisa puede quitarlo.", LEC.termo);
    if (r.maxTmAdicion !== null && r.maxTmAdicion > 75) add("mayor", `La masa llegó a ${fmt(r.maxTmAdicion)} °C durante la adición (máximo 75).`, "Por encima de 75 °C se forma más impureza.", LEC.cinetica);
    if (r.minTmAdicion !== null && r.minTmAdicion < 68) add("mayor", `La masa bajó a ${fmt(r.minTmAdicion)} °C durante la adición: riesgo de acumulación.`, "En frío, B entra pero no reacciona: se acumula y luego reacciona de golpe.", LEC.termo);
  }
  if (s.bAlimentado > 603) add("mayor", `Entraron ${fmt(s.bAlimentado, 0)} kg de B, más de los 600 de la hoja.`);
  if (r.finAdicion !== null && r.tiempoReflujo < 119 * 60) add("mayor", `Reflujo de ${fmt(r.tiempoReflujo / 60, 0)} min, menos de las 2 h.`, "Con menos tiempo la reacción no termina.", LEC.reactor);
  const ipc = s.samples.find((x) => x.que === "ipc");
  if (r.finAdicion !== null && !ipc) add("mayor", "No se tomó la muestra de control en proceso.");
  else if (ipc && ipc.que === "ipc" && ipc.ready <= s.t) {
    if (ipc.bResidual > 0.5) add("crítica", `IPC fuera de especificación: B residual ${fmt(ipc.bResidual, 2)} %.`);
    if (ipc.impureza > 0.3) add("crítica", `IPC fuera de especificación: impureza ${fmt(ipc.impureza, 2)} %.`);
  }
  // Lavados y decantaciones
  const cb = r.cargas["WQ-213"];
  if (cb && cb.fin !== null && (cb.fin - cb.ini) / 60 < 20) add("mayor", `Bicarbonato cargado en ${fmt((cb.fin - cb.ini) / 60, 0)} min (mínimo 20).`, "El bicarbonato hace gas: echado deprisa, el CO₂ sale más rápido de lo que ventea el reactor.", LEC.extr);
  if (r.pmaxBic !== null && r.pmaxBic > 0.3) add(r.disparos.some((d) => d.id === "I-03") ? "crítica" : "mayor", `Presión de ${fmt(r.pmaxBic, 2)} bar g en el lavado con bicarbonato (máximo 0,30).`, "El CO₂ presuriza el reactor; agitando desde el principio y cargando despacio sale poco a poco.", LEC.extr);
  const ph = s.samples.find((x) => x.que === "ph");
  const d1 = r.decantaciones.find((d) => d.desde === "R-204");
  if (ph && ph.que === "ph" && ph.ph < 7.5 && d1) add("mayor", `pH de la acuosa ${fmt(ph.ph, 1)} (mínimo 7,5) y se siguió.`, "Con pH bajo queda ácido sin neutralizar en la orgánica.", LEC.ph);
  if (cb && !d1 && r.iniSecado !== null) add("mayor", "No consta la decantación del lavado 1.");
  if (d1 && d1.reposo < 30 * 60) add("mayor", `Reposo de ${fmt(d1.reposo / 60, 0)} min antes de decantar el lavado 1 (mínimo 30).`, "Sin reposo, la banda dispersa no ha decantado: se queda agua en el reactor o se va orgánica a T-207.", LEC.extr);
  for (const d of r.decantaciones) if (d.kgAx22 > 5) add("mayor", `Se enviaron ${fmt(d.kgAx22, 1)} kg de AX-22 a T-207 desde ${d.desde} (orgánica por el fondo).`, "Cerrar tarde manda producto a las aguas de lavado: es rendimiento perdido.", LEC.extr);
  const dB = r.decantaciones.find((d) => d.desde === "S-206");
  if (dB && dB.reposo < 20 * 60) add("mayor", `Reposo de ${fmt(dB.reposo / 60, 0)} min en la bola S-206 (mínimo 20).`, "Sin reposo en la bola, la banda pasa a T-207 o vuelve agua al reactor.", LEC.extr);
  if (s.interno.bolaUsada && volumen(s, "S-206") > 5 && (r.iniSecado !== null || h.firmas.decantacion2 !== undefined)) add("menor", `La bola S-206 quedó con ${fmt(volumen(s, "S-206"), 0)} L al terminar el paso.`, undefined, LEC.extr);
  // Destilación
  if (r.reboseS204) add("menor", "El agua de S-204 llegó al rebose y volvió al reactor.", "Si no se purga la bola, el agua vuelve y el secado no avanza.", LEC.dest);
  if (r.iniSecado !== null && r.horaTv109 === null && r.pminConc !== null) add("mayor", "Se pasó a concentrar sin que TI-204V llegara a 109 °C.", "Con agua en la masa, el KF sale alto y la cristalización cambia.", LEC.dest);
  if (r.arrastreEspuma > 0.01) add("mayor", `Espuma con arrastre de ${fmt(r.arrastreEspuma, 2)} kg de AX-22 a D-204.`, "Bajar el vacío de golpe hace hervir la masa de golpe: se baja a escalones.", LEC.dest);
  if (r.tmaxConc !== null && r.tmaxConc > 75) add("mayor", `La masa llegó a ${fmt(r.tmaxConc)} °C en la concentración (máximo 75).`, undefined, LEC.dest);
  const vf = h.entries.volFinal?.real;
  if (typeof vf === "number" && (vf < 2150 || vf > 2250)) add("mayor", `Volumen final de ${fmt(vf, 0)} L (2150–2250).`, "El volumen fija la concentración de la que se cristaliza.", LEC.dest);
  if (r.cristalizoEnConc) add("mayor", "El producto cristalizó durante la concentración (sobre la pared).", "Si te pasas concentrando, el producto cristaliza antes de tiempo y se pega a la pared.", LEC.crist);
  const kf = s.samples.find((x) => x.que === "kf");
  if (kf && kf.que === "kf" && kf.agua > 0.05 && r.siembra !== null) add("crítica", `KF de ${fmt(kf.agua, 3)} % (máximo 0,05) y se siguió.`, undefined, LEC.kf);
  if (r.aireConMasaCaliente) add("crítica", "Entró aire con la masa caliente (vacío roto con aire).", "El vacío se rompe con nitrógeno, nunca con aire: con vapor de tolueno caliente, la mezcla puede arder.", LEC.inert);
  // Cristalización y descarga
  if (r.siembra && (r.siembra.tm < 51 || r.siembra.tm > 53)) add("mayor", `Siembra a ${fmt(r.siembra.tm)} °C (51–53).`, undefined, LEC.crist);
  if (r.semillaDisuelta) add("mayor", "La semilla se disolvió: se sembró por encima de la saturación.", "Por encima de la saturación la semilla se disuelve y no controla la cristalización.", LEC.crist);
  if (s.r.cristal.nucleacion === "espontanea") add("mayor", "Nucleación espontánea: cristalizó de golpe, con finos.", "Sin semilla, la masa cristaliza sola muy sobresaturada: cristales finos que filtran mal.", LEC.crist);
  if (r.iniRampa !== null && r.finRampa !== null && (r.finRampa - r.iniRampa) / 60 < 179) add("mayor", `Rampa de ${fmt((r.finRampa - r.iniRampa) / 60, 0)} min (mínimo 180).`, "Enfriar deprisa da finos.", LEC.crist);
  if (r.maxRampa > 30) add("mayor", `Tramos de enfriamiento a ${fmt(r.maxRampa, 0)} °C/h (máximo 30).`, "Enfriar deprisa da finos.", LEC.crist);
  if (s.r.cristal.costra > 0) add("mayor", "Costra de producto en la pared: la camisa fue más de 15 °C por debajo de la masa más de 10 min.", undefined, LEC.calor);
  if (r.iniDescarga !== null) {
    const mant = s.cronometros.find((c) => c.id === "mantenimiento");
    if (r.siembra !== null && (!mant || mant.cumplido === null || mant.cumplido > r.iniDescarga)) add("mayor", "Se descargó sin los 60 min de mantenimiento a 0–5 °C.", undefined, LEC.crist);
    if (r.productoEnFondo > 5) add("mayor", `Quedaron ${fmt(r.productoEnFondo, 0)} kg de producto en el fondo del reactor.`, "Sin agitación al principio de la descarga, los cristales se van al fondo y se compactan.", LEC.reactor);
    if (r.destinoUsado && r.destinoUsado !== s.destinoHoja) add("mayor", `La suspensión fue a ${DESTINO_TEXTO[r.destinoUsado]} y la hoja del lote dice ${DESTINO_TEXTO[s.destinoHoja]}.`, "El producto acaba en un equipo que no estaba previsto para este lote.", r.destinoUsado === "C-215" ? LEC.centr : LEC.filtros);
    if (r.maxLiquidoCesta > 300) add("menor", `La cesta de C-215 llegó a ${fmt(r.maxLiquidoCesta, 0)} L de líquido (máximo 300).`, "Con mucho líquido la cesta se desequilibra y vibra.", LEC.centr);
    if (r.tAclarado !== null && r.tAclarado > 10) add("menor", `Aclarado con tolueno a ${fmt(r.tAclarado)} °C (máximo 10).`, undefined, LEC.crist);
    const torta = productoAislado(s);
    if (r.finDescarga !== null && s.t - r.finDescarga > 600 && torta < 540) add("mayor", `Rendimiento estimado del ${fmt((torta / 600) * 100, 0)} % (mínimo 90).`, undefined, LEC.balance);
  }
  // Balance de materia (1.3): lo que entra frente a lo que hay más lo que salió como gas
  if (r.finDescarga !== null) {
    const hay = (["R-204", "S-204", "S-206", "D-204", "T-207", "T-208", "T-209", "C-215", "FN-210", "D-210"] as const).reduce((a, id) => a + kgTotal(s.recipientes[id].m), 0)
      + kgTotal(s.envasado.m);
    const ent = entradas(s);
    const fuera = r.emisionVapor + r.co2Total * 0.044;
    if (ent > 0 && Math.abs(hay + fuera - ent) / ent > 0.02) add("mayor", `El balance de materia no cuadra: entran ${fmt(ent, 0)} kg y se encuentran ${fmt(hay + fuera, 0)} kg.`, undefined, LEC.balance);
  }
  // Aislamiento, secado y envasado (apartado 14.5)
  revisarAislamiento(s, h, add);
  // Seguridad y camisa
  if (r.tiempoDTexcedido > 0) add("mayor", `La diferencia camisa-masa superó los 50 °C durante ${fmt(r.tiempoDTexcedido / 60, 0)} min.`, "El vitrificado tiene un límite de diferencia de temperatura.", LEC.calor);
  if (r.maxP >= 1.5) add("crítica", `La presión llegó a ${fmt(r.maxP, 2)} bar g y disparó I-03.`, undefined, LEC.alarmas);
  if (s.r.discoRoto) add("crítica", "Se rompió el disco de ruptura.", undefined, LEC.alarmas);
  if (r.disparos.some((d) => d.id === "I-02")) add("crítica", "Disparó el interlock de temperatura muy alta (80 °C) en la adición.", undefined, LEC.termo);
  for (const id of ["I-04", "I-10"] as const) if (r.disparos.some((d) => d.id === id)) add("mayor", `Disparó el interlock ${id}.`, undefined, LEC.alarmas);
  for (const id of ["I-07", "I-08"] as const) if (r.disparos.some((d) => d.id === id)) add("menor", `Disparó el interlock ${id} (nivel muy alto en un tanque).`, undefined, LEC.alarmas);
  if (r.emisionVapor > 20) add("mayor", `Salieron ${fmt(r.emisionVapor, 0)} kg de tolueno por el venteo o la bomba de vacío.`);
  if (s.alarms.some((a) => !a.acked)) add("menor", "Quedaron alarmas sin reconocer al terminar.");
  if (s.t > 8 * 3600 && (h.entries.relevo?.value ?? "").trim() === "") add("menor", "No hay parte de relevo en el cambio de turno.", "El relevo es el momento en que más se pierde información.", LEC.turno);

  // Averías: aviso, respuesta e incidencias
  const ocurridas = s.faults.filter((f) => f.desde !== null);
  for (const f of ocurridas) {
    const g = GUIA_V2[f.id];
    if (f.aviso === null) add("mayor", `${g.titulo}: no consta ningún aviso al jefe de turno ni a mantenimiento.`);
    else if (f.aviso - (f.desde as number) > 30 * 60) add("menor", `${g.titulo}: el aviso llegó ${fmt((f.aviso - (f.desde as number)) / 60, 0)} min después de empezar.`);
    if (f.respuesta === null) add("mayor", `${g.titulo}: no se hizo lo que pedía la situación (${g.clave}).`);
  }
  if (ocurridas.length > 0 && incidencias === "") add("mayor", "Las averías del turno no aparecen en las incidencias de la hoja.", "Lo que no está escrito no ha pasado.", LEC.desv);

  // Hoja: datos sin anotar, inexactos, fuera de especificación sin explicar, no contemporáneos; firmas
  for (const c of CAMPOS) {
    if (h.firmas[c.paso] === undefined && !h.entries[c.id]) continue; // pasos aún sin hacer: se ven en las firmas
    if (c.aplica && !c.aplica(s) && !h.entries[c.id]) continue; // dato del otro camino (FN-210 o C-215)
    const e = h.entries[c.id];
    if (!e || e.value.trim() === "") {
      if (c.id !== "incidencias" && c.id !== "relevo") add("menor", `Dato sin anotar: «${c.label}».`);
      continue;
    }
    if (c.kind === "number" && typeof e.real === "number" && c.tol !== undefined) {
      const n = parseNum(e.value);
      if (n === null) add("menor", `«${c.label}»: «${e.value}» no es un número.`);
      else if (Math.abs(n - e.real) > c.tol) add("mayor", `«${c.label}»: anotado ${e.value}, pero el sistema marcaba ${fmt(e.real, 1)}${c.unit ? " " + c.unit : ""}.`, "ALCOA+: lo anotado tiene que ser exacto.", LEC.alcoa);
    }
    if (c.kind === "select" && typeof e.real === "string" && e.value !== e.real) add("mayor", `«${c.label}»: anotado «${e.value}», pero lo real era «${e.real}».`, undefined, LEC.alcoa);
    if (c.kind === "time" && typeof e.real === "number") {
      const t = parseHora(e.value, e.real);
      if (t === null) add("menor", `«${c.label}»: «${e.value}» no es una hora hh:mm.`);
      else if (Math.abs(t - e.real) > 5 * 60) add("mayor", `«${c.label}»: anotado ${e.value}, pero el sistema registró ${fmtHora(e.real)}.`, undefined, LEC.alcoa);
    }
    if (fueraDeSpec(c, e.value) && incidencias === "") add("mayor", `«${c.label}» fuera de especificación (${c.spec}) sin explicación en incidencias.`, "Un dato fuera de hoja puede ser aceptable si se explica y lo evalúa Calidad; callado, no.", LEC.desv);
    if (e.when !== null && e.t - e.when > 30 * 60) add("menor", `«${c.label}» se anotó ${fmt((e.t - e.when) / 60, 0)} min después de ocurrir: no es contemporáneo.`, undefined, LEC.alcoa);
  }
  for (const p of PASOS) if (h.firmas[p.id] === undefined) add("menor", `Falta la firma del paso «${p.title}».`);

  const crit = out.filter((x) => x.grav === "crítica").length;
  const may = out.filter((x) => x.grav === "mayor").length;
  const veredicto = crit > 0
    ? "Lote retenido: hay hallazgos críticos. Calidad abre una investigación antes de decidir."
    : may > 0
      ? "Lote con desviaciones: Calidad debe evaluarlas antes de liberar."
      : out.length > 0 ? "Lote conforme con observaciones menores de documentación." : "Lote conforme: hoja completa y proceso dentro de lo que pide la hoja.";
  const torta = productoAislado(s);
  const lodFinal = ultimaLod(s);
  const resumen = [
    `Carga: ${fmt(c211?.kg ?? 0, 0)} kg · B: ${fmt(s.bAlimentado, 0)} kg · adición ${r.inicioAdicion !== null ? fmt(((r.finAdicion ?? s.t) - r.inicioAdicion) / 60, 0) : "–"} min · reflujo ${fmt(r.tiempoReflujo / 60, 0)} min`,
    `A T-207: ${fmt(kgTotal(s.recipientes["T-207"].m), 0)} kg · agua purgada de S-204: ${fmt(r.kgAguaPurgada, 1)} kg · destilado: ${fmt(r.volDestilado, 0)} L`,
    `KF: ${kf && kf.que === "kf" ? fmt(kf.agua, 3) + " %" : "sin muestra"} · torta: ${fmt(torta, 0)} kg (rendimiento ${fmt((torta / 600) * 100, 0)} %) · AX-22 en aguas madres: ${fmt(s.recipientes["T-208"].m.ax22, 1)} kg`,
    `Envasado: ${s.envasado.cerrados.length} envases, ${fmt(s.envasado.cerrados.reduce((a, e) => a + e.indicado, 0), 1)} kg · LOD ${lodFinal ? fmt(lodFinal.lod, 2) + " %" : "sin muestra"} · condensado del secado: ${fmt(volumen(s, "D-210"), 0)} L`,
    `Temperatura máxima ${fmt(r.maxTm)} °C · presión máxima ${fmt(r.maxP, 2)} bar g · emisiones ${fmt(r.emisionVapor, 1)} kg · masa ahora ${fmt(tmReal(s))} °C`,
  ];
  return { hallazgos: out, veredicto, resumen };
}

/** Hallazgos del aislamiento, el secado y el envasado (apartado 14.5). */
function revisarAislamiento(s: State, h: Hoja, add: (g: Gravedad, texto: string, porque?: string, leccion?: Leccion) => void) {
  const r = s.registros;
  if (r.finDescarga === null) return;
  const fn = viaFN(s);
  const lavFN = r.lavadosTorta.filter((l) => l.equipo === "FN-210");
  const lavC = r.lavadosTorta.filter((l) => l.equipo === "C-215");
  // Recepción y filtración
  if (r.o2FN !== null && r.o2FN > 2) add("crítica", `Entró la suspensión con tolueno en el FN-210 con un ${fmt(r.o2FN, 1)} % de oxígeno.`, "Sin inertizar, el vapor de tolueno y el aire forman una atmósfera inflamable dentro del filtro.", LEC.inert);
  if (r.aireEnFN) add("crítica", "Entró aire en el FN-210 con disolvente dentro (oxígeno por encima del 2 %).", "El vacío se rompe con nitrógeno, nunca con aire; con vapor de tolueno la mezcla puede arder.", LEC.inert);
  if (r.pmaxFN > 1.3) add("mayor", `El FN-210 llegó a ${fmt(r.pmaxFN, 2)} bar g (máximo 1,3).`, undefined, LEC.filtros);
  if (r.finosT208 > 1) add("mayor", `Pasaron ${fmt(r.finosT208, 1)} kg de producto a las aguas madres (T-208) con el filtrado turbio.`, "Si el filtrado sale turbio hay que parar la alimentación: la tela está rota o mal puesta.", LEC.centr);
  for (const [i, c] of r.cargasC215.entries()) {
    if (c.maxLiquido > 300) add("menor", `Carga ${i + 1} de C-215 con ${fmt(c.maxLiquido, 0)} L en la cesta (máximo 300).`, "Con mucho líquido la cesta se desequilibra y vibra.", LEC.centr);
  }
  // Lavados de la torta
  if (s.registros.iniSecadoFN !== null || r.finEnvasado !== null) {
    if (fn && lavFN.length === 0) add("mayor", "No se lavó la torta en el FN-210.", "Sin lavado, las aguas madres que empapan la torta (con impurezas) se quedan en el producto al secarlo.", LEC.filtros);
    else if (fn && lavFN.length < 2) add("mayor", `Un solo lavado de la torta (la hoja pide dos de 150 kg).`, undefined, LEC.filtros);
    if (!fn && lavC.length < r.cargasC215.length) add("mayor", `Se lavaron ${lavC.length} de las ${r.cargasC215.length} cargas de la centrífuga.`, "Cada carga lleva sus aguas madres: sin su lavado quedan en el producto.", LEC.centr);
  }
  if (s.fn.grietas || r.lavadosTorta.some((l) => l.grietas)) add("mayor", "La torta del FN-210 se agrietó antes de terminar los lavados: el lavado se fue por las grietas.", "Si la torta se queda sin líquido encima entre lavados, se seca, encoge y se raja.", LEC.filtros);
  if (r.lavadosTorta.some((l) => l.T > 10)) add("menor", "Se lavó la torta con tolueno a más de 10 °C: se redisuelve producto.", undefined, LEC.crist);
  if (fn && r.lavadosTorta.length > 0 && r.iniSecadoFN !== null && (r.iniSoplado === null || (cron(s, "soplado")?.cumplido ?? null) === null)) add("menor", "No se sopló la torta los 30 min antes de secar.", "Soplar con nitrógeno quita líquido a coste casi cero: lo que no se sopla hay que evaporarlo.", LEC.filtros);
  // Secado
  const lod = ultimaLod(s);
  if (r.iniEnvasado !== null) {
    if (r.iniSecadoFN === null) add("crítica", "El producto se descargó sin secar a vacío.", "Sin vacío, a 50 °C el tolueno no hierve: el producto sale húmedo.", LEC.filtros);
    if (!lod) add("crítica", "Se descargó sin el resultado de la pérdida por secado (LOD).", "La LOD dice si el producto está seco: sin ella no se puede envasar.", LEC.hoja);
    else if (lod.lod > 0.5) add("crítica", `Se descargó con una LOD del ${fmt(lod.lod, 2)} % (máximo 0,5).`, undefined, LEC.hoja);
    if (r.tDescargaFN !== null && r.tDescargaFN > 30) add("mayor", `Se abrió la descarga con el producto a ${fmt(r.tDescargaFN, 1)} °C (máximo 30).`, "El producto caliente absorbe humedad del aire al enfriarse en el envase, apelmaza y quema al tocarlo.", LEC.filtros);
  }
  if (r.pminSecado !== null && r.iniSecadoFN !== null && r.pminSecado > 100) add("mayor", `El vacío del secado no bajó de ${fmt(r.pminSecado, 0)} mbar abs (máximo 100).`, undefined, LEC.filtros);
  if (r.tmaxProducto > 55) add("crítica", `El producto llegó a ${fmt(r.tmaxProducto, 1)} °C en el FN-210 (máximo 55).`, "Por encima del límite de la hoja el producto puede degradarse o cambiar de forma cristalina.", LEC.filtros);
  if (r.agitoPastosa) add("menor", "Se agitó la torta cuando aún estaba pastosa: se formaron bolas que secan mal por dentro.", "Con la torta muy húmeda se seca primero sin agitar o con agitación muy lenta.", LEC.filtros);
  // Envasado
  if (r.iniEnvasado !== null) {
    if (r.verificacionBascula === null || r.verificacionBascula.t > r.iniEnvasado) add("mayor", "No se verificó la báscula de envasado antes de empezar.", "Una báscula sin verificar puede dar pesos falsos en todas las etiquetas.", LEC.hoja);
    else if (Math.abs(r.verificacionBascula.leido - 20) > 0.1 && s.envasado.cerrados.some((e) => e.t > (r.verificacionBascula?.t ?? 0))) add("mayor", `La báscula marcó ${fmt(r.verificacionBascula.leido, 1)} kg con la pesa de 20 kg y se envasó igual.`, "Con la verificación fuera de tolerancia se avisa y se cambia de báscula; las etiquetas saldrían mal.", LEC.hoja);
    const mal = s.envasado.cerrados.filter((e, i, a) => i < a.length - 1 && Math.abs(e.neto - P2.bidonKg) > 0.5 && e.envase === "bidon");
    if (mal.length > 0) add("mayor", `${mal.length} envase(s) fuera de 50,0 ± 0,5 kg netos reales (${mal.map((e) => fmt(e.neto, 1)).join(", ")} kg).`, undefined, LEC.hoja);
    if (!s.muestrasSecado.some((x) => x.que === "qc")) add("mayor", "No se tomó la muestra del producto para Calidad.", "Sin muestra, Calidad no puede analizar el lote para liberarlo.", LEC.hoja);
    if (r.derramado > 0.5) add("mayor", `Cayeron ${fmt(r.derramado, 1)} kg de producto fuera del envase.`, "Producto en el suelo: pérdida, contaminación y exposición del operador.", LEC.balance);
  }
  void h;
}
