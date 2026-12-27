// Planta de vidrio (simulador v3): tipos del estado y de las acciones. El estado es un objeto plano, serializable
// con JSON (se guarda tal cual en localStorage). La pantalla no cambia el estado a mano: usa `actuar`.

/* ───────────────────────────── Materia ───────────────────────────── */

/** Componentes que se siguen por recipiente (kg). */
export type Componente =
  | "acetico" // ácido acético (disolvente y subproducto)
  | "agua"
  | "salicilicoS" // ácido salicílico sólido (sin disolver o precipitado)
  | "salicilico" // ácido salicílico disuelto
  | "anhidrido" // anhídrido acético sin reaccionar
  | "aas" // ácido acetilsalicílico disuelto
  | "aasS" // ácido acetilsalicílico cristalizado (suspensión o torta)
  | "aminofenolS" // 4-aminofenol sólido (lote de paracetamol)
  | "aminofenol" // 4-aminofenol disuelto
  | "pcm" // paracetamol disuelto
  | "pcmS"; // paracetamol cristalizado

export type Masa = Record<Componente, number>;

export const COMPONENTES: readonly Componente[] = [
  "acetico", "agua", "salicilicoS", "salicilico", "anhidrido", "aas", "aasS", "aminofenolS", "aminofenol", "pcm", "pcmS",
];

/** Componentes sólidos (no cuentan como líquido ni como disolvente). */
export const SOLIDOS: readonly Componente[] = ["salicilicoS", "aasS", "aminofenolS", "pcmS"];

/** Producto del lote: ácido acetilsalicílico (AAS) o paracetamol. */
export type ProductoId = "aas" | "paracetamol";

/* ───────────────────────────── Identificadores ───────────────────────────── */

export type RecipienteId = "R-501" | "HV-511" | "HV-512" | "D-524" | "T-541" | "FN-551" | "C-552";

export type ValvulaId =
  // Cabeza del reactor y cargas
  | "HV-501N" | "HV-501B" | "HV-531" | "HV-532" | "HV-503" | "HV-506"
  // Esferas de adición
  | "HV-511A" | "HV-511P" | "HV-511N" | "HV-511V" | "HV-511F"
  | "HV-512A" | "HV-512P" | "HV-512N" | "HV-512V" | "HV-512F" | "HV-512L"
  // Condensador y receptor
  | "HV-521" | "HV-522" | "HV-523" | "HV-524F"
  // Camisa del reactor
  | "HV-505S" | "HV-505Y" | "HV-505W" | "HV-505R" | "HV-505T" | "HV-505C" | "HV-505D" | "HV-505E" | "HV-505N"
  // Descarga del fondo
  | "HV-551" | "HV-552" | "HV-541"
  // Filtro-secador y centrífuga
  | "HV-551N" | "HV-551V" | "HV-551P" | "HV-551F" | "HV-551L" | "HV-551D" | "HV-552L";

export type ReguladoraId = "PCV-501" | "TV-501" | "FV-511";

export type Modo = "MAN" | "AUTO";

export type Destino = "FN-551" | "C-552";

export type PasoId =
  | "previas" | "inertizacion" | "cargaAcetico" | "cargaSolido" | "calentar" | "prepararHV511" | "adicion" | "postreaccion"
  | "ipc" | "destilacion" | "prepararHV512" | "antidisolvente" | "cristalizacion" | "prepararAislamiento" | "descarga"
  | "lavadoSecado" | "envasado" | "limpieza";

export type AveriaId =
  | "faltaVapor" | "purgador" | "aguaCaliente" | "vacioBomba" | "fugaN2" | "sondaCongelada" | "agitadorParado"
  | "fv511Pegada" | "sg523Empanado" | "poroVidrio" | "corte" | "laboratorio"
  | "fondoTaponado" | "telaColmatada" | "vibracionC552" | "vacioFN";

export type AlarmaId =
  | "TAH-501" | "TAHH-501" | "PAH-501" | "PAHH-501" | "PAH-501J" | "PSV-501J" | "TSA-501" | "TSAHH-501" | "JHA-501"
  | "OAH-501" | "FAL-521" | "TAH-521" | "LAH-524" | "LAHH-524" | "LAH-541" | "PAH-511" | "PSV-511" | "PAH-512"
  | "PSV-512" | "ESD-501" | "SAL-501" | "TDA-501" | "PAL-531" | "PAL-N2" | "PAL-VAP" | "CORTE" | "TAH-551" | "LAH-551";

export type Prioridad = "alta" | "media" | "baja";

export type Etiqueta = "Limpio" | "En uso" | "Sucio" | "Fuera de servicio";

/* ───────────────────────────── Estado ───────────────────────────── */

export type Recipiente = { m: Masa; T: number };

/** Gas de un recipiente: moles de N₂ y de O₂ (el vapor sale del equilibrio con el líquido). */
export type Gas = { nN2: number; nO2: number };

export type Valvula = { pos: number; obj: number };

export type Reguladora = {
  modo: Modo;
  /** Salida en manual (%). */
  salida: number;
  /** Consigna en automático: PCV-501 en bar g, TV-501 en °C de la masa, FV-511 en L/h. */
  consigna: number;
  /** Rampa de la consigna de TV-501 (°C/h; 0 = sin rampa). */
  rampa: number;
  /** Consigna que se está siguiendo (con la rampa). */
  consignaActiva: number;
  /** Posición real (%). */
  pos: number;
  /** Integral del regulador. */
  integral: number;
};

export type GasCamisa = "aire" | "vapor" | "n2";

export type Camisa = {
  agua: number; // L de agua o condensado dentro
  tAgua: number; // °C
  gas: GasCamisa; // qué ocupa el resto
  p: number; // bar g
  tMetal: number; // °C del acero
  vaporKgs: number; // kg/s de vapor que entra (último paso)
  aguaKgs: number; // kg/s de agua de torre que entra
  condensadoKgs: number; // kg/s que salen por el purgador
  q: number; // W que pasan a la masa (positivo = calienta)
};

export type FiltroSecador = {
  retenido: Masa; // líquido en los poros de la torta
  p: number; // bar a
  tj: number; // °C del agua de la camisa
  camisaOn: boolean;
  consignaCamisa: number; // °C
  palas: boolean; // girando
  palasAbajo: boolean;
  finos: boolean;
  qFiltrado: number; // L/s
  evaporado: number; // kg/s (último paso)
  descargado: number; // kg de producto que han salido al envasado
};

export type Centrifuga = {
  rpm: number;
  consigna: number;
  retenido: Masa;
  cargas: number; // cargas rasqueteadas al FN-551
  rasqueteoFin: number | null; // s en que termina el rasqueteo en curso
};

export type Muestra = {
  que: "ipc" | "lod";
  t: number;
  listo: number;
  /** Resultado: IPC en % de área de la materia prima sin reaccionar frente al producto; LOD en % de pérdida por secado. */
  valor: number;
};

export type AlarmaEstado = { activa: boolean; reconocida: boolean; desde: number | null; veces: number };

export type AveriaEstado = {
  id: AveriaId;
  estado: "pendiente" | "activa" | "resuelta";
  desde: number | null;
  aviso: number | null;
  respuesta: number | null;
  reparada: number | null; // s en que mantenimiento la deja resuelta (se fija al avisar)
  dato: number;
};

export type Tarea = { tipo: "saco" | "ibc" | "bidon" | "sembrar"; fin: number; kg?: number };

export type Evento = { t: number; texto: string; tipo: "info" | "alarma" | "aviso" | "enclavamiento" | "averia" };

export type Entrada = {
  valor: string;
  t: number;
  /** Lo que marcaba la planta al anotar, para comprobar la exactitud (ALCOA+). */
  real: number | string | null;
  /** Cuándo ocurrió lo que se anota, para comprobar que es contemporáneo. */
  cuando: number | null;
};

export type Hoja = {
  entradas: Record<string, Entrada>;
  firmas: Partial<Record<PasoId, number>>;
  verificaciones: Partial<Record<PasoId, number>>;
};

/** Registros de lo que pasó de verdad, para la hoja y la revisión de calidad. */
export type Registros = {
  // Entradas al lote (kg) para el balance
  entradaAcetico: number;
  entradaSalicilico: number;
  entradaAnhidrido: number; // kg de anhídrido acético aspirados a HV-511
  entradaAgua: number; // kg de agua purificada aspirados a HV-512
  entradaSemilla: number;
  // Salidas fuera de los recipientes (kg)
  salidaVenteo: number; // vapor que sale por venteos y bomba de vacío
  salidaRecuperado: number; // D-524 vaciado a disolvente recuperado
  salidaMuestras: number;
  // Hitos
  minPresionCiclos: number[]; // mbar abs del fondo de cada ciclo de inertización
  o2Final: number | null;
  ciclosPendiente: boolean;
  o2MaxBoca: number;
  sacos: number;
  iniCargaAcetico: number | null;
  finCargaAcetico: number | null;
  litrosAcetico: number;
  caudalMaxSinBuzo: number; // L/min con el tubo buzo sin cubrir
  hora60: number | null;
  presVaporMax: number;
  litrosHV511: number | null;
  iniAdicion: number | null;
  finAdicion: number | null;
  tMaxAdicion: number | null;
  tMinAdicion: number | null;
  anhidridoDosificado: number; // kg de anhídrido que entran al reactor desde HV-511
  iniPost: number | null;
  finPost: number | null;
  tiempoPost: number; // s de postreacción a 78 °C o más
  tPost: number | null;
  iniDestilacion: number | null;
  finDestilacion: number | null;
  destilado: number; // L que han entrado en D-524
  pMinDest: number | null; // mbar abs más bajos de la cabeza durante la destilación a vacío
  tMaxDest: number | null; // °C máximos de la masa durante la destilación
  volFinalDest: number | null;
  litrosAguaTurbidez: number | null;
  tMaxAgua: number | null; // °C máximos de la masa mientras entra la primera agua (antes de sembrar)
  anhidridoAlAgua: number | null; // kg de anhídrido que quedaban al empezar a entrar el agua
  siembra: { t: number; T: number; kg: number } | null;
  sobresaturacionMax: number;
  iniEnfriamiento: number | null;
  rampaMax: number; // °C/h medidos en tramos de 15 min
  hora30: number | null;
  finMantenimiento: number | null;
  destinoUsado: Destino | null;
  o2Aislamiento: number | null;
  iniDescarga: number | null;
  finDescarga: number | null;
  aguasMadres: number; // L a T-541 desde el filtro o la cesta
  lavadoKg: number;
  iniSecado: number | null;
  tProductoMax: number;
  lodFinal: number | null;
  envasadoKg: number;
  salicilicoEnvasado: number; // kg de ácido salicílico libre que han salido con el producto
  bidones: number;
  limpiezaL: number;
  reflujoLimpieza: number; // s
  inspeccionVidrio: "ok" | "poro" | null;
  // Seguridad
  choqueSOP: { t: number; lado: "A" | "B"; medio: number; pared: number; texto: string }[];
  choqueDisparo: { t: number; lado: "A" | "B"; medio: number; pared: number; texto: string }[];
  golpes: { t: number; texto: string }[];
  estatica: { t: number; texto: string }[];
  disparos: { t: number; id: string; texto: string }[];
  psvEsfera: { t: number; id: "HV-511" | "HV-512"; p: number }[];
  pMaxR: number; // bar g
  tMaxReaccion: number;
  aireConDisolvente: number; // veces que entró aire con disolvente dentro
  bocaSinBarrido: number; // s con la boca abierta sin barrido
  sinPinza: number; // s cargando sin pinza
  agitacionAltaCarga: number; // s
  agitacionAltaCrist: number; // s
  aguaRapidaCamisa: number; // veces
  perdidaCondensador: number; // kg de vapor sin condensar
  tiempoSinAguaCond: number; // s con vapor y sin agua en el condensador
};

export type OpcionesLote = {
  /** Destino de la suspensión que dice la hoja del lote. Por defecto FN-551. */
  destino?: Destino;
  /** Averías que pueden aparecer en este lote (cada una sale en su momento del proceso). */
  averias?: AveriaId[];
  /** Identificador del lote (texto). */
  lote?: string;
  /** Producto del lote. Por defecto, ácido acetilsalicílico (AAS). */
  producto?: ProductoId;
  /** Lote de examen: sin guía, sin pistas en la hoja y con nota al final. */
  examen?: boolean;
};

export type State = {
  version: 1;
  t: number; // s de planta desde las 06:00
  lote: string;
  /** Producto del lote (las partidas guardadas antes del paracetamol se leen como AAS). */
  producto: ProductoId;
  /** Lote de examen (sin guía ni pistas). Las partidas sin este campo son de práctica. */
  examen?: boolean;
  /** Práctica corta: el turno anterior (el operador automático) llevó el lote hasta `desde`; termina al firmar `hasta`. */
  practica?: { id: string; desde: PasoId; hasta: PasoId };
  destinoHoja: Destino;
  rec: Record<RecipienteId, Recipiente>;
  gasR: Gas; // cabeza del reactor, condensador y receptor
  gasEsfera: Record<"HV-511" | "HV-512", Gas>;
  gasFN: Gas;
  pColector: number; // bar a del colector de vacío
  camisa: Camisa;
  tPared: number; // °C de la pared del reactor (vidrio y acero)
  valvulas: Record<ValvulaId, Valvula>;
  reguladoras: Record<ReguladoraId, Reguladora>;
  agitador: { marcha: boolean; consigna: number; rpm: number };
  bombaVacio: boolean;
  boca: boolean; // boca de carga abierta
  pinzas: { ibc: boolean; anhidrido: boolean };
  ibcLitros: number; // L en el IBC conectado
  ibcUsados: number;
  anhidridoContenedor: number; // kg en el bidón de anhídrido acético
  fq503: number; // L del contador de carga de ácido acético
  sonda: "A" | "B";
  sondaCongelada: number | null;
  fn: FiltroSecador;
  cf: Centrifuga;
  envasado: { bidones: number[]; kg: number };
  muestras: Muestra[];
  alarmas: Record<AlarmaId, AlarmaEstado>;
  /** Enclavamientos disparados que hay que rearmar. */
  disparo: { choque: boolean; reaccion: boolean };
  vidrioPendiente: boolean; // pendiente de inspección del vidrio tras un choque térmico
  averias: AveriaEstado[];
  tareas: Tarea[];
  etiqueta: Etiqueta;
  caudales: Partial<Record<string, number>>;
  registros: Registros;
  hoja: Hoja;
  eventos: Evento[];
  /** Algo que conviene mirar ya (la pantalla puede pausar). Se borra al leerlo con `tomarPausa`. */
  pausa: { t: number; texto: string } | null;
  /** Marcas internas del motor (la pantalla no las usa). */
  interno: Record<string, number>;
};

/* ───────────────────────────── Acciones del operador ───────────────────────────── */

export type Accion =
  /** Abrir o cerrar una válvula manual de campo (0 cerrada … 100 abierta). */
  | { tipo: "valvula"; id: ValvulaId; abrir: number }
  /** Reguladora: modo, salida en manual (%), consigna en automático y rampa (solo TV-501, °C/h). */
  | { tipo: "reguladora"; id: ReguladoraId; modo?: Modo; salida?: number; consigna?: number; rampa?: number }
  | { tipo: "agitador"; marcha: boolean; rpm?: number }
  | { tipo: "bombaVacio"; marcha: boolean }
  | { tipo: "pinza"; id: "ibc" | "anhidrido"; conectada: boolean }
  | { tipo: "boca"; abrir: boolean }
  /** Cargar un saco de la materia prima sólida por la boca (tarda unos 2 min). */
  | { tipo: "cargarSaco" }
  | { tipo: "cambiarIBC" }
  | { tipo: "ponerACeroFQ503" }
  | { tipo: "sembrar"; kg: number }
  | { tipo: "muestra"; que: "ipc" | "lod" }
  | { tipo: "sonda"; usar: "A" | "B" }
  | { tipo: "centrifuga"; rpm: number }
  | { tipo: "rasquetear" }
  | { tipo: "palasFN"; giro: boolean; abajo: boolean }
  | { tipo: "camisaFN"; encendida: boolean; consigna?: number }
  | { tipo: "envasarBidon" }
  | { tipo: "inspeccionarVidrio" }
  | { tipo: "etiqueta"; valor: Etiqueta }
  | { tipo: "avisar"; a: "jefe" | "mantenimiento"; texto?: string }
  | { tipo: "rearmar" }
  | { tipo: "reconocer"; alarma?: AlarmaId }
  | { tipo: "anotar"; campo: string; valor: string }
  | { tipo: "firmar"; paso: PasoId }
  | { tipo: "verificar"; paso: PasoId };

export type Resultado = { ok: boolean; mensaje?: string };
