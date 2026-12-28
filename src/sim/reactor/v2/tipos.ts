// Reactor R-204 v2: interfaz acordada entre el motor y la pantalla (docs/plan/reactor-v2.md, apartado 10.2).
//
// Reglas de uso:
// - La pantalla SOLO lee el estado con `lecturas`, `flujos` y los campos estructurales que se marcan aquí como
//   «para la pantalla», y SOLO lo cambia con `mandar(s, comando)`. No importa nada de la física.
// - El dueño de este archivo es el agente del motor. Cualquier cambio se anuncia y se anota en el historial de abajo.
// - Proceso, producto, equipos y cifras son ficticios (CLAUDE.md). Las decisiones de Victor del apartado 12 mandan:
//   bola de decantación de cabeza (S-204) y de fondo (S-206); camisa monofluido con TCU; las cargas por gravedad desde
//   los HT las corta el operador a mano (el DCS solo avisa); descarga de la suspensión a centrífuga (C-215) o a filtro
//   (FN-210), a elegir.
//
// Historial de cambios de la interfaz:
// - n.º 1 (5/12/2026): versión inicial de la fase 0.
// - n.º 2 (5/12/2026, fases 1 y 2 del motor): solo se AÑADE. `State.interno` (contadores y marcas internas del motor;
//   la pantalla no lo lee), `Registros.disparos` (historial de interlocks disparados, para la revisión) y
//   `Registros.co2Max` (pico de CO₂ en mol/s del lavado 1). Nada se renombra ni se quita.
// - n.º 3 (5/12/2026, fases 3 a 5 del motor): solo se AÑADE. En `Interno`: `purgaKg`, `fondoCristal`, `nucleaDesde`,
//   `ventana`, `flash`. En `Registros`: `semillaDisuelta`, `volDestilado`, `kgAguaPurgada` y `finos30`.
// - n.º 4 (5/12/2026, para la pantalla): solo se AÑADE. `State.observaciones` (lo que se vio en cada mirilla la última
//   vez que se fue a mirarla, con la hora: la pantalla enseña eso y no la mirilla en directo); en `EventoPausa`,
//   `prio` y `velocidadMin` (desde qué velocidad pausa, 4.3); se aclara la semántica de `Lazo.rampa`. Los textos de
//   ayuda de v2 están en `ayudas.ts` (AYUDA_ALARMA_V2, AYUDA_INTERLOCK_V2).
// - n.º 5 (5/12/2026, decisión 13: el lote sigue hasta el producto seco envasado; apartado 14 del documento): solo se
//   AÑADE. Ids nuevos en las uniones: `RecipienteId` "D-210"; `XvId` XV-210N, XV-210V, XV-210P, XV-210S, XV-210D,
//   XV-210B, XV-214F, XV-214C, XV-215D; `MotorId` M-210, P-211, M-215; `LineaId` (las de FN-210, C-215 y envasado);
//   `AreaId` "aislamiento" (no se añade a `AREAS`: la pantalla ya pone su pestaña); `PasoId` preparacionFN, filtracion,
//   lavadoTorta, soplado, secadoFN, lod, enfriadoFN, envasado (la hoja pasa de 21 a 29 pasos; «cierre» sigue al
//   final); `InterlockId` I-13, I-14; `PermisivoId` P-8, P-9, P-10; `Fault` telaRota, vacioSecado, agitadorSecador,
//   sondaTorta, bascula; `AlarmIdV2` PAH-210, PVH-210, TAH-210, TDA-210, OAH-210, IAH-210, WAH-210E, SAH-215;
//   `Cronometro.id` "soplado". Comandos nuevos: `camisaFN`, `palasFN`, `centrifuga`, `rasquetear`, `envase` y, en
//   `campo`, `muestraSecado` (LOD o muestra de Calidad) y `verificarBascula`. Campos nuevos (obligatorios) en `State`:
//   `fn` (filtro-secador), `cf` (centrífuga), `envasado` y `muestrasSecado`; en `Registros`, los del apartado 14 (ver
//   abajo); en `Hist`, `tfn` y `pfn` (opcionales). Las muestras de LOD y de Calidad van en `muestrasSecado` y no en
//   `samples`, para no cambiar `Sample`. Una partida guardada sin `fn` ya no vale (guardado.ts la descarta y avisa).
//   `newState` pasa a dar por defecto `destinoHoja` "FN-210" (decisión 13.2: la centrífuga es la alternativa).

/* ───────────────────────────── Materia ───────────────────────────── */

/** Componentes que se siguen por recipiente (kg). Apartado 1.1 y 3.3. */
export type Componente =
  | "tol" // tolueno (disolvente)
  | "ax21" // intermedio de partida AX-21
  | "b" // reactivo B sin reaccionar
  | "ax22" // producto AX-22 disuelto
  | "ax22s" // producto AX-22 cristalizado (sólido en suspensión o torta)
  | "imp" // impureza que crece con la temperatura de adición
  | "hx" // subproducto neutro e hidrosoluble
  | "ha" // impureza ácida que trae la solución de AX-21
  | "agua" // agua (libre o disuelta)
  | "bic" // bicarbonato sódico disuelto (lo que sobra tras neutralizar)
  | "sal" // sal sódica del HA, disuelta en la fase acuosa
  | "semilla"; // semilla de AX-22 en la tolva SH-204 (al sembrar pasa a ax22s)

export type Masa = Record<Componente, number>;

export const COMPONENTES: readonly Componente[] = [
  "tol", "ax21", "b", "ax22", "ax22s", "imp", "hx", "ha", "agua", "bic", "sal", "semilla",
];

/* ───────────────────────────── Identificadores de planta ───────────────────────────── */

/** Recipientes con inventario propio. C-215 y FN-210 tienen ya su modelo completo (apartado 14). */
export type RecipienteId =
  | "HT-211" | "HT-212" | "HT-213" | "HT-214" | "HT-205"
  | "R-204" | "S-204" | "S-206" | "D-204"
  | "T-207" | "T-208" | "T-209" | "T-210"
  | "C-215" | "FN-210"
  // Cambio n.º 5: receptor de condensado del secado del FN-210
  | "D-210";

/** Tanques de cabeza que cargan por gravedad (decisión 12.3: los corta el operador). */
export type HtId = "HT-211" | "HT-212" | "HT-213" | "HT-214";

/** Válvulas automáticas todo/nada que manda el DCS (con actuador, carrera de 4 s y finales de carrera). */
export type XvId =
  | "XV-211" | "XV-212A" | "XV-212" | "XV-213" | "XV-214" | "XV-205" | "XV-210A"
  | "XV-204N" | "XV-204V" | "XV-204RF" | "XV-204SP" | "XV-204D" | "XV-204S" | "XV-204R" | "XV-CC"
  | "XV-204F" | "XV-207" | "XV-210" | "XV-209" | "XV-206"
  | "XV-210C" | "XV-210F"
  | "XV-206F" | "XV-206W" | "XV-206R"
  // Cambio n.º 5: filtro-secador FN-210, centrífuga C-215 y relleno de HT-214
  | "XV-210N" | "XV-210V" | "XV-210P" | "XV-210S" | "XV-210D" | "XV-210B" | "XV-214F" | "XV-214C" | "XV-215D";

/** Válvulas manuales de campo (el DCS no las mueve; el operador va a campo, 3.11). */
export type HvId = "HV-211" | "HV-212" | "HV-213" | "HV-214" | "HV-205" | "HV-210" | "HV-204F" | "HV-206F";

export type ValvulaId = XvId | HvId;

/** Válvulas reguladoras que mueven los lazos (no las manda el operador directamente). */
export type ValvulaLazoId =
  | "PV-204N" // N₂ del PIC-204
  | "PV-204V" // venteo del PIC-204
  | "PV-204P" // vacío del PIC-204 (modo vacío)
  | "TV-204H" // vapor de la TCU (rango partido, u > 0)
  | "TV-204W" // agua de torre de la TCU (u < 0 con medio agua)
  | "TV-204G"; // glicol de la TCU (u < 0 con medio glicol)

export type MotorId =
  | "M-204" // agitador
  | "P-205" // dosificadora de B
  | "P-206" // bomba de vacío de anillo líquido
  | "P-207" // bomba de membrana de la suspensión (a C-215 o FN-210)
  | "P-208" // retorno de la bola S-206 al R-204
  | "P-209" // vaciado de D-204 a T-209
  | "P-210" // T-210 a HT-211 (limpieza)
  | "P-204J" // circulación de la camisa
  | "P-204JB" // reserva de la circulación
  // Cambio n.º 5
  | "M-210" // agitador de palas del FN-210 (gira; la altura se manda con `palasFN`)
  | "P-211" // bomba de vacío del secado del FN-210
  | "M-215"; // motor de la cesta de C-215 (la velocidad se manda con `centrifuga`)

export type LazoId = "TIC-204" | "TIC-204J" | "PIC-204" | "FIC-205";

/** Totalizadores. Los WQ de los HT solo avisan (decisión 12.3); FQ-205 corta la dosificadora. */
export type TotalizadorId = "WQ-211" | "WQ-212A" | "WQ-212" | "WQ-213" | "WQ-214" | "FQ-205";

/** Cualquier etiqueta de instrumento de `planta.ts` (INSTRUMENTOS). */
export type Tag = string;

/** Líneas del sinóptico (claves de `flujos`). El detalle de cada una está en `planta.ts` (LINEAS). */
export type LineaId =
  // Cargas desde los HT y servicios de llenado
  | "HT211-R204" | "HT212-R204" | "HT213-R204" | "HT214-R204" | "HT205-R204"
  | "AP-HT212" | "T210-HT211" | "SH204-R204"
  | "N2-HT211" | "N2-HT212" | "N2-HT213" | "N2-HT214"
  // Gases del reactor
  | "N2-R204" | "R204-VENT" | "R204-E204" | "E204-E204V" | "E204V-VACIO"
  // Condensado
  | "E204-R204" | "E204-S204" | "S204-R204" | "S204-T207" | "E204-D204" | "D204-T209" | "CW-E204"
  // Fondo del reactor
  | "R204-FONDO" | "FONDO-T207" | "FONDO-P207" | "FONDO-T209" | "FONDO-S206"
  | "P207-C215" | "P207-FN210" | "C215-T208" | "FN210-T208"
  // Bola de fondo S-206
  | "S206-FONDO" | "S206-T207" | "S206-R204" | "S206-GAS"
  // Camisa y servicios de la TCU
  | "TCU-CAMISA" | "CAMISA-TCU" | "VAPOR-E204H" | "CW-E204W" | "GL-E204G"
  // Cambio n.º 5: aislamiento y secado (apartado 14)
  | "T210-HT214" | "HT214-FN210" | "HT214-C215" | "N2-FN210" | "FN210-VENT" | "FN210-E210" | "E210-D210"
  | "C215-FN210" | "FN210-ENV";

/** Mirillas y vistas de campo: la del reactor, la de la línea de fondo, la bola de cabeza y la bola de fondo. */
export type Mirilla = "SG-204" | "SG-204F" | "SG-204S" | "SG-206";

export type AreaId = "general" | "ht" | "reactor" | "cabeza" | "fondo" | "servicios" | "aislamiento";

export type LoopMode = "MAN" | "AUTO" | "CAS";
export type TramoId = "A" | "B" | "C" | "D" | "E";
export type ModoJuego = "realista" | "aprendizaje";
export type MedioFrio = "agua" | "glicol";
export type Etiqueta = "Limpio" | "En uso" | "Sucio";
/** Destino de la suspensión (decisión 12.4). */
export type DestinoDescarga = "C-215" | "FN-210";

/** Pasos de la hoja de producción (apartado 1.2 y 6.1). Los de hoy conservan su id. */
export type PasoId =
  | "previas" | "inertizacion" | "carga" | "agitacion" | "calentamiento" | "adicion" | "reflujo" | "ipc"
  | "enfriamiento" | "lavado1" | "decantacion1" | "lavado2" | "decantacion2" | "secado" | "concentracion" | "ipc2"
  | "siembra" | "cristalizacion" | "descarga" | "limpieza" | "cierre"
  // Cambio n.º 5 (apartado 14): aislamiento, secado y envasado
  | "preparacionFN" | "filtracion" | "lavadoTorta" | "soplado" | "secadoFN" | "lod" | "enfriadoFN" | "envasado";

export type InterlockId =
  | "I-01" | "I-02" | "I-03" | "I-04" | "I-05" | "I-06" | "I-07" | "I-08" | "I-09" | "I-10" | "I-11" | "I-12"
  | "I-13" | "I-14"; // cambio n.º 5

export type PermisivoId = "P-1" | "P-2" | "P-3" | "P-4" | "P-5" | "P-6" | "P-7" | "P-8" | "P-9" | "P-10";

/* ───────────────────────────── Averías ───────────────────────────── */

export type Fault =
  // Las 13 de hoy (mismos ids)
  | "agua" | "agitador" | "sensor" | "vacio" | "condensador" | "disco" | "nitrogeno"
  | "barrera" | "valvulaB" | "caudalimetro" | "camisaSucia" | "tcuAtascada" | "corte"
  // Nuevas (apartado 7)
  | "htValvula" | "htN2" | "emulsion" | "conductimetro" | "receptor" | "bombaCamisa" | "vacioBomba" | "aire"
  // Cambio n.º 5 (apartado 14.8)
  | "telaRota" | "vacioSecado" | "agitadorSecador" | "sondaTorta" | "bascula";

export type FaultState = {
  id: Fault;
  estado: "pendiente" | "activa" | "resuelta";
  desde: number | null;
  fin: number | null;
  aviso: number | null; // cuándo avisó el operador
  reparacion: number | null; // cuándo llega mantenimiento
  respuesta: number | null; // cuándo hizo el operador lo que había que hacer
  pistas: number;
  dato: number; // valor congelado (sonda, salida de la TCU…)
};

/* ───────────────────────────── Alarmas ───────────────────────────── */

export type AlarmPriority = "alta" | "media" | "baja";

/** Las 25 alarmas de hoy (mismos ids). */
export type AlarmIdV1 =
  | "TAHH" | "TAH" | "TAL" | "TDA" | "DTH" | "PAH" | "PAHH" | "PAL" | "PDH" | "LAH" | "LAHH" | "OAH" | "SAL" | "AGT"
  | "FAH" | "CWL" | "CCL" | "N2L" | "BAL" | "EMI" | "PSV" | "SAM" | "ENE" | "FPS" | "JDV";

type HtNum = "211" | "212" | "213" | "214";

/** Alarmas nuevas de la v2 (apartado 3.13). Las que van por equipo llevan su número. */
export type AlarmIdV2 =
  | `ZA-${XvId}` // discrepancia de posición de una XV
  | `PAL-${HtNum}` // vacío en la cabeza de un HT (no le entra N₂)
  | `FAL-${HtNum}` // válvulas del HT abiertas sin caudal
  | `WAP-${HtNum | "212A"}` // preaviso de carga: faltan N kg (no actúa)
  | `WAH-${HtNum | "212A"}` // carga alcanzada: cerrar la válvula (no actúa)
  | "LAH-204I" | "LAH-204R" | "LAHH-204R"
  | "LAH-207" | "LAH-208" | "LAH-209"
  | "LAH-206" | "LAHH-206" | "AAL-206C"
  | "LAH-215"
  | "CSS" | "AAL-204C" | "FAL-204J" | "LAL-204J" | "CHG" | "ESP" | "DTC" | "AIR" | "PVH" | "ESD"
  // Cambio n.º 5 (apartado 14.5)
  | "PAH-210" | "PVH-210" | "TAH-210" | "TDA-210" | "OAH-210" | "IAH-210" | "WAH-210E" | "SAH-215";

export type AlarmId = AlarmIdV1 | AlarmIdV2;

export type AlarmDef = { id: AlarmId; tag: string; text: string; prio: AlarmPriority };
export type Alarm = AlarmDef & { since: number; acked: boolean; active: boolean };

/* ───────────────────────────── Elementos con estado ───────────────────────────── */

export type EstadoValvula = "abierta" | "cerrada" | "abriendo" | "cerrando" | "discrepancia";

/**
 * Estado de una válvula. Para la pantalla: `pos`, `estado` y `bloqueo`.
 * - XV: `cmd` es lo que manda el DCS (0 o 100, ya con interlocks y posición de fallo aplicados); `pos` va hacia `cmd`
 *   a 25 %/s. ZSO = pos ≥ 95, ZSC = pos ≤ 5.
 * - HV: `cmd` y `pos` son la apertura en campo (0–100); cambian cuando termina la acción de campo.
 */
export type Valvula = {
  cmd: number;
  pos: number;
  estado: EstadoValvula;
  /** Desde cuándo (s) se manda el `cmd` actual: para la discrepancia a los 10 s. */
  tCmd: number;
  /** Texto del interlock o permisivo que la tiene forzada o bloqueada ahora, o null. */
  bloqueo: string | null;
};

export type Motor = {
  marcha: boolean; // lo que manda el DCS
  funciona: boolean; // si gira de verdad (sin corriente o disparado: no)
  disparado: boolean; // disparo de protección; necesita rearme
};

export type Lazo = {
  modo: LoopMode;
  /** Consigna en unidades del lazo: °C (TIC), bar g en modo presión o mbar abs en modo vacío (PIC), kg/h (FIC). */
  sp: number;
  /** Salida en %: TIC-204J −100…+100 (rango partido); PIC-204 −100 (venteo/vacío)…+100 (N₂); FIC-205 0…100. */
  out: number;
  on: boolean;
  /**
   * Rampa de consigna: el DCS mueve `sp` sola hasta `destino` a `porHora` unidades del lazo por hora (°C/h en TIC-204,
   * mbar/h en PIC-204 en vacío). `porHora` es una velocidad SIN signo: el sentido (subir o bajar) lo da `destino`
   * frente a la `sp` actual; si llega con signo, el motor usa su valor absoluto. Al llegar, `rampa` vuelve a null.
   */
  rampa: { destino: number; porHora: number } | null;
  limiteDT?: number; // solo TIC-204: diferencia camisa-masa máxima (°C), 50 por defecto, 15 en la cristalización
  pModo?: "presion" | "vacio"; // solo PIC-204
};

/**
 * Cantidad objetivo de un totalizador. Para los WQ de los HT el DCS SOLO avisa (WAP al llegar a kg − preaviso, WAH al
 * llegar a kg) y el operador cierra la válvula (decisión 12.3). Para FQ-205 la dosificadora para sola al llegar a
 * kg − anticipo (bomba con totalizador). Si kg es 0, no hay objetivo puesto.
 */
export type Preseleccion = { kg: number; preaviso: number; anticipo: number };

/** Lo que pide el operador. El motor lo traduce a `cmd` de válvulas y motores aplicando interlocks y permisivos. */
export type Inputs = {
  valvulas: Record<ValvulaId, number>; // 0–100 (XV: 0 o 100)
  motores: Record<MotorId, boolean>;
  agitSp: number; // rpm de M-204
  lazos: Record<LazoId, Lazo>;
  frio: MedioFrio;
  sondaControl: "A" | "B";
  presel: Record<TotalizadorId, Preseleccion>;
  purgaS204: "MAN" | "AUTO";
  /** Solo modo guiado: cierra XV-204F (o XV-206F) a la vez que AAL-204C (o AAL-206C). */
  corteAuto: boolean;
  etiqueta: Etiqueta;
};

/* ───────────────────────────── Mandos ───────────────────────────── */

/** Todo lo que puede hacer el operador. `mandar` devuelve null si se hizo, o el motivo del rechazo en texto. */
export type Comando =
  | { tipo: "valvula"; id: ValvulaId; valor: number } // XV: 0 o 100; HV: 0–100 (acción de campo)
  | { tipo: "motor"; id: MotorId; marcha: boolean }
  | { tipo: "agitador"; sp: number }
  | { tipo: "lazo"; id: LazoId; cambios: Partial<Lazo> }
  | { tipo: "frio"; valor: MedioFrio }
  | { tipo: "sonda"; valor: "A" | "B" }
  | { tipo: "preseleccion"; id: TotalizadorId; kg: number; preaviso?: number; anticipo?: number }
  | { tipo: "totalizadorACero"; id: TotalizadorId }
  | { tipo: "purgaS204"; valor: "MAN" | "AUTO" }
  | { tipo: "corteAuto"; valor: boolean }
  | { tipo: "campo"; accion: "sembrar"; kg: number }
  | { tipo: "campo"; accion: "muestra"; que: "ipc" | "ph" | "kf" }
  | { tipo: "campo"; accion: "rellenarBarrera" }
  | { tipo: "campo"; accion: "mirar"; que: Mirilla } // leer una mirilla de campo (1 min en realista)
  // Cambio n.º 5 (apartado 14): FN-210, C-215 y envasado
  | { tipo: "campo"; accion: "muestraSecado"; que: "lod" | "qc" } // LOD con el tomamuestras del FN-210; muestra para Calidad del producto envasado
  | { tipo: "campo"; accion: "verificarBascula" } // pesa patrón de 20 kg sobre WI-210E
  | { tipo: "camisaFN"; sp: number } // consigna de la camisa del FN-210 (TIC-210), 5–90 °C
  | { tipo: "palasFN"; altura: number } // altura de las palas de M-210: 100 arriba, 0 abajo (sube y baja a 1 %/s)
  | { tipo: "centrifuga"; sp: number } // consigna de velocidad de C-215 (SIC-215), 0–1200 rpm
  | { tipo: "rasquetear" } // ciclo de la rasqueta de C-215 (2 min): la torta cae por XV-215D al FN-210
  | { tipo: "envase"; accion: "poner"; envase: "bidon" | "bigbag" } // envase vacío en la báscula WI-210E (tara a cero)
  | { tipo: "envase"; accion: "cerrar" } // cerrar, pesar y etiquetar el envase de la báscula
  | { tipo: "ackAlarma"; id?: AlarmId }
  | { tipo: "rearme"; id: "I-10" | MotorId }
  | { tipo: "paroEmergencia" }
  | { tipo: "etiqueta"; valor: Etiqueta };

/* ───────────────────────────── Lo que lee la pantalla ───────────────────────────── */

export type Lectura = {
  valor: number | string;
  unidad: string;
  /** normal; alarma (alarma activa en esa etiqueta); fuera (fuera de los límites de planta.ts); fallo (sin señal). */
  estado: "normal" | "alarma" | "fuera" | "fallo";
};

export type Fluido =
  | "organica" // solución en tolueno, producto (ámbar)
  | "acuosa" // fase acuosa, agua purificada, bicarbonato (azul claro)
  | "suspension" // suspensión con cristales
  | "vaporProceso" // vapor del reactor hacia el condensador
  | "condensado" // condensado del E-204 (tolueno y agua)
  | "vapor" // vapor de calefacción de la TCU (rojo oscuro)
  | "agua" // agua de servicio: torre y condensador (violeta)
  | "glicol" // cian
  | "aceite" // fluido térmico de la camisa
  | "n2"
  | "gases" // venteo: N₂, CO₂ y vapor que no condensa
  | "vacio"
  | "solido"; // semilla por la tolva

export type Flujo = {
  activo: boolean;
  /** Texto para la línea: «186 L/min», «CO₂ 0,4 mol/s», «vapor 480 kg/h»; vacío si no hay flujo. */
  texto: string;
  fluido: Fluido;
};

export type EventoPausa = {
  t: number;
  /** Cambio n.º 4. Prioridad de la alarma que lo causa (solo en las de tipo alarma, fase o nivel). */
  prio?: AlarmPriority;
  /**
   * Cambio n.º 4. Velocidad mínima a la que este evento pausa (4.3): 1 = pausa a cualquier velocidad; 60 = solo a ×60
   * o más (la masa llega a la consigna); 300 = solo a ×300 (eventos menores: alarmas bajas). Si falta, 1.
   */
  velocidadMin?: number;
  tipo: "alarma" | "interlock" | "preseleccion" | "laboratorio" | "cronometro" | "fase" | "consigna" | "ebullicion"
    | "turno" | "nivel";
  texto: string;
};

/* ───────────────────────────── Piezas del estado ───────────────────────────── */

export type Recipiente = {
  m: Masa; // kg por componente
  T: number; // °C
  pGas: number; // bar a en la cabeza (S-206 respira por el R-204; T-2xx a la atmósfera)
};

/** Fases en reposo (3.3 y 3.8 bis). Solo R-204 y S-206. */
export type Fases = {
  /** Desde cuándo reposa (s): agitador parado en el R-204; sin entrada de líquido en S-206. null = mezclado. */
  reposoDesde: number | null;
  /** Fracción de la fase acuosa ya decantada (0–1): f = 1 − e^(−t/τ). */
  f: number;
  /** Capa intermedia (L) que solo sale al descargar. */
  capaIntermedia: number;
  /** Fase inferior al empezar a descargar, para la conductividad relativa (AAL a menos del 20 %). */
  condInicial: number | null;
};

export type Cronometro = {
  id: "reflujo" | "agitLavado1" | "agitLavado2" | "reposo1" | "reposoR2" | "reposoBola" | "maduracion"
    | "mantenimiento" | "limpieza"
    | "soplado"; // cambio n.º 5: soplado de la torta con N₂ en el FN-210
  texto: string; // «Reflujo», «Reposo del lavado 1»…
  desde: number | null; // cuándo empezó la cuenta actual
  cumpleEn: number; // s que pide la hoja
  acumulado: number; // s contados
  activo: boolean;
  cumplido: number | null; // cuándo se cumplió
  reinicios: { t: number; motivo: string }[];
};

/** Muestras al laboratorio o al pH-metro de planta (3.11). */
export type Sample =
  | { que: "ipc"; t: number; ready: number; bResidual: number; impureza: number; conversion: number }
  | { que: "ph"; t: number; ready: number; ph: number }
  | { que: "kf"; t: number; ready: number; agua: number };

/** Una muestra de tendencia cada 10 s en las últimas 2 h y cada 60 s del resto (9.1). */
export type Hist = {
  t: number;
  tm: number; // TI-204 (sonda de control)
  tj: number;
  tjIn: number;
  tjOut: number;
  sp: number; // consigna de TIC-204
  p: number; // bar g
  pAbs: number; // mbar abs
  feed: number; // kg/h de B
  nivel: number; // L en el R-204
  rpm: number;
  tv: number; // TI-204V
  lr: number; // L en D-204
  cond: number; // AI-204C, mS/cm
  /** Cambio n.º 5. TI-210 (producto en el FN-210), °C. */
  tfn?: number;
  /** Cambio n.º 5. PI-210.abs, mbar abs. */
  pfn?: number;
  /** Cambio n.º 5. TI-210J (camisa del FN-210), °C. */
  tjfn?: number;
  /** Cambio n.º 5. LOD real de la torta del FN-210 (%, la del modelo; el operador solo la conoce por la muestra). */
  lodfn?: number;
};

/** Acción de campo en curso (3.11): 1 min de planta en modo realista; instantánea en aprendizaje. */
export type AccionCampo = { texto: string; hasta: number; comando: Comando };

/** Lo que la hoja y la revisión necesitan y no se puede leer del estado del momento. */
export type Registros = {
  maxTm: number;
  maxP: number; // bar g
  maxDT: number;
  tiempoDTexcedido: number; // s con |Tj − Tm| por encima del límite
  o2AlCargar: number | null; // O₂ máximo al abrir una carga de disolvente
  ciclos: { pMin: number; pMax: number }[]; // inertización, mbar abs
  enCiclo: { pMin: number; pMax: number; fase: "vacio" | "n2" } | null;
  /** Carga desde cada HT: caudal máximo con el tubo buzo sin cubrir (L/min), inicio, fin y kg finales. */
  cargas: Partial<Record<TotalizadorId, { ini: number; fin: number | null; kg: number; caudalMaxIni: number }>>;
  inicioAdicion: number | null;
  finAdicion: number | null;
  minTmAdicion: number | null;
  maxTmAdicion: number | null;
  inicioReflujo: number | null;
  tiempoReflujo: number;
  emisionVapor: number; // kg de tolueno por el venteo
  vaporVenteo: number; // kg/h ahora
  agitBajoMinimo: number;
  pmaxBic: number | null; // bar g máxima en la carga del bicarbonato
  co2Total: number; // mol
  paroAgitador: { t: number; paso: PasoId }[];
  decantaciones: {
    desde: "R-204" | "S-206";
    ini: number;
    fin: number | null;
    kgAcuosa: number; // kg a T-207
    kgAx22: number; // AX-22 perdido a T-207
    reposo: number; // s de reposo antes de abrir
  }[];
  purgasS204: { t: number; kg: number }[];
  reboseS204: boolean;
  iniSecado: number | null;
  horaTv109: number | null;
  pminConc: number | null; // mbar abs
  tmaxConc: number | null;
  arrastreEspuma: number; // kg de AX-22 llevados a D-204
  cristalizoEnConc: boolean;
  aireConMasaCaliente: boolean;
  siembra: { t: number; tm: number; kg: number } | null;
  iniRampa: number | null;
  finRampa: number | null;
  maxRampa: number; // °C/h de bajada más rápida en la cristalización
  maxDTcrist: number;
  mantenimientoDesde: number | null;
  iniDescarga: number | null;
  finDescarga: number | null;
  destinoUsado: DestinoDescarga | null;
  maxLiquidoCesta: number; // L en la cesta de C-215
  productoEnFondo: number; // kg de cristal que no salió
  tAclarado: number | null; // °C del tolueno de aclarado
  /** Partes de relevo en los cambios de turno (14:00 y 22:00). */
  relevos: { t: number; texto: string }[];
  /** Cambio n.º 2. Cada interlock que dispara, con su hora (los activos ahora están en `State.trips`). */
  disparos: { t: number; id: InterlockId }[];
  /** Cambio n.º 2. Pico de CO₂ (mol/s) que ha salido de la masa (lavado 1). */
  co2Max: number;
  /** Cambio n.º 3. La semilla se disolvió (se sembró por encima de la saturación). */
  semillaDisuelta: boolean;
  /** Cambio n.º 3. Litros que han llegado a D-204 en este lote. */
  volDestilado: number;
  /** Cambio n.º 3. kg de agua purgados de S-204 en total. */
  kgAguaPurgada: number;
  /** Cambio n.º 3. Máximo de la sobresaturación relativa en la cristalización (0,15 = 15 %). */
  finos30: number;
  // ── Cambio n.º 5 (apartado 14) ──
  /** Ciclos de inertización del FN-210 (mbar abs mínimo y máximo de cada uno). */
  ciclosFN: { pMin: number; pMax: number }[];
  /** O₂ (%) en el FN-210 cuando entró disolvente por primera vez (suspensión o torta), o null. */
  o2FN: number | null;
  /** Filtración en el FN-210: inicio, fin (líquido sobre la torta ≤ 10 L) y presión máxima de N₂ (bar g). */
  iniFiltracion: number | null;
  finFiltracion: number | null;
  pmaxFN: number;
  /** Lavados de la torta (FN-210 o cesta de C-215): kg, °C del tolueno y si la torta estaba agrietada. */
  lavadosTorta: { t: number; kg: number; T: number; equipo: "FN-210" | "C-215"; grietas: boolean }[];
  /** Cargas de la cesta de C-215: kg de torta rasqueteada al FN-210 y líquido máximo en la cesta. */
  cargasC215: { t: number; kg: number; maxLiquido: number }[];
  /** kg de producto (cristal) que pasó a T-208 con el filtrado turbio (tela rota). */
  finosT208: number;
  /** Soplado con N₂: inicio y fin. */
  iniSoplado: number | null;
  finSoplado: number | null;
  /** Secado: inicio (vacío ≤ 100 mbar con la camisa caliente), presión mínima y temperatura máxima del producto. */
  iniSecadoFN: number | null;
  pminSecado: number | null;
  tmaxProducto: number;
  /** Se agitó la torta pastosa (LOD > 12 %) con las palas dentro: bolas que secan mal. */
  agitoPastosa: boolean;
  /** Entró aire en el FN-210 con vapor de tolueno (O₂ > 2 % con disolvente dentro). */
  aireEnFN: boolean;
  /** Enfriado y descarga del producto seco. */
  iniEnfriado: number | null;
  /** Temperatura real del producto al abrir por primera vez la descarga lateral XV-210D, y presión (bar g). */
  tDescargaFN: number | null;
  pDescargaFN: number | null;
  iniEnvasado: number | null;
  finEnvasado: number | null;
  /** Producto que cayó fuera de un envase (sin envase en la báscula o envase lleno), kg. */
  derramado: number;
  /** Verificación de la báscula WI-210E con la pesa patrón de 20 kg: lo que marcó. */
  verificacionBascula: { t: number; leido: number } | null;
};

/** Cambio n.º 5. Filtro-secador agitado FN-210 (apartado 14.2). El contenido total está en `recipientes["FN-210"]`. */
export type SecadorFN = {
  /** Líquido retenido en los poros de la torta (kg por componente). Lo demás que no es cristal es líquido libre. */
  retenido: Masa;
  T: number; // °C del producto (TI-210 sin avería)
  tj: number; // °C de la camisa (TI-210J)
  spCamisa: number; // consigna de la camisa (TIC-210), °C
  p: number; // bar a en la cabeza (PI-210)
  o2: number; // % de O₂ en el gas de cabeza (AI-210)
  altura: number; // % de la elevación de las palas: 100 arriba (fuera de la torta), 0 abajo (sobre la placa)
  alturaSp: number; // % pedido
  grietas: boolean; // la torta se agrietó (se secó por arriba antes de lavar)
  talon: number; // kg que las palas no pueden sacar (capa sobre la tela)
  vaciadoKg: number; // kg de producto que han salido por XV-210D
};

/** Cambio n.º 5. Centrífuga de cesta C-215 (apartado 14.3). El contenido de la cesta está en `recipientes["C-215"]`. */
export type CentrifugaC215 = {
  rpm: number; // SI-215
  sp: number; // consigna (SIC-215)
  retenido: Masa; // líquido en los poros de la torta de la cesta
  rasqueteoHasta: number | null; // fin del ciclo de la rasqueta en curso
  rasqueteoKg: number; // kg de la carga que se está rasqueteando
  cargaMaxLiquido: number; // L máximos en la cesta en la carga en curso
};

/** Cambio n.º 5. Envase en la báscula y envases cerrados (apartado 14.4). */
export type EnvaseCerrado = { n: number; envase: "bidon" | "bigbag"; neto: number; indicado: number; etiqueta: string; t: number; tProducto: number };
export type Envasado = {
  /** Envase en la báscula ahora (kg reales de producto dentro), o null. */
  enBascula: { envase: "bidon" | "bigbag"; kg: number; desde: number } | null;
  cerrados: EnvaseCerrado[];
  /** Todo el producto envasado y derramado (kg por componente), para el balance de materia. */
  m: Masa;
};

/** Cambio n.º 5. Muestras del secado: LOD (resultado a los 20 min) y la del producto para Calidad (sin resultado en el lote). */
export type MuestraSecado =
  | { que: "lod"; t: number; ready: number; lod: number }
  | { que: "qc"; t: number; ready: number; envase: number };

/**
 * Cambio n.º 2. Marcas y contadores que el motor necesita de un segundo a otro (interlocks con retardo, reposo,
 * consigna alcanzada…). La pantalla NO lo lee; puede cambiar sin aviso.
 */
export type Interno = {
  /** Si en el segundo anterior el recipiente estaba mezclado (agitado o recibiendo líquido). */
  mezclado: Record<"R-204" | "S-206", boolean>;
  /** Segundos seguidos que dura una condición con retardo (I-06, I-11, I-12, FAL-21x, PVH, condensador inundado…). */
  cont: Record<string, number>;
  /** La masa ya llegó a la consigna de TIC-204 (para no repetir la pausa). */
  enConsigna: boolean;
  /** Consigna de TIC-204 la última vez que se comprobó. */
  spAnterior: number;
  /** CO₂ que sale de la masa ahora, mol/s. */
  co2Ahora: number;
  /** El agitador funcionaba en el segundo anterior (para anotar los paros). */
  agitAntes: boolean;
  /** Ya ha entrado líquido en la bola S-206 en este lote. */
  bolaUsada: boolean;
  /** Entra líquido en la bola S-206 en este segundo. */
  entraBola: boolean;
  /** Cambio n.º 3. kg purgados de S-204 en la purga en curso (se anota al cerrar XV-204S). */
  purgaKg: number;
  /** Cambio n.º 3. kg de cristal compactado en el fondo del R-204 que la bomba no saca (lo arrastra el aclarado). */
  fondoCristal: number;
  /** Cambio n.º 3. Inicio de la nucleación espontánea en curso, o null. */
  nucleaDesde: number | null;
  /** Cambio n.º 3. Temperatura de masa al empezar la ventana de 10 min con que se mide la velocidad de la rampa. */
  ventana: { t: number; T: number } | null;
  /** Cambio n.º 3. Vapor que sale de golpe ahora (kg/h) por bajar la presión sin escalones. */
  flash: number;
};

/* ───────────────────────────── Estado completo ───────────────────────────── */

export type State = {
  version: 2;
  t: number; // s desde las 06:00 del primer turno
  tramo: TramoId;
  modo: ModoJuego;
  /** Destino de la suspensión que dice la hoja de este lote (decisión 12.4). Por defecto C-215. */
  destinoHoja: DestinoDescarga;

  // Para la pantalla: niveles y composición (se dibujan las fases a partir de aquí y de `fases`).
  recipientes: Record<RecipienteId, Recipiente>;
  fases: Record<"R-204" | "S-206", Fases>;

  /** Lo propio del reactor: gas de cabeza, camisa, agitador, cristalización. */
  r: {
    nN2: number; // mol en la cabeza
    nO2: number;
    nCO2: number;
    tj: number; // °C media de la camisa
    tjIn: number; // TI-204JE
    tjOut: number; // TI-204JS
    circ: number; // kg/s de circulación (FI-204J)
    pDisco: number; // bar g entre disco y válvula de seguridad
    discoRoto: boolean;
    psvAbierta: boolean;
    rpm: number;
    barrera: number; // % del depósito de barrera
    espuma: boolean;
    hirviendo: boolean;
    tv: number; // TI-204V
    cristal: {
      sembrado: number | null; // cuándo
      nucleacion: "no" | "siembra" | "espontanea";
      finos: number; // índice 0–1
      costra: number; // kg pegados a la pared
    };
    tcu: {
      medio: MedioFrio;
      cambiandoHasta: number | null; // fin del cambio de medio (3 min)
      u: number; // salida del rango partido, −100…+100
      iMasa: number; // integrales de los PI
      iJacket: number;
      jSpCalc: number; // consigna efectiva de camisa
      expansion: number; // % LI-204J
    };
    tmSensorCongelado: number | null;
    sinCorriente: boolean;
    sinAire: boolean;
    paroEmergencia: boolean;
  };

  /**
   * C-215 y FN-210: resumen para la pantalla. `listo` es su permisivo (P-6); `mTorta`, kg de cristal en la cesta o en el
   * filtro-secador; `liquido`, L de líquido libre (en la cesta, o sobre la torta). El detalle está en `fn` y `cf`.
   */
  receptores: Record<DestinoDescarga, { listo: boolean; mTorta: number; liquido: number }>;

  valvulas: Record<ValvulaId, Valvula>;
  /** Posición (%) de las reguladoras de los lazos, para la pantalla. */
  valvulasLazo: Record<ValvulaLazoId, number>;
  motores: Record<MotorId, Motor>;
  totales: Record<TotalizadorId, number>; // kg
  /** Caudal actual de cada línea en la unidad de LINEAS[id].unidad (L/min, kg/h, mol/s o kg/s). */
  caudales: Record<LineaId, number>;

  bIndicado: number; // FQ-205 (puede mentir con la avería caudalimetro)
  bAlimentado: number; // B que ha entrado de verdad
  mDescargado: number; // kg de suspensión enviados a C-215 o FN-210 (nombre de hoy, lo lee misiones)

  cronometros: Cronometro[];
  campo: AccionCampo[]; // cola de acciones de campo; la primera es la que está en curso

  trips: InterlockId[]; // interlocks disparados (primer aviso)
  alarms: Alarm[];
  faults: FaultState[];
  hist: Hist[];
  samples: Sample[];
  registros: Registros;
  /** Pausas automáticas pendientes (4.3). La pantalla las lee con `eventosPausa`. */
  pausas: EventoPausa[];
  /** Acciones y avisos del operador y del DCS, para la revisión (como hoy). */
  eventos: { t: number; texto: string }[];
  /** Registro de auditoría del DCS (audit trail): cada cambio, quién, antes y después. */
  auditoria: { t: number; quien: "operador" | "DCS"; que: string; antes: string; despues: string }[];
  inputs: Inputs;
  /** Cambio n.º 4. Última observación de cada mirilla (acción de campo «mirar»), o null si no se ha mirado. */
  observaciones: Record<Mirilla, { t: number; texto: string } | null>;
  /** Cambio n.º 2. Solo para el motor. */
  interno: Interno;
  /** Cambio n.º 5. Filtro-secador FN-210, centrífuga C-215, envasado y muestras del secado (apartado 14). */
  fn: SecadorFN;
  cf: CentrifugaC215;
  envasado: Envasado;
  muestrasSecado: MuestraSecado[];
};

/** Opciones de `newState`. */
export type NuevoLote = {
  averias?: Fault[];
  tramo?: TramoId;
  modo?: ModoJuego;
  destinoHoja?: DestinoDescarga;
};
