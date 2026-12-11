// Reactor R-204 v2: catálogo de la planta (docs/plan/reactor-v2.md, apartados 2, 3.12 y 3.13).
// Equipos, recipientes, instrumentos, válvulas, motores, lazos, totalizadores, líneas, alarmas, interlocks y
// permisivos, con todas las etiquetas. Lo usan el motor y la pantalla. Todo es ficticio; las cifras marcadas «VE» son
// valores de ejemplo coherentes entre sí (el origen de cada una está en el documento).
//
// Historial de cambios: n.º 1 (5/12/2026), versión inicial de la fase 0. n.º 5 (5/12/2026, decisión 13): filtro-secador
// FN-210, centrífuga C-215 por cargas, receptor D-210, envasado y su hoja (apartado 14 del documento).

import type {
  AlarmDef, AreaId, DestinoDescarga, Fluido, HtId, InterlockId, LazoId, LineaId, LoopMode, MotorId, PasoId,
  PermisivoId, RecipienteId, TotalizadorId, ValvulaId, ValvulaLazoId, XvId,
} from "./tipos";

/* ───────────────────────────── Áreas del sinóptico (8.1) ───────────────────────────── */

export const AREAS: { id: AreaId; titulo: string }[] = [
  { id: "general", titulo: "General" },
  { id: "ht", titulo: "Tanques de cabeza" },
  { id: "reactor", titulo: "Reactor y camisa" },
  { id: "cabeza", titulo: "Cabeza (condensador, S-204, D-204)" },
  { id: "fondo", titulo: "Fondo (decantación, S-206 y descarga)" },
  { id: "servicios", titulo: "Servicios" },
];

/* ───────────────────────────── Recipientes (2.1) ───────────────────────────── */

export type RecipienteDef = {
  id: RecipienteId;
  nombre: string;
  descripcion: string;
  area: AreaId;
  capacidadL: number;
  /** Diámetro (m) para pasar de volumen a altura de líquido (cilindro equivalente salvo el R-204). */
  diametro: number;
  material: string;
  /** Altura (m) de su salida sobre la entrada del destino de la carga por gravedad (HT y S-206). */
  alturaSalida?: number;
  /** Coeficiente de la carga por gravedad, L/(s·m^½) con las válvulas abiertas del todo (3.2). */
  cv?: number;
  /** Manta de nitrógeno (bar g) que mantiene su regulador PCV, si tiene. */
  mantaN2?: number;
  /** Contenido previsto y estado de la etiqueta (para el faceplate). */
  contenido?: string;
  /** Almacén sin límite práctico (T-210). C-215 y FN-210 ya no lo son: tienen su modelo (apartado 14). */
  sumidero?: boolean;
};

export const RECIPIENTES: Record<RecipienteId, RecipienteDef> = {
  "HT-211": {
    id: "HT-211", nombre: "HT-211", descripcion: "Tanque de cabeza de la solución de AX-21 en tolueno", area: "ht",
    capacidadL: 4000, diametro: 1.6, material: "Acero inoxidable", alturaSalida: 4.0, cv: 1.45, mantaN2: 0.03,
    contenido: "Solución de AX-21 en tolueno, lote AX21-S-0412 (ficticio), Aprobado",
  },
  "HT-212": {
    id: "HT-212", nombre: "HT-212", descripcion: "Tanque de cabeza de agua purificada", area: "ht",
    capacidadL: 1000, diametro: 1.1, material: "Acero inoxidable", alturaSalida: 4.0, cv: 1.2, mantaN2: 0.03,
    contenido: "Agua purificada de la red (llega vacío)",
  },
  "HT-213": {
    id: "HT-213", nombre: "HT-213", descripcion: "Tanque de cabeza de solución de bicarbonato sódico al 5 %", area: "ht",
    capacidadL: 1000, diametro: 1.1, material: "Acero inoxidable", alturaSalida: 4.0, cv: 1.2, mantaN2: 0.03,
    contenido: "Bicarbonato sódico al 5 %, preparación BIC-0907 (ficticia), Aprobado",
  },
  "HT-214": {
    id: "HT-214", nombre: "HT-214", descripcion: "Tanque de cabeza de tolueno de aclarado, con camisa de glicol", area: "ht",
    capacidadL: 500, diametro: 0.8, material: "Acero inoxidable", alturaSalida: 4.0, cv: 0.8, mantaN2: 0.03,
    contenido: "Tolueno frío para el aclarado, lote TOL-2231 (ficticio), Aprobado",
  },
  "HT-205": {
    id: "HT-205", nombre: "HT-205", descripcion: "Tanque de cabeza del reactivo B (dosificación con P-205)", area: "ht",
    capacidadL: 800, diametro: 0.9, material: "Acero inoxidable", mantaN2: 0.03,
    contenido: "Reactivo B, lote B-0388 (ficticio), Aprobado",
  },
  "R-204": {
    id: "R-204", nombre: "R-204", descripcion: "Reactor vitrificado con camisa", area: "reactor",
    capacidadL: 6000, diametro: 1.8, material: "Acero vitrificado",
  },
  "S-204": {
    id: "S-204", nombre: "S-204", descripcion: "Bola de decantación de cabeza, bajo el condensador E-204", area: "cabeza",
    capacidadL: 200, diametro: 0.6, material: "Vidrio borosilicato",
  },
  "S-206": {
    id: "S-206", nombre: "S-206", descripcion: "Bola de decantación de fondo, bajo la válvula de fondo del R-204", area: "fondo",
    capacidadL: 1000, diametro: 1.1, material: "Vidrio borosilicato", alturaSalida: 1.5,
  },
  "D-204": {
    id: "D-204", nombre: "D-204", descripcion: "Receptor de destilado", area: "cabeza",
    capacidadL: 2500, diametro: 1.3, material: "Acero inoxidable",
  },
  "T-207": {
    id: "T-207", nombre: "T-207", descripcion: "Tanque de aguas de lavado (fase acuosa)", area: "fondo",
    capacidadL: 4000, diametro: 1.6, material: "Acero inoxidable",
  },
  "T-208": {
    id: "T-208", nombre: "T-208", descripcion: "Tanque de aguas madres", area: "fondo",
    capacidadL: 4000, diametro: 1.6, material: "Acero inoxidable",
  },
  "T-209": {
    id: "T-209", nombre: "T-209", descripcion: "Tanque de disolventes de limpieza y destilado para recuperar", area: "fondo",
    capacidadL: 4000, diametro: 1.6, material: "Acero inoxidable",
  },
  "T-210": {
    id: "T-210", nombre: "T-210", descripcion: "Almacén de tolueno (relleno de HT-211 para la limpieza)", area: "servicios",
    capacidadL: 20000, diametro: 2.8, material: "Acero inoxidable", sumidero: true,
  },
  "C-215": {
    id: "C-215", nombre: "C-215", descripcion: "Centrífuga de cesta vertical con rasqueta, inertizada (alternativa si lo dice la hoja)",
    area: "aislamiento", capacidadL: 1000, diametro: 1.25, material: "Acero inoxidable",
  },
  "FN-210": {
    id: "FN-210", nombre: "FN-210", descripcion: "Filtro-secador agitado (tipo Nutsche) con camisa, palas que suben y bajan, vacío y N₂", area: "aislamiento",
    capacidadL: 4000, diametro: 2.0, material: "Acero inoxidable",
  },
  "D-210": {
    id: "D-210", nombre: "D-210", descripcion: "Receptor del condensado del secado del FN-210", area: "aislamiento",
    capacidadL: 500, diametro: 0.8, material: "Acero inoxidable",
  },
};

export const HTS: HtId[] = ["HT-211", "HT-212", "HT-213", "HT-214"];

/** Otros equipos sin inventario propio (para faceplates y textos de ayuda). */
export const EQUIPOS: { id: string; descripcion: string; area: AreaId; datos: string }[] = [
  { id: "M-204", descripcion: "Agitador de retroceso con variador", area: "reactor", datos: "0–120 rpm; 2,4 kW a 90 rpm con tolueno" },
  { id: "SG-204", descripcion: "Mirilla del reactor con lámpara", area: "reactor", datos: "Se ve la superficie, la espuma y las fases en reposo" },
  { id: "SH-204", descripcion: "Tolva de siembra con doble válvula (esclusa) y barrido de N₂", area: "reactor", datos: "5 kg" },
  { id: "Cierre doble", descripcion: "Cierre mecánico doble del agitador con líquido de barrera", area: "reactor", datos: "LI-204S 40–80 %" },
  { id: "TCU", descripcion: "Unidad de termorregulación monofluido de la camisa", area: "reactor", datos: "8 kg/s; calor máx. 60 kW; UA agua 700 W/K; UA glicol 2000 W/K" },
  { id: "TK-204J", descripcion: "Tanque de expansión del fluido térmico", area: "reactor", datos: "LI-204J" },
  { id: "E-204H", descripcion: "Intercambiador de vapor de la TCU", area: "reactor", datos: "Vapor de 6 bar g; TV-204H" },
  { id: "E-204W", descripcion: "Intercambiador de agua de torre de la TCU", area: "reactor", datos: "Agua a 15 °C; TV-204W" },
  { id: "E-204G", descripcion: "Intercambiador de glicol de la TCU", area: "reactor", datos: "Glicol a −10 °C; TV-204G" },
  { id: "E-204", descripcion: "Condensador principal (agua de torre)", area: "cabeza", datos: "UA 1670 W/K (unos 150 kW con 90 K)" },
  { id: "E-204V", descripcion: "Condensador de venteo con glicol, antes de la bomba de vacío", area: "cabeza", datos: "Trampa fría" },
  { id: "SC-201", descripcion: "Lavador de gases (destino del venteo)", area: "servicios", datos: "Solo cuenta emisiones" },
  { id: "PSV-204", descripcion: "Disco de ruptura y válvula de seguridad del R-204", area: "reactor", datos: "Tarados a 3,0 bar g; PI-204D entre los dos" },
  // Cambio n.º 5 (apartado 14.1)
  { id: "M-210", descripcion: "Agitador de palas del FN-210 con elevación hidráulica (sube y baja)", area: "aislamiento", datos: "8 rpm; elevación 1 %/s (100 s de arriba abajo); II-210 en % de la nominal" },
  { id: "TCU-210", descripcion: "Unidad de la camisa del FN-210 (agua templada o caliente)", area: "aislamiento", datos: "TIC-210 de 5 a 90 °C; la camisa sigue la consigna con una constante de 10 min" },
  { id: "PCV-210", descripcion: "Regulador de N₂ del FN-210", area: "aislamiento", datos: "1,0 bar g para filtrar y soplar" },
  { id: "PSV-210", descripcion: "Válvula de seguridad del FN-210", area: "aislamiento", datos: "Tarada a 2,0 bar g; I-13 corta el N₂ a 1,5 bar g" },
  { id: "E-210", descripcion: "Condensador del secado del FN-210, con glicol", area: "aislamiento", datos: "Glicol a −10 °C; el condensado va a D-210" },
  { id: "P-211", descripcion: "Bomba de vacío seca del secado del FN-210", area: "aislamiento", datos: "Hasta 30 mbar abs con el equipo estanco" },
  { id: "WI-210E", descripcion: "Báscula de envasado bajo la descarga lateral XV-210D", area: "aislamiento", datos: "0–600 kg, división 0,1 kg; se verifica con la pesa patrón de 20 kg" },
  { id: "M-215", descripcion: "Motor de la cesta de C-215 con variador", area: "aislamiento", datos: "0–1200 rpm; carga a 800, escurre a 1000, rasquetea a 60 rpm" },
  { id: "Rasqueta C-215", descripcion: "Cuchilla que corta la torta de la cesta y la deja caer por la tolva a XV-215D", area: "aislamiento", datos: "Ciclo de 2 min a ≤ 100 rpm; deja un talón de 3 kg" },
];

/* ───────────────────────────── Instrumentos (2.2) ───────────────────────────── */

export type InstrumentoDef = {
  tag: string;
  descripcion: string;
  /** Unidad completa («mbar abs», «bar g»); "" para lecturas de texto (mirillas, estados). */
  unidad: string;
  decimales: number;
  area: AreaId;
  equipo: string;
  /** Rango del transmisor. Fuera de él la lectura sale «fallo». */
  rango?: [number, number];
  /** Límites de operación: fuera de ellos la lectura sale «fuera» (además de las alarmas). */
  limites?: { bajo?: number; alto?: number };
  /** Lectura de texto (mirilla, estado de un interruptor o de un equipo). */
  texto?: boolean;
};

const ins = (
  tag: string, descripcion: string, unidad: string, decimales: number, area: AreaId, equipo: string,
  extra: Partial<InstrumentoDef> = {},
): InstrumentoDef => ({ tag, descripcion, unidad, decimales, area, equipo, ...extra });

const txt = (tag: string, descripcion: string, area: AreaId, equipo: string): InstrumentoDef =>
  ({ tag, descripcion, unidad: "", decimales: 0, area, equipo, texto: true });

/**
 * Las variantes de una misma medida en otra unidad llevan un sufijo con punto: «PI-204.abs» (mbar abs), «LI-204.pct»
 * (%), «LI-207.kg». En pantalla se rotulan con la etiqueta sin el sufijo.
 */
export const INSTRUMENTOS_LISTA: InstrumentoDef[] = [
  // Reactor
  ins("TI-204A", "Temperatura de masa, sonda A", "°C", 1, "reactor", "R-204", { rango: [-20, 200] }),
  ins("TI-204B", "Temperatura de masa, sonda B (redundante)", "°C", 1, "reactor", "R-204", { rango: [-20, 200] }),
  ins("TI-204", "Temperatura de masa que usa el control (sonda elegida en TIC-204)", "°C", 1, "reactor", "R-204", { rango: [-20, 200] }),
  ins("TDI-204", "Diferencia camisa-masa", "°C", 1, "reactor", "R-204", { limites: { alto: 50 } }),
  ins("PI-204", "Presión del reactor", "bar g", 2, "reactor", "R-204", { rango: [-1, 6], limites: { alto: 0.5 } }),
  ins("PI-204.abs", "Presión del reactor en absoluta", "mbar abs", 0, "reactor", "R-204", { rango: [0, 7000] }),
  ins("PI-204D", "Presión entre disco de ruptura y válvula de seguridad", "bar g", 2, "reactor", "PSV-204", { limites: { alto: 0.02 } }),
  ins("LI-204", "Nivel del reactor (radar)", "L", 0, "reactor", "R-204", { rango: [0, 6500], limites: { alto: 5100 } }),
  ins("LI-204.pct", "Nivel del reactor", "%", 1, "reactor", "R-204", { rango: [0, 108], limites: { alto: 85 } }),
  ins("SI-204", "Velocidad del agitador", "rpm", 0, "reactor", "M-204", { rango: [0, 120] }),
  ins("JI-204", "Potencia del agitador", "kW", 2, "reactor", "M-204", { rango: [0, 5] }),
  ins("AI-204", "Oxígeno en la cabeza del reactor", "%", 2, "reactor", "R-204", { rango: [0, 21], limites: { alto: 2 } }),
  ins("LI-204S", "Nivel del líquido de barrera del cierre", "%", 0, "reactor", "Cierre doble", { rango: [0, 100], limites: { bajo: 40, alto: 80 } }),
  txt("SG-204", "Mirilla del reactor: superficie, espuma, fases", "reactor", "R-204"),
  // Camisa y TCU
  ins("TI-204J", "Temperatura media de la camisa", "°C", 1, "reactor", "TCU", { rango: [-20, 160] }),
  ins("TI-204JE", "Fluido de camisa a la entrada", "°C", 1, "reactor", "TCU", { rango: [-20, 160] }),
  ins("TI-204JS", "Fluido de camisa a la salida", "°C", 1, "reactor", "TCU", { rango: [-20, 160] }),
  ins("FI-204J", "Circulación del fluido de camisa", "kg/s", 1, "reactor", "TCU", { rango: [0, 12], limites: { bajo: 6 } }),
  ins("LI-204J", "Nivel del tanque de expansión de la camisa", "%", 0, "reactor", "TK-204J", { rango: [0, 100], limites: { bajo: 20 } }),
  ins("QI-204", "Calor que pasa de la camisa a la masa (negativo si enfría)", "kW", 1, "reactor", "TCU"),
  ins("TV-204H", "Apertura de la válvula de vapor de la TCU", "%", 0, "reactor", "E-204H", { rango: [0, 100] }),
  ins("TV-204W", "Apertura de la válvula de agua de torre de la TCU", "%", 0, "reactor", "E-204W", { rango: [0, 100] }),
  ins("TV-204G", "Apertura de la válvula de glicol de la TCU", "%", 0, "reactor", "E-204G", { rango: [0, 100] }),
  // Cabeza
  ins("TI-204V", "Temperatura del vapor en el cuello", "°C", 1, "cabeza", "R-204", { rango: [-20, 200] }),
  ins("TI-CC", "Temperatura del agua a la salida del condensador", "°C", 1, "cabeza", "E-204", { rango: [0, 100] }),
  ins("FI-CC", "Caudal de agua al condensador", "m³/h", 1, "cabeza", "E-204", { rango: [0, 30], limites: { bajo: 5 } }),
  ins("FI-V", "Vapor de tolueno que sale por el venteo", "kg/h", 1, "cabeza", "SC-201", { limites: { alto: 1 } }),
  ins("LI-204I", "Agua acumulada en la bola de cabeza S-204", "L", 1, "cabeza", "S-204", { rango: [0, 200], limites: { alto: 40 } }),
  txt("SG-204S", "La bola de cabeza S-204 (vidrio): agua abajo, tolueno arriba", "cabeza", "S-204"),
  ins("LI-204R", "Nivel del receptor de destilado D-204", "L", 0, "cabeza", "D-204", { rango: [0, 2500] }),
  ins("LI-204R.pct", "Nivel del receptor de destilado D-204", "%", 1, "cabeza", "D-204", { rango: [0, 100], limites: { alto: 85 } }),
  // Tanques de cabeza
  ins("WI-211", "Peso de HT-211", "kg", 0, "ht", "HT-211", { rango: [0, 3500] }),
  ins("WI-212", "Peso de HT-212", "kg", 0, "ht", "HT-212", { rango: [0, 1100] }),
  ins("WI-213", "Peso de HT-213", "kg", 0, "ht", "HT-213", { rango: [0, 1100] }),
  ins("WI-214", "Peso de HT-214", "kg", 0, "ht", "HT-214", { rango: [0, 450] }),
  ins("WI-205", "Peso de HT-205 (reactivo B)", "kg", 0, "ht", "HT-205", { rango: [0, 900] }),
  ins("WQ-211", "Totalizador de la carga desde HT-211 (por pérdida de peso)", "kg", 0, "ht", "HT-211"),
  ins("WQ-212A", "Totalizador del llenado de HT-212 desde la red (por ganancia de peso)", "kg", 0, "ht", "HT-212"),
  ins("WQ-212", "Totalizador de la carga desde HT-212", "kg", 0, "ht", "HT-212"),
  ins("WQ-213", "Totalizador de la carga desde HT-213", "kg", 0, "ht", "HT-213"),
  ins("WQ-214", "Totalizador de la carga desde HT-214", "kg", 0, "ht", "HT-214"),
  ins("FI-211", "Caudal de carga desde HT-211 (calculado del peso)", "L/min", 0, "ht", "HT-211", { rango: [0, 300] }),
  ins("FI-212", "Caudal de carga desde HT-212 (calculado del peso)", "L/min", 0, "ht", "HT-212", { rango: [0, 300] }),
  ins("FI-213", "Caudal de carga desde HT-213 (calculado del peso)", "L/min", 0, "ht", "HT-213", { rango: [0, 300] }),
  ins("FI-214", "Caudal de carga desde HT-214 (calculado del peso)", "L/min", 0, "ht", "HT-214", { rango: [0, 300] }),
  ins("PI-211", "Presión en la cabeza de HT-211", "bar g", 2, "ht", "HT-211", { rango: [-1, 1], limites: { bajo: -0.05 } }),
  ins("PI-212", "Presión en la cabeza de HT-212", "bar g", 2, "ht", "HT-212", { rango: [-1, 1], limites: { bajo: -0.05 } }),
  ins("PI-213", "Presión en la cabeza de HT-213", "bar g", 2, "ht", "HT-213", { rango: [-1, 1], limites: { bajo: -0.05 } }),
  ins("PI-214", "Presión en la cabeza de HT-214", "bar g", 2, "ht", "HT-214", { rango: [-1, 1], limites: { bajo: -0.05 } }),
  ins("TI-214", "Temperatura del tolueno de aclarado en HT-214", "°C", 1, "ht", "HT-214", { limites: { alto: 10 } }),
  txt("LSHH-212", "Interruptor de nivel muy alto de HT-212 (independiente de la báscula)", "ht", "HT-212"),
  ins("FI-205", "Caudal de B (caudalímetro FT-205)", "kg/h", 0, "ht", "HT-205", { rango: [0, 1300], limites: { alto: 720 } }),
  ins("FQ-205", "Totalizador de B (corta la dosificadora al llegar)", "kg", 1, "ht", "HT-205"),
  // Fondo
  ins("AI-204C", "Conductividad en la línea de fondo del R-204", "mS/cm", 1, "fondo", "R-204", { rango: [0, 100] }),
  txt("SG-204F", "Mirilla de línea en la salida de fondo del R-204", "fondo", "R-204"),
  ins("LI-206", "Nivel total de la bola de fondo S-206", "L", 0, "fondo", "S-206", { rango: [0, 1000] }),
  ins("LI-206.pct", "Nivel total de la bola de fondo S-206", "%", 1, "fondo", "S-206", { rango: [0, 100], limites: { alto: 85 } }),
  ins("LI-206I", "Fase inferior en la bola S-206 (sonda de interfase)", "L", 0, "fondo", "S-206", { rango: [0, 1000] }),
  ins("AI-206C", "Conductividad en la salida de fondo de S-206", "mS/cm", 1, "fondo", "S-206", { rango: [0, 100] }),
  txt("SG-206", "La bola de fondo S-206 (vidrio): fases, banda y capa intermedia", "fondo", "S-206"),
  ins("LI-207", "Nivel de T-207 (aguas de lavado)", "%", 1, "fondo", "T-207", { rango: [0, 100], limites: { alto: 85 } }),
  ins("LI-207.kg", "Contenido de T-207 (aguas de lavado)", "kg", 0, "fondo", "T-207"),
  ins("LI-208", "Nivel de T-208 (aguas madres)", "%", 1, "fondo", "T-208", { rango: [0, 100], limites: { alto: 85 } }),
  ins("LI-208.L", "Contenido de T-208 (aguas madres)", "L", 0, "fondo", "T-208"),
  ins("LI-209", "Nivel de T-209 (limpieza y destilado)", "%", 1, "fondo", "T-209", { rango: [0, 100], limites: { alto: 85 } }),
  txt("XI-215", "Estado de la centrífuga C-215 («lista para cargar», «parada»)", "aislamiento", "C-215"),
  ins("SI-215", "Velocidad de la centrífuga C-215", "rpm", 0, "aislamiento", "C-215", { rango: [0, 1500] }),
  ins("LI-215", "Líquido en la cesta de C-215", "L", 0, "aislamiento", "C-215", { rango: [0, 500], limites: { alto: 300 } }),
  ins("WI-215", "Torta estimada en la cesta de C-215", "kg", 0, "aislamiento", "C-215"),
  txt("XI-210", "Estado del filtro FN-210 («listo para recibir», «no listo»)", "aislamiento", "FN-210"),
  ins("LI-210F", "Líquido sobre la torta en FN-210", "L", 0, "aislamiento", "FN-210", { rango: [0, 4000] }),
  ins("WI-210F", "Torta estimada en FN-210", "kg", 0, "aislamiento", "FN-210"),
  // Servicios
  ins("PI-N2", "Presión de la red de nitrógeno", "bar g", 1, "servicios", "Red de N₂", { limites: { bajo: 4 } }),
  ins("PI-AI", "Presión del aire de instrumentos", "bar g", 1, "servicios", "Aire de instrumentos", { limites: { bajo: 4.5 } }),
  ins("PI-VAP", "Presión del vapor de la TCU", "bar g", 1, "servicios", "Vapor", { limites: { bajo: 5 } }),
  ins("TI-CW", "Temperatura del agua de torre", "°C", 1, "servicios", "Agua de torre"),
  ins("FI-CW", "Caudal de agua de torre a la TCU", "m³/h", 1, "servicios", "Agua de torre", { limites: { bajo: 5 } }),
  ins("TI-GL", "Temperatura del glicol", "°C", 1, "servicios", "Glicol"),
  ins("LI-210", "Nivel del almacén de tolueno T-210", "%", 0, "servicios", "T-210", { rango: [0, 100] }),
  // Cambio n.º 5 (apartado 14.1): filtro-secador FN-210, centrífuga C-215 y envasado
  ins("AI-210", "Oxígeno en la cabeza del FN-210", "%", 2, "aislamiento", "FN-210", { rango: [0, 21], limites: { alto: 2 } }),
  ins("PI-210", "Presión del FN-210", "bar g", 2, "aislamiento", "FN-210", { rango: [-1, 2.5], limites: { alto: 1.3 } }),
  ins("PI-210.abs", "Presión del FN-210 en absoluta", "mbar abs", 0, "aislamiento", "FN-210", { rango: [0, 3500] }),
  ins("TI-210", "Temperatura del producto en el FN-210 (sonda A, en la placa)", "°C", 1, "aislamiento", "FN-210", { rango: [-20, 150], limites: { alto: 55 } }),
  ins("TI-210B", "Temperatura del producto en el FN-210 (sonda B, en el eje de las palas)", "°C", 1, "aislamiento", "FN-210", { rango: [-20, 150], limites: { alto: 55 } }),
  ins("TI-210J", "Temperatura de la camisa del FN-210", "°C", 1, "aislamiento", "TCU-210", { rango: [-20, 150] }),
  ins("TIC-210", "Consigna de la camisa del FN-210", "°C", 1, "aislamiento", "TCU-210", { rango: [0, 100] }),
  ins("ZI-210", "Altura de las palas de M-210 (100 arriba, 0 sobre la placa)", "%", 0, "aislamiento", "M-210", { rango: [0, 100] }),
  ins("SI-210", "Giro del agitador M-210", "rpm", 0, "aislamiento", "M-210", { rango: [0, 20] }),
  ins("II-210", "Intensidad del motor de M-210 (100 = nominal)", "%", 0, "aislamiento", "M-210", { rango: [0, 200], limites: { alto: 110 } }),
  ins("FI-210S", "Caudal de filtrado del FN-210 a T-208", "L/min", 0, "aislamiento", "FN-210", { rango: [0, 300] }),
  ins("LI-210C", "Condensado del secado en D-210", "L", 0, "aislamiento", "D-210", { rango: [0, 500], limites: { alto: 425 } }),
  ins("WI-210E", "Báscula de envasado (neto del envase en la báscula)", "kg", 1, "aislamiento", "WI-210E", { rango: [0, 600] }),
  txt("XI-210E", "Envase en la báscula de envasado", "aislamiento", "WI-210E"),
  txt("SG-215", "Mirilla del filtrado de C-215 (claro o turbio)", "aislamiento", "C-215"),
  txt("XI-215R", "Rasqueta de C-215", "aislamiento", "C-215"),
];

export const INSTRUMENTOS: Record<string, InstrumentoDef> = Object.fromEntries(
  INSTRUMENTOS_LISTA.map((i) => [i.tag, i]),
);

/* ───────────────────────────── Válvulas (2.3) ───────────────────────────── */

export type ValvulaDef = {
  id: ValvulaId;
  tipo: "XV" | "HV";
  /** HV reguladora (apertura 0–100 %) o de bola todo/nada. Las XV son siempre todo/nada. */
  reguladora: boolean;
  /** Posición sin aire de instrumentos: FC cierra, FO abre. Las HV no tienen. */
  fallo: "FC" | "FO" | null;
  descripcion: string;
  de: string;
  a: string;
  linea: LineaId;
  area: AreaId;
  notas?: string;
};

const xv = (id: XvId, fallo: "FC" | "FO", descripcion: string, de: string, a: string, linea: LineaId, area: AreaId, notas?: string): ValvulaDef =>
  ({ id, tipo: "XV", reguladora: false, fallo, descripcion, de, a, linea, area, notas });
const hv = (id: ValvulaId, reguladora: boolean, descripcion: string, de: string, a: string, linea: LineaId, area: AreaId, notas?: string): ValvulaDef =>
  ({ id, tipo: "HV", reguladora, fallo: null, descripcion, de, a, linea, area, notas });

export const VALVULAS: Record<ValvulaId, ValvulaDef> = {
  "HV-211": hv("HV-211", true, "Manual reguladora de salida de HT-211", "HT-211", "R-204", "HT211-R204", "ht", "Los primeros 300 L al 50 % (tubo buzo sin cubrir)"),
  "XV-211": xv("XV-211", "FC", "Carga de HT-211 en la tubuladura del R-204", "HT-211", "R-204", "HT211-R204", "ht", "La cierra el operador al llegar al peso (WQ-211 solo avisa); cierra sola por I-03, I-04 e I-10; I-05 no la deja abrir"),
  "XV-212A": xv("XV-212A", "FC", "Red de agua purificada a HT-212", "Red AP", "HT-212", "AP-HT212", "ht", "La cierra el operador (WQ-212A avisa); cierra sola por LSHH-212 (I-09)"),
  "HV-212": hv("HV-212", false, "Manual de salida de HT-212", "HT-212", "R-204", "HT212-R204", "ht"),
  "XV-212": xv("XV-212", "FC", "Carga de HT-212 al R-204", "HT-212", "R-204", "HT212-R204", "ht", "La cierra el operador; cierra sola por I-03, I-04 e I-10"),
  "HV-213": hv("HV-213", true, "Manual reguladora de salida de HT-213", "HT-213", "R-204", "HT213-R204", "ht", "Su apertura fija el ritmo del bicarbonato (25 %: unos 40 L/min)"),
  "XV-213": xv("XV-213", "FC", "Carga de HT-213 al R-204", "HT-213", "R-204", "HT213-R204", "ht", "La cierra el operador; cierra sola por I-03, I-04 e I-10"),
  "HV-214": hv("HV-214", false, "Manual de salida de HT-214", "HT-214", "R-204", "HT214-R204", "ht"),
  "XV-214": xv("XV-214", "FC", "Carga de HT-214 al R-204 por la bola de lavado de la tapa", "HT-214", "R-204", "HT214-R204", "ht", "La cierra el operador; cierra sola por I-03, I-04 e I-10; I-05 no la deja abrir"),
  "HV-205": hv("HV-205", false, "Manual de aislamiento de HT-205", "HT-205", "P-205", "HT205-R204", "ht", "Respuesta a la avería valvulaB: cerrarla en campo"),
  "XV-205": xv("XV-205", "FC", "Entrada de B en el R-204", "P-205", "R-204", "HT205-R204", "ht", "Cierra por I-01, I-02, I-03 y al llegar FQ-205 a su preselección"),
  "HV-210": hv("HV-210", false, "Manual de salida de T-210", "T-210", "P-210", "T210-HT211", "servicios"),
  "XV-210A": xv("XV-210A", "FC", "Relleno de HT-211 desde T-210 con P-210", "P-210", "HT-211", "T210-HT211", "ht", "Solo en limpieza; la cierra el operador (WQ-211 avisa)"),
  "XV-204N": xv("XV-204N", "FC", "Nitrógeno manual al R-204 (inertización)", "Red de N₂", "R-204", "N2-R204", "reactor"),
  "XV-204V": xv("XV-204V", "FO", "Venteo manual del R-204 al lavador", "R-204", "SC-201", "R204-VENT", "reactor"),
  "XV-204RF": xv("XV-204RF", "FO", "Condensado de vuelta directa al R-204 (reflujo)", "E-204", "R-204", "E204-R204", "cabeza", "I-07 la abre si D-204 se llena"),
  "XV-204SP": xv("XV-204SP", "FC", "Condensado a la bola de cabeza S-204", "E-204", "S-204", "E204-S204", "cabeza"),
  "XV-204D": xv("XV-204D", "FC", "Condensado al receptor D-204", "E-204", "D-204", "E204-D204", "cabeza", "Permisivo P-4; I-07 la cierra"),
  "XV-204S": xv("XV-204S", "FC", "Purga del agua de S-204 a T-207", "S-204", "T-207", "S204-T207", "cabeza", "MAN por defecto; en AUTO abre a 40 L y cierra a 5 L"),
  "XV-204R": xv("XV-204R", "FC", "Vaciado de D-204 a T-209 con P-209", "D-204", "T-209", "D204-T209", "cabeza"),
  "XV-CC": xv("XV-CC", "FO", "Agua de torre al condensador E-204", "Agua de torre", "E-204", "CW-E204", "cabeza"),
  "XV-204F": xv("XV-204F", "FC", "Válvula de fondo del R-204", "R-204", "Ruta de fondo", "R204-FONDO", "fondo", "Permisivo P-1"),
  "HV-204F": hv("HV-204F", true, "Manual reguladora después de la válvula de fondo", "XV-204F", "Ruta de fondo", "R204-FONDO", "fondo", "Para frenar al final de la decantación"),
  "XV-207": xv("XV-207", "FC", "Ruta de fondo a T-207", "Ruta de fondo", "T-207", "FONDO-T207", "fondo", "P-1 (agitador parado) y P-2"),
  "XV-210": xv("XV-210", "FC", "Ruta de fondo a P-207", "Ruta de fondo", "P-207", "FONDO-P207", "fondo", "P-2"),
  "XV-209": xv("XV-209", "FC", "Ruta de fondo a T-209", "Ruta de fondo", "T-209", "FONDO-T209", "fondo", "P-2"),
  "XV-206": xv("XV-206", "FC", "Ruta de fondo a la bola S-206", "Ruta de fondo", "S-206", "FONDO-S206", "fondo", "P-2; sin permisivo de agitador (se puede pasar la mezcla); I-08 la cierra al 95 %"),
  "XV-210C": xv("XV-210C", "FC", "Impulsión de P-207 a la centrífuga C-215", "P-207", "C-215", "P207-C215", "fondo", "P-6: solo con C-215 lista para cargar"),
  "XV-210F": xv("XV-210F", "FC", "Impulsión de P-207 al filtro FN-210", "P-207", "FN-210", "P207-FN210", "fondo", "P-6: solo con FN-210 listo para recibir"),
  "XV-206F": xv("XV-206F", "FC", "Válvula de fondo de la bola S-206", "S-206", "Ruta de S-206", "S206-FONDO", "fondo"),
  "HV-206F": hv("HV-206F", true, "Manual reguladora después de XV-206F", "XV-206F", "Ruta de S-206", "S206-FONDO", "fondo", "Para frenar al ver llegar la interfase"),
  "XV-206W": xv("XV-206W", "FC", "Fase inferior de S-206 a T-207", "Ruta de S-206", "T-207", "S206-T207", "fondo", "P-7"),
  "XV-206R": xv("XV-206R", "FC", "Retorno de S-206 al R-204 con P-208", "Ruta de S-206", "P-208", "S206-R204", "fondo", "P-7"),
  // Cambio n.º 5 (apartado 14.1)
  "XV-210B": xv("XV-210B", "FC", "Relleno de HT-214 desde T-210 con P-210", "P-210", "HT-214", "T210-HT214", "ht", "La cierra el operador al llegar al peso (WI-214)"),
  "XV-214F": xv("XV-214F", "FC", "Tolueno frío de HT-214 a la bola de lavado del FN-210", "HT-214", "FN-210", "HT214-FN210", "aislamiento", "Por gravedad con HV-214; con el FN-210 a presión no baja. I-05 no la deja abrir con O₂ > 2 % en el FN-210"),
  "XV-214C": xv("XV-214C", "FC", "Tolueno frío de HT-214 al tubo de lavado de la cesta de C-215", "HT-214", "C-215", "HT214-C215", "aislamiento", "Por gravedad con HV-214"),
  "XV-210N": xv("XV-210N", "FC", "Nitrógeno al FN-210 por PCV-210 (1,0 bar g)", "Red de N₂", "FN-210", "N2-FN210", "aislamiento", "P-8; I-13 la cierra a 1,5 bar g"),
  "XV-210V": xv("XV-210V", "FC", "Venteo del FN-210 al lavador", "FN-210", "SC-201", "FN210-VENT", "aislamiento", "P-8"),
  "XV-210P": xv("XV-210P", "FC", "Vacío del FN-210 por el condensador E-210 y P-211", "FN-210", "E-210", "FN210-E210", "aislamiento", "P-8"),
  "XV-210S": xv("XV-210S", "FC", "Salida del filtrado (bajo la placa) del FN-210 a T-208", "FN-210", "T-208", "FN210-T208", "aislamiento", "I-08 para el filtrado si T-208 llega al 95 %"),
  "XV-210D": xv("XV-210D", "FC", "Descarga lateral de producto seco del FN-210", "FN-210", "Envase", "FN210-ENV", "aislamiento", "P-9: solo a presión atmosférica, palas en marcha y envase en la báscula"),
  "XV-215D": xv("XV-215D", "FC", "Tolva de la torta de C-215 al FN-210", "C-215", "FN-210", "C215-FN210", "aislamiento", "P-10: FN-210 listo para recibir"),
};

export const VALVULAS_LAZO: Record<ValvulaLazoId, { descripcion: string; lazo: LazoId; fallo: "FC" | "FO"; linea: LineaId }> = {
  "PV-204N": { descripcion: "Nitrógeno del PIC-204 (modo presión y sangrado en vacío)", lazo: "PIC-204", fallo: "FC", linea: "N2-R204" },
  "PV-204V": { descripcion: "Venteo del PIC-204 al lavador (modo presión)", lazo: "PIC-204", fallo: "FO", linea: "R204-VENT" },
  "PV-204P": { descripcion: "Vacío del PIC-204, entre E-204V y P-206 (modo vacío)", lazo: "PIC-204", fallo: "FC", linea: "E204V-VACIO" },
  "TV-204H": { descripcion: "Vapor al intercambiador E-204H de la TCU", lazo: "TIC-204J", fallo: "FC", linea: "VAPOR-E204H" },
  "TV-204W": { descripcion: "Agua de torre al intercambiador E-204W de la TCU", lazo: "TIC-204J", fallo: "FO", linea: "CW-E204W" },
  "TV-204G": { descripcion: "Glicol al intercambiador E-204G de la TCU", lazo: "TIC-204J", fallo: "FC", linea: "GL-E204G" },
};

/* ───────────────────────────── Motores ───────────────────────────── */

export const MOTORES: Record<MotorId, { descripcion: string; tipo: "agitador" | "bomba"; area: AreaId; datos: string; linea?: LineaId }> = {
  "M-204": { descripcion: "Agitador del R-204", tipo: "agitador", area: "reactor", datos: "0–120 rpm con variador; 2,4 kW a 90 rpm" },
  "P-205": { descripcion: "Bomba dosificadora de B", tipo: "bomba", area: "ht", datos: "0–1200 kg/h con FIC-205", linea: "HT205-R204" },
  "P-206": { descripcion: "Bomba de vacío de anillo líquido", tipo: "bomba", area: "cabeza", datos: "180 m³/h, hasta 150 mbar abs", linea: "E204V-VACIO" },
  "P-207": { descripcion: "Bomba de membrana neumática de la suspensión (a C-215 o FN-210)", tipo: "bomba", area: "fondo", datos: "100 L/min fijos", linea: "FONDO-P207" },
  "P-208": { descripcion: "Bomba centrífuga de retorno de la bola S-206 al R-204", tipo: "bomba", area: "fondo", datos: "100 L/min fijos", linea: "S206-R204" },
  "P-209": { descripcion: "Bomba de vaciado de D-204 a T-209", tipo: "bomba", area: "cabeza", datos: "150 L/min", linea: "D204-T209" },
  "P-210": { descripcion: "Bomba de T-210 a HT-211 (limpieza) y a HT-214 (lavados de la torta)", tipo: "bomba", area: "servicios", datos: "150 L/min", linea: "T210-HT211" },
  "P-204J": { descripcion: "Bomba de circulación de la camisa", tipo: "bomba", area: "reactor", datos: "8 kg/s", linea: "TCU-CAMISA" },
  "P-204JB": { descripcion: "Bomba de circulación de reserva de la camisa", tipo: "bomba", area: "reactor", datos: "8 kg/s", linea: "TCU-CAMISA" },
  // Cambio n.º 5 (apartado 14.1)
  "M-210": { descripcion: "Agitador de palas del FN-210 (la altura se manda aparte)", tipo: "agitador", area: "aislamiento", datos: "8 rpm" },
  "P-211": { descripcion: "Bomba de vacío seca del secado del FN-210", tipo: "bomba", area: "aislamiento", datos: "Hasta 30 mbar abs", linea: "FN210-E210" },
  "M-215": { descripcion: "Motor de la cesta de C-215 (la velocidad se manda con SIC-215)", tipo: "agitador", area: "aislamiento", datos: "0–1200 rpm, 10 rpm/s" },
};

/* ───────────────────────────── Lazos ───────────────────────────── */

export const LAZOS: Record<LazoId, {
  descripcion: string; pv: string; unidad: string; modos: LoopMode[]; spRango: [number, number]; outRango: [number, number];
}> = {
  "TIC-204": { descripcion: "Temperatura de masa (maestro de la cascada), con rampa y límite camisa-masa", pv: "TI-204", unidad: "°C", modos: ["MAN", "AUTO"], spRango: [-5, 130], outRango: [-100, 100] },
  "TIC-204J": { descripcion: "Temperatura de camisa (esclavo) con rango partido: vapor, agua de torre o glicol", pv: "TI-204J", unidad: "°C", modos: ["MAN", "AUTO", "CAS"], spRango: [-10, 140], outRango: [-100, 100] },
  "PIC-204": { descripcion: "Presión del reactor: modo presión (N₂ y venteo, bar g) o vacío (PV-204P y sangrado de N₂, mbar abs)", pv: "PI-204", unidad: "bar g / mbar abs", modos: ["MAN", "AUTO"], spRango: [-1, 1], outRango: [-100, 100] },
  "FIC-205": { descripcion: "Caudal de B con la dosificadora P-205", pv: "FI-205", unidad: "kg/h", modos: ["MAN", "AUTO"], spRango: [0, 1200], outRango: [0, 100] },
};

/* ───────────────────────────── Totalizadores ───────────────────────────── */

export type TotalizadorDef = {
  id: TotalizadorId;
  descripcion: string;
  recipiente: RecipienteId;
  sentido: "perdida" | "ganancia";
  /** true solo en FQ-205: para la bomba al llegar (decisión 12.3). Los WQ solo avisan. */
  corta: boolean;
  /** La válvula que hay que cerrar (o que cierra el DCS en FQ-205). */
  valvula: XvId;
  /** Cantidad que pide la hoja del lote y avisos por defecto. */
  objetivoHoja: number;
  preavisoDef: number;
  anticipoDef: number;
  /** Etiqueta de las alarmas de aviso (WAP/WAH), si tiene. */
  aviso?: "211" | "212" | "213" | "214" | "212A";
};

export const TOTALIZADORES: Record<TotalizadorId, TotalizadorDef> = {
  "WQ-211": { id: "WQ-211", descripcion: "Carga desde HT-211 (y relleno desde T-210 en la limpieza)", recipiente: "HT-211", sentido: "perdida", corta: false, valvula: "XV-211", objetivoHoja: 2610, preavisoDef: 50, anticipoDef: 0, aviso: "211" },
  "WQ-212A": { id: "WQ-212A", descripcion: "Llenado de HT-212 desde la red de agua purificada", recipiente: "HT-212", sentido: "ganancia", corta: false, valvula: "XV-212A", objetivoHoja: 600, preavisoDef: 30, anticipoDef: 0, aviso: "212A" },
  "WQ-212": { id: "WQ-212", descripcion: "Carga desde HT-212 (agua del lavado 2)", recipiente: "HT-212", sentido: "perdida", corta: false, valvula: "XV-212", objetivoHoja: 600, preavisoDef: 30, anticipoDef: 0, aviso: "212" },
  "WQ-213": { id: "WQ-213", descripcion: "Carga desde HT-213 (bicarbonato del lavado 1)", recipiente: "HT-213", sentido: "perdida", corta: false, valvula: "XV-213", objetivoHoja: 800, preavisoDef: 30, anticipoDef: 0, aviso: "213" },
  "WQ-214": { id: "WQ-214", descripcion: "Salida de HT-214 (aclarado del R-204 y lavados de la torta en FN-210 o C-215)", recipiente: "HT-214", sentido: "perdida", corta: false, valvula: "XV-214", objetivoHoja: 300, preavisoDef: 20, anticipoDef: 0, aviso: "214" },
  "FQ-205": { id: "FQ-205", descripcion: "Total de B dosificado (para P-205 y cierra XV-205 al llegar)", recipiente: "HT-205", sentido: "perdida", corta: true, valvula: "XV-205", objetivoHoja: 600, preavisoDef: 0, anticipoDef: 0.5 },
};

/* ───────────────────────────── Líneas (de dónde a dónde, fluido) ───────────────────────────── */

export type LineaDef = {
  id: LineaId;
  de: string;
  a: string;
  /** Fluido habitual; la línea de fondo cambia según lo que pase (acuosa, orgánica, suspensión). */
  fluido: Fluido;
  /** Unidad de `State.caudales[id]`. */
  unidad: "L/min" | "kg/h" | "mol/s" | "kg/s" | "m³/h";
  valvulas: (ValvulaId | ValvulaLazoId)[];
  motor?: MotorId;
  area: AreaId;
  descripcion: string;
};

const ln = (id: LineaId, de: string, a: string, fluido: Fluido, unidad: LineaDef["unidad"], valvulas: LineaDef["valvulas"], area: AreaId, descripcion: string, motor?: MotorId): LineaDef =>
  ({ id, de, a, fluido, unidad, valvulas, area, descripcion, motor });

export const LINEAS: Record<LineaId, LineaDef> = {
  "HT211-R204": ln("HT211-R204", "HT-211", "R-204", "organica", "L/min", ["HV-211", "XV-211"], "ht", "Carga por gravedad de la solución de AX-21 (tubo buzo)"),
  "HT212-R204": ln("HT212-R204", "HT-212", "R-204", "acuosa", "L/min", ["HV-212", "XV-212"], "ht", "Carga por gravedad del agua del lavado 2"),
  "HT213-R204": ln("HT213-R204", "HT-213", "R-204", "acuosa", "L/min", ["HV-213", "XV-213"], "ht", "Carga por gravedad del bicarbonato del lavado 1"),
  "HT214-R204": ln("HT214-R204", "HT-214", "R-204", "organica", "L/min", ["HV-214", "XV-214"], "ht", "Tolueno de aclarado por la bola de lavado de la tapa"),
  "HT205-R204": ln("HT205-R204", "HT-205", "R-204", "organica", "kg/h", ["HV-205", "XV-205"], "ht", "Dosificación de B con P-205", "P-205"),
  "AP-HT212": ln("AP-HT212", "Red de agua purificada", "HT-212", "acuosa", "L/min", ["XV-212A"], "ht", "Llenado de HT-212 a 80 L/min"),
  "T210-HT211": ln("T210-HT211", "T-210", "HT-211", "organica", "L/min", ["HV-210", "XV-210A"], "servicios", "Relleno de HT-211 con tolueno para la limpieza", "P-210"),
  "SH204-R204": ln("SH204-R204", "SH-204", "R-204", "solido", "kg/h", [], "reactor", "Siembra por la tolva de doble válvula"),
  "N2-HT211": ln("N2-HT211", "Red de N₂ (PCV-211)", "HT-211", "n2", "mol/s", [], "ht", "Manta de N₂ de HT-211 a 0,03 bar g"),
  "N2-HT212": ln("N2-HT212", "Red de N₂ (PCV-212)", "HT-212", "n2", "mol/s", [], "ht", "Manta de N₂ de HT-212 a 0,03 bar g"),
  "N2-HT213": ln("N2-HT213", "Red de N₂ (PCV-213)", "HT-213", "n2", "mol/s", [], "ht", "Manta de N₂ de HT-213 a 0,03 bar g"),
  "N2-HT214": ln("N2-HT214", "Red de N₂ (PCV-214)", "HT-214", "n2", "mol/s", [], "ht", "Manta de N₂ de HT-214 a 0,03 bar g"),
  "N2-R204": ln("N2-R204", "Red de N₂", "R-204", "n2", "mol/s", ["XV-204N", "PV-204N"], "reactor", "Nitrógeno al reactor (manual o del PIC-204)"),
  "R204-VENT": ln("R204-VENT", "R-204", "SC-201", "gases", "mol/s", ["XV-204V", "PV-204V"], "reactor", "Venteo al lavador de gases"),
  "R204-E204": ln("R204-E204", "R-204", "E-204", "vaporProceso", "kg/h", [], "cabeza", "Vapor del reactor al condensador"),
  "E204-E204V": ln("E204-E204V", "E-204", "E-204V", "gases", "mol/s", [], "cabeza", "Incondensables al condensador de venteo"),
  "E204V-VACIO": ln("E204V-VACIO", "E-204V", "P-206", "vacio", "m³/h", ["PV-204P"], "cabeza", "Aspiración de la bomba de vacío", "P-206"),
  "E204-R204": ln("E204-R204", "E-204", "R-204", "condensado", "kg/h", ["XV-204RF"], "cabeza", "Reflujo directo"),
  "E204-S204": ln("E204-S204", "E-204", "S-204", "condensado", "kg/h", ["XV-204SP"], "cabeza", "Condensado a la bola de cabeza"),
  "S204-R204": ln("S204-R204", "S-204", "R-204", "organica", "kg/h", [], "cabeza", "Rebose del tolueno de S-204 al reactor"),
  "S204-T207": ln("S204-T207", "S-204", "T-207", "acuosa", "L/min", ["XV-204S"], "cabeza", "Purga del agua de S-204"),
  "E204-D204": ln("E204-D204", "E-204", "D-204", "condensado", "kg/h", ["XV-204D"], "cabeza", "Destilado al receptor"),
  "D204-T209": ln("D204-T209", "D-204", "T-209", "organica", "L/min", ["XV-204R"], "cabeza", "Vaciado de D-204", "P-209"),
  "CW-E204": ln("CW-E204", "Agua de torre", "E-204", "agua", "m³/h", ["XV-CC"], "cabeza", "Agua al condensador"),
  "R204-FONDO": ln("R204-FONDO", "R-204", "Ruta de fondo", "acuosa", "L/min", ["XV-204F", "HV-204F"], "fondo", "Salida de fondo con SG-204F y AI-204C"),
  "FONDO-T207": ln("FONDO-T207", "Ruta de fondo", "T-207", "acuosa", "L/min", ["XV-207"], "fondo", "Fase inferior del reactor a T-207"),
  "FONDO-P207": ln("FONDO-P207", "Ruta de fondo", "P-207", "suspension", "L/min", ["XV-210"], "fondo", "Suspensión a la bomba P-207", "P-207"),
  "FONDO-T209": ln("FONDO-T209", "Ruta de fondo", "T-209", "organica", "L/min", ["XV-209"], "fondo", "Disolvente de limpieza a T-209"),
  "FONDO-S206": ln("FONDO-S206", "Ruta de fondo", "S-206", "acuosa", "L/min", ["XV-206"], "fondo", "Fase inferior o mezcla a la bola de fondo"),
  "P207-C215": ln("P207-C215", "P-207", "C-215", "suspension", "L/min", ["XV-210C"], "fondo", "Suspensión a la centrífuga", "P-207"),
  "P207-FN210": ln("P207-FN210", "P-207", "FN-210", "suspension", "L/min", ["XV-210F"], "fondo", "Suspensión al filtro", "P-207"),
  "C215-T208": ln("C215-T208", "C-215", "T-208", "organica", "L/min", [], "aislamiento", "Aguas madres y lavado de la centrífuga"),
  "FN210-T208": ln("FN210-T208", "FN-210", "T-208", "organica", "L/min", ["XV-210S"], "aislamiento", "Filtrado y lavados del filtro-secador"),
  "S206-FONDO": ln("S206-FONDO", "S-206", "Ruta de S-206", "acuosa", "L/min", ["XV-206F", "HV-206F"], "fondo", "Salida de fondo de la bola, con AI-206C"),
  "S206-T207": ln("S206-T207", "Ruta de S-206", "T-207", "acuosa", "L/min", ["XV-206W"], "fondo", "Fase inferior de la bola a T-207"),
  "S206-R204": ln("S206-R204", "Ruta de S-206", "R-204", "organica", "L/min", ["XV-206R"], "fondo", "Retorno de la orgánica al reactor", "P-208"),
  "S206-GAS": ln("S206-GAS", "S-206", "R-204", "gases", "mol/s", [], "fondo", "Compensación de gases de la bola con la cabeza del reactor"),
  "TCU-CAMISA": ln("TCU-CAMISA", "TCU", "Camisa del R-204", "aceite", "kg/s", [], "reactor", "Ida del fluido térmico (TI-204JE)", "P-204J"),
  "CAMISA-TCU": ln("CAMISA-TCU", "Camisa del R-204", "TCU", "aceite", "kg/s", [], "reactor", "Retorno del fluido térmico (TI-204JS)"),
  "VAPOR-E204H": ln("VAPOR-E204H", "Vapor", "E-204H", "vapor", "kg/h", ["TV-204H"], "reactor", "Vapor de calefacción de la TCU"),
  "CW-E204W": ln("CW-E204W", "Agua de torre", "E-204W", "agua", "m³/h", ["TV-204W"], "reactor", "Agua de torre de la TCU"),
  "GL-E204G": ln("GL-E204G", "Glicol", "E-204G", "glicol", "m³/h", ["TV-204G"], "reactor", "Glicol de la TCU"),
  // Cambio n.º 5 (apartado 14.1)
  "T210-HT214": ln("T210-HT214", "T-210", "HT-214", "organica", "L/min", ["HV-210", "XV-210B"], "servicios", "Relleno de HT-214 con tolueno para los lavados de la torta", "P-210"),
  "HT214-FN210": ln("HT214-FN210", "HT-214", "FN-210", "organica", "L/min", ["HV-214", "XV-214F"], "aislamiento", "Tolueno frío a la bola de lavado del FN-210"),
  "HT214-C215": ln("HT214-C215", "HT-214", "C-215", "organica", "L/min", ["HV-214", "XV-214C"], "aislamiento", "Tolueno frío al tubo de lavado de la cesta"),
  "N2-FN210": ln("N2-FN210", "Red de N₂ (PCV-210)", "FN-210", "n2", "mol/s", ["XV-210N"], "aislamiento", "Nitrógeno para filtrar, soplar, inertizar y romper el vacío"),
  "FN210-VENT": ln("FN210-VENT", "FN-210", "SC-201", "gases", "mol/s", ["XV-210V"], "aislamiento", "Venteo del FN-210 al lavador"),
  "FN210-E210": ln("FN210-E210", "FN-210", "E-210", "vaporProceso", "kg/h", ["XV-210P"], "aislamiento", "Vapor de tolueno del secado al condensador (vacío de P-211)", "P-211"),
  "E210-D210": ln("E210-D210", "E-210", "D-210", "condensado", "kg/h", [], "aislamiento", "Condensado del secado"),
  "C215-FN210": ln("C215-FN210", "C-215", "FN-210", "solido", "kg/h", ["XV-215D"], "aislamiento", "Torta húmeda de la cesta al FN-210 por la tolva"),
  "FN210-ENV": ln("FN210-ENV", "FN-210", "Envase", "solido", "kg/h", ["XV-210D"], "aislamiento", "Producto seco al bidón o big-bag de la báscula"),
};

/* ───────────────────────────── Alarmas (3.13 y las 25 de hoy) ───────────────────────────── */

const ALARMAS_V1: AlarmDef[] = [
  { id: "TAHH", tag: "TI-204", text: "Temperatura de masa muy alta (≥ 80 °C): paro de adición y frío al máximo", prio: "alta" },
  { id: "TAH", tag: "TI-204", text: "Temperatura de masa alta durante la adición (> 75 °C)", prio: "media" },
  { id: "TAL", tag: "TI-204", text: "Temperatura de masa baja durante la adición (< 68 °C): riesgo de acumulación", prio: "media" },
  { id: "TDA", tag: "TI-204A/B", text: "Las dos sondas de masa no coinciden (más de 3 °C)", prio: "alta" },
  { id: "DTH", tag: "TDI-204", text: "Diferencia camisa-masa por encima de 50 °C: riesgo de choque térmico", prio: "media" },
  { id: "PAH", tag: "PI-204", text: "Presión alta en el reactor (> 0,5 bar g)", prio: "media" },
  { id: "PAHH", tag: "PI-204", text: "Presión muy alta (≥ 1,5 bar g): paro de calor, adición, nitrógeno y cargas", prio: "alta" },
  { id: "PAL", tag: "PI-204", text: "Presión por debajo de la atmosférica con producto dentro", prio: "media" },
  { id: "PDH", tag: "PI-204D", text: "Presión entre disco de ruptura y válvula de seguridad: el disco fuga", prio: "media" },
  { id: "LAH", tag: "LI-204", text: "Nivel alto (> 85 %)", prio: "media" },
  { id: "LAHH", tag: "LI-204", text: "Nivel muy alto (≥ 90 %): cierre de todas las entradas de líquido", prio: "alta" },
  { id: "OAH", tag: "AI-204", text: "Oxígeno por encima del 2 % con disolvente: atmósfera no inerte", prio: "alta" },
  { id: "SAL", tag: "SI-204", text: "Agitador parado o lento con adición: paro de adición", prio: "alta" },
  { id: "AGT", tag: "M-204", text: "Disparo del motor del agitador", prio: "alta" },
  { id: "FAH", tag: "FIC-205", text: "Caudal de adición por encima de 720 kg/h (12 kg/min)", prio: "media" },
  { id: "CWL", tag: "FI-CW", text: "Sin caudal de agua de refrigeración en la unidad de camisa", prio: "media" },
  { id: "CCL", tag: "FI-CC", text: "Sin agua en el condensador con la masa caliente", prio: "media" },
  { id: "N2L", tag: "PI-N2", text: "Presión baja de la red de nitrógeno", prio: "media" },
  { id: "BAL", tag: "LI-204S", text: "Nivel bajo del líquido de barrera del cierre", prio: "baja" },
  { id: "EMI", tag: "FI-V", text: "Sale vapor de tolueno por el venteo: el condensador no condensa todo", prio: "media" },
  { id: "PSV", tag: "PSV-204", text: "Disco de ruptura roto o válvula de seguridad abierta", prio: "alta" },
  { id: "SAM", tag: "M-204", text: "Agitador en marcha por debajo del volumen mínimo (500 L)", prio: "baja" },
  { id: "ENE", tag: "UPS", text: "Fallo de alimentación eléctrica: motores y bombas parados", prio: "alta" },
  { id: "FPS", tag: "FI-205", text: "Caudal de B con la dosificadora parada", prio: "media" },
  { id: "JDV", tag: "TIC-204J", text: "La camisa no sigue su consigna (desviación de más de 35 °C)", prio: "media" },
];

const XVS = (Object.keys(VALVULAS) as ValvulaId[]).filter((v): v is XvId => VALVULAS[v].tipo === "XV");
const HT_NUM = ["211", "212", "213", "214"] as const;

const ALARMAS_V2: AlarmDef[] = [
  ...XVS.map((v): AlarmDef => ({ id: `ZA-${v}`, tag: v, text: `Discrepancia de posición en ${v}: la válvula no llega a donde se le manda`, prio: "media" })),
  ...HT_NUM.map((n): AlarmDef => ({ id: `PAL-${n}`, tag: `PI-${n}`, text: `Presión baja (vacío) en HT-${n}: no le entra nitrógeno`, prio: "media" })),
  ...HT_NUM.map((n): AlarmDef => ({ id: `FAL-${n}`, tag: `FI-${n}`, text: `Válvulas de HT-${n} abiertas sin caudal`, prio: "baja" })),
  ...(["211", "212", "213", "214", "212A"] as const).flatMap((n): AlarmDef[] => [
    { id: `WAP-${n}`, tag: `WQ-${n}`, text: `WQ-${n}: faltan pocos kg para la cantidad objetivo (aviso; no cierra nada)`, prio: "baja" },
    { id: `WAH-${n}`, tag: `WQ-${n}`, text: `WQ-${n}: cantidad objetivo alcanzada; cierra la válvula (aviso; no cierra nada)`, prio: "media" },
  ]),
  { id: "LAH-204I", tag: "LI-204I", text: "Agua acumulada en la bola de cabeza S-204 (40 L): purgar", prio: "media" },
  { id: "LAH-204R", tag: "LI-204R", text: "Nivel alto en el receptor D-204 (85 %)", prio: "media" },
  { id: "LAHH-204R", tag: "LI-204R", text: "Nivel muy alto en D-204 (95 %): condensado a reflujo (I-07)", prio: "alta" },
  { id: "LAH-207", tag: "LI-207", text: "Nivel alto en T-207 (85 %)", prio: "media" },
  { id: "LAH-208", tag: "LI-208", text: "Nivel alto en T-208 (85 %)", prio: "media" },
  { id: "LAH-209", tag: "LI-209", text: "Nivel alto en T-209 (85 %)", prio: "media" },
  { id: "LAH-206", tag: "LI-206", text: "Nivel alto en la bola de fondo S-206 (85 %)", prio: "media" },
  { id: "LAHH-206", tag: "LI-206", text: "Nivel muy alto en S-206 (95 %): se cierra XV-206 (I-08)", prio: "alta" },
  { id: "AAL-206C", tag: "AI-206C", text: "Cambio de fase en la salida de la bola S-206", prio: "media" },
  { id: "LAH-215", tag: "LI-215", text: "Líquido acumulado en la cesta de C-215 (300 L): parar la alimentación", prio: "media" },
  { id: "CSS", tag: "E-204", text: "Condensado sin salida: ninguna válvula de condensado abierta con vapor", prio: "alta" },
  { id: "AAL-204C", tag: "AI-204C", text: "Cambio de fase en la línea de fondo del reactor", prio: "media" },
  { id: "FAL-204J", tag: "FI-204J", text: "Sin circulación en la camisa", prio: "alta" },
  { id: "LAL-204J", tag: "LI-204J", text: "Nivel bajo en el tanque de expansión de la camisa", prio: "baja" },
  { id: "CHG", tag: "TIC-204J", text: "Cambiando de medio de frío", prio: "baja" },
  { id: "ESP", tag: "SG-204", text: "Espuma en el reactor", prio: "media" },
  { id: "DTC", tag: "TDI-204", text: "Diferencia camisa-masa por encima del límite fijado en TIC-204", prio: "media" },
  { id: "AIR", tag: "PI-AI", text: "Presión baja de aire de instrumentos: válvulas automáticas a posición de fallo", prio: "alta" },
  { id: "PVH", tag: "PIC-204", text: "El vacío no llega a la consigna en 15 min", prio: "media" },
  { id: "ESD", tag: "I-10", text: "Paro de emergencia activado", prio: "alta" },
  // Cambio n.º 5 (apartado 14.5)
  { id: "PAH-210", tag: "PI-210", text: "Presión alta en el FN-210 (> 1,3 bar g)", prio: "media" },
  { id: "PVH-210", tag: "PI-210", text: "El vacío del FN-210 no baja de 100 mbar abs en 15 min con P-211 en marcha", prio: "media" },
  { id: "TAH-210", tag: "TI-210", text: "Producto por encima de 55 °C en el FN-210", prio: "alta" },
  { id: "TDA-210", tag: "TI-210/B", text: "Las dos sondas de producto del FN-210 no coinciden (más de 3 °C)", prio: "media" },
  { id: "OAH-210", tag: "AI-210", text: "Oxígeno por encima del 2 % en el FN-210 con disolvente dentro", prio: "alta" },
  { id: "IAH-210", tag: "II-210", text: "Sobreintensidad en M-210: las palas no pueden con la torta", prio: "alta" },
  { id: "WAH-210E", tag: "WI-210E", text: "Envase con 50 kg netos: cierra XV-210D (aviso; no cierra nada)", prio: "media" },
  { id: "SAH-215", tag: "SG-215", text: "Filtrado turbio en C-215: sale sólido con las aguas madres", prio: "media" },
];

export const ALARMAS: AlarmDef[] = [...ALARMAS_V1, ...ALARMAS_V2];

/* ───────────────────────────── Interlocks y permisivos (3.12) ───────────────────────────── */

export const INTERLOCKS: Record<InterlockId, { causa: string; accion: string; rearme: string }> = {
  "I-01": { causa: "Agitador parado o por debajo de 45 rpm con B dosificando", accion: "Para P-205 y cierra XV-205", rearme: "Al desaparecer la causa; hay que volver a arrancar" },
  "I-02": { causa: "Masa a 80 °C o más durante la adición", accion: "Para la dosificación de B y pone el frío al máximo", rearme: "Al bajar la temperatura" },
  "I-03": { causa: "Presión de 1,5 bar g o más", accion: "Para el calor, la dosificación de B y el N₂; cierra XV-211, XV-212, XV-213 y XV-214", rearme: "Al bajar la presión" },
  "I-04": { causa: "Nivel del R-204 del 90 % o más", accion: "Cierra todas las entradas de líquido (XV-211…214, XV-205, XV-210A, XV-206R)", rearme: "Al bajar el nivel" },
  "I-05": { causa: "Oxígeno por encima del 2 %", accion: "No deja abrir XV-211 ni XV-214 (disolvente)", rearme: "Al bajar el oxígeno" },
  "I-06": { causa: "Nivel del R-204 por debajo de 500 L con el agitador en marcha durante 30 s", accion: "Para M-204", rearme: "Automático al subir el nivel; hay que volver a arrancar" },
  "I-07": { causa: "Nivel muy alto en D-204 (95 %)", accion: "Cierra XV-204D y abre XV-204RF", rearme: "Al bajar el nivel" },
  "I-08": { causa: "Nivel muy alto (95 %) en T-207, T-208, T-209 o S-206", accion: "Cierra lo que lo llena (XV-207, XV-204S, XV-206W / para P-207 / XV-209 y P-209 / XV-206)", rearme: "Al bajar el nivel" },
  "I-09": { causa: "LSHH-212: HT-212 lleno", accion: "Cierra XV-212A", rearme: "Al bajar el nivel" },
  "I-10": { causa: "Paro de emergencia del R-204 (seta en campo o botón en el DCS)", accion: "Para B, cierra todas las entradas, calor a 0 y frío al máximo; mantiene la agitación", rearme: "Rearme manual del operador" },
  "I-11": { causa: "Bomba P-207, P-208, P-209 o P-210 sin líquido en el origen durante 10 s", accion: "Para la bomba (marcha en seco)", rearme: "Al volver a arrancarla" },
  "I-12": { causa: "Sin circulación en la camisa (FI-204J < 2 kg/s durante 10 s)", accion: "Cierra el vapor de la TCU", rearme: "Al volver la circulación" },
  "I-13": { causa: "Presión del FN-210 de 1,5 bar g o más", accion: "Cierra XV-210N y XV-210F (nitrógeno y entrada de suspensión)", rearme: "Al bajar la presión" },
  "I-14": { causa: "Sobreintensidad de M-210 (II-210 ≥ 130 % durante 3 s)", accion: "Para M-210 (disparo térmico)", rearme: "Rearme manual del motor; antes, subir las palas" },
};

export const PERMISIVOS: Record<PermisivoId, string> = {
  "P-1": "XV-204F hacia T-207 solo con el agitador parado; hacia P-207 solo con el agitador en marcha mientras el nivel esté por encima del mínimo. Hacia S-206 no hay condición de agitador",
  "P-2": "XV-207, XV-210, XV-209 y XV-206: solo una abierta a la vez",
  "P-3": "P-206 (vacío) solo con XV-204N y PV-204N cerradas",
  "P-4": "XV-204D solo con D-204 por debajo del 85 %",
  "P-5": "Vapor de la TCU solo con P-204J o P-204JB en marcha",
  "P-6": "XV-210C solo con C-215 lista para cargar; XV-210F solo con FN-210 listo para recibir; nunca las dos",
  "P-7": "XV-206W y XV-206R: solo una abierta; P-208 solo con XV-206R abierta",
  "P-8": "FN-210: XV-210P (vacío) no abre con XV-210N o XV-210V abiertas, y estas no abren con XV-210P abierta; P-211 solo con XV-210N cerrada",
  "P-9": "XV-210D (descarga lateral) solo con el FN-210 a presión atmosférica (±50 mbar), M-210 en marcha y un envase en la báscula",
  "P-10": "XV-215D solo con el FN-210 listo para recibir; la rasqueta de C-215 solo con la cesta a ≤ 100 rpm y XV-215D abierta",
};

/* ───────────────────────────── Pasos de la hoja (1.2) ───────────────────────────── */

export const PASOS_V2: { id: PasoId; n: number; titulo: string; tramo: "A" | "B" | "C" | "D" | "E" }[] = [
  { id: "previas", n: 1, titulo: "Comprobaciones previas", tramo: "A" },
  { id: "inertizacion", n: 2, titulo: "Inertización", tramo: "A" },
  { id: "carga", n: 3, titulo: "Carga de la solución de AX-21 desde HT-211", tramo: "A" },
  { id: "agitacion", n: 4, titulo: "Agitación", tramo: "A" },
  { id: "calentamiento", n: 5, titulo: "Calentamiento a 70 °C", tramo: "A" },
  { id: "adicion", n: 6, titulo: "Adición de B", tramo: "A" },
  { id: "reflujo", n: 7, titulo: "Reflujo", tramo: "A" },
  { id: "ipc", n: 8, titulo: "Control en proceso 1", tramo: "A" },
  { id: "enfriamiento", n: 9, titulo: "Enfriamiento a 50–60 °C", tramo: "B" },
  { id: "lavado1", n: 10, titulo: "Lavado 1 con bicarbonato", tramo: "B" },
  { id: "decantacion1", n: 11, titulo: "Decantación 1 en el reactor", tramo: "B" },
  { id: "lavado2", n: 12, titulo: "Lavado 2 con agua", tramo: "B" },
  { id: "decantacion2", n: 13, titulo: "Decantación 2 en la bola de fondo S-206", tramo: "B" },
  { id: "secado", n: 14, titulo: "Secado azeotrópico con la bola de cabeza S-204", tramo: "C" },
  { id: "concentracion", n: 15, titulo: "Concentración a vacío", tramo: "C" },
  { id: "ipc2", n: 16, titulo: "Control en proceso 2 (Karl Fischer)", tramo: "C" },
  { id: "siembra", n: 17, titulo: "Siembra y maduración", tramo: "D" },
  { id: "cristalizacion", n: 18, titulo: "Cristalización", tramo: "D" },
  // Cambio n.º 5 (apartado 14.6): el lote sigue hasta el producto seco envasado; «cierre» va al final
  { id: "preparacionFN", n: 19, titulo: "Preparación e inertización del filtro-secador FN-210", tramo: "D" },
  { id: "descarga", n: 20, titulo: "Descarga de la suspensión al filtro-secador o a la centrífuga", tramo: "D" },
  { id: "filtracion", n: 21, titulo: "Filtración en el FN-210", tramo: "E" },
  { id: "lavadoTorta", n: 22, titulo: "Lavado de la torta con tolueno frío", tramo: "E" },
  { id: "soplado", n: 23, titulo: "Escurrido y soplado con N₂", tramo: "E" },
  { id: "secadoFN", n: 24, titulo: "Secado a vacío en el FN-210", tramo: "E" },
  { id: "lod", n: 25, titulo: "Control en proceso 3 (pérdida por secado)", tramo: "E" },
  { id: "enfriadoFN", n: 26, titulo: "Enfriado del producto y vacío roto con N₂", tramo: "E" },
  { id: "envasado", n: 27, titulo: "Descarga y envasado del producto seco", tramo: "E" },
  { id: "limpieza", n: 28, titulo: "Limpieza del reactor", tramo: "E" },
  { id: "cierre", n: 29, titulo: "Cierre de la hoja", tramo: "E" },
];

export const DESTINOS: Record<DestinoDescarga, { nombre: string; valvula: XvId; linea: LineaId; listo: string; noListo: string }> = {
  "C-215": { nombre: "Centrífuga C-215", valvula: "XV-210C", linea: "P207-C215", listo: "lista para cargar", noListo: "parada" },
  "FN-210": { nombre: "Filtro-secador FN-210", valvula: "XV-210F", linea: "P207-FN210", listo: "listo para recibir", noListo: "no listo" },
};
