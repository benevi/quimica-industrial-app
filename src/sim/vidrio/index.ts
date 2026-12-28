/**
 * Planta de vidrio (simulador v3): API pública del motor. Especificación en `docs/plan/reactor-vidrio.md`; modelo y origen
 * de cada número en `docs/simulador-vidrio.md`. Proceso, producto, equipos y límites son ficticios (en planta manda
 * siempre el procedimiento vigente, SOP).
 *
 * Reglas para la pantalla:
 * - El estado (`State`) es un objeto plano que se puede pasar a JSON tal cual (se guarda con `guardado.ts`).
 * - La pantalla no cambia el estado a mano: usa `actuar` (acciones del operador) y `avanzar` (pasa el tiempo).
 * - `avanzar` y `actuar` son puras: devuelven un estado nuevo y no tocan el que reciben. Para ir más deprisa (bucles de
 *   pruebas, aceleración alta) están `avanzarEn` y `actuarEn`, que cambian el estado que reciben.
 * - Todo es determinista: el mismo lote con las mismas acciones a los mismos tiempos da exactamente lo mismo.
 * - El tiempo de planta va en segundos desde las 06:00 (`s.t`); el modelo avanza en pasos de 1 s.
 *
 * @example
 * let s = nuevoLote({ destino: "FN-551" });
 * s = actuar(s, { tipo: "inspeccionarVidrio" }).s;
 * s = avanzar(s, 60); // 1 min de planta
 * const ti = lecturas(s)["TI-501"].valor;
 */

export type {
  Accion, AlarmaId, AveriaId, Componente, Destino, Etiqueta, Masa, OpcionesLote, PasoId, Prioridad, ProductoId, RecipienteId,
  ReguladoraId, Resultado, State, ValvulaId,
} from "./tipos";

/* ── Lote y tiempo ── */

export {
  /**
   * Empieza un lote nuevo (paso 1): reactor limpio, vacío y con aire a la temperatura de la nave, todas las válvulas
   * cerradas. `opciones.destino` es el destino que pide la hoja (FN-551 o C-552); `opciones.averias`, las averías que
   * pueden aparecer (cada una sale en su momento del proceso).
   */
  nuevoLote,
  /**
   * Pasa `segundos` de planta sobre una copia del estado y la devuelve. Por dentro da pasos de 1 s (subpasos), así que
   * a ×300 basta llamarla una vez por segundo real con 300.
   */
  avanzar,
  /**
   * Aplica una acción del operador sobre una copia: devuelve `{ s, resultado }`. Si un enclavamiento o una regla no
   * deja hacerla, `resultado.ok` es false y `resultado.mensaje` explica por qué (y el estado no cambia en lo que importa).
   */
  actuar,
  /** Como `avanzar`, pero cambia el estado que recibe. Con `pararEnPausa` se detiene cuando hay algo que mirar. */
  avanzarEn,
  /** Como `actuar`, pero cambia el estado que recibe y devuelve solo el resultado. */
  actuarEn,
  /** Copia profunda del estado. */
  clonar,
  /** Devuelve (y borra) lo último que conviene mirar ya: alarma alta, avería, resultado del laboratorio, golpe de ariete. */
  tomarPausa,
} from "./motor";

/* ── Lo que ve la pantalla ── */

export {
  /** Todos los instrumentos por tag (TI-501, PI-501, LI-524…): valor, unidad, decimales y prioridad de su alarma. */
  lecturas,
  /**
   * Qué lleva cada línea en el último segundo y cuánto. En los tubos de vidrio SG-522 y SG-523 y en la caída desde las
   * esferas, `aspecto` dice lo que se ve: "nada", "gotas" o "chorro" (SG-523 sale "empañado" con su avería).
   */
  flujos,
  /** Nivel, kilos, sólido, temperatura y aspecto (transparente, turbidez incipiente, suspensión, torta) de cada recipiente. */
  niveles,
  /** Alarmas activas, primero las de prioridad alta, con su texto y qué hacer. */
  alarmas,
} from "./motor";
export type { AlarmaVista, Flujo, Lectura, Nivel } from "./motor";

/* ── Pasos de la hoja y guía ── */

export {
  /** Paso en el que está el lote: el primero de los 18 que no está firmado (null si el lote está cerrado). */
  pasoActual,
  /** Los 18 pasos con «qué hacer», «por qué», equipos que se tocan y lección del Aula. */
  PASOS,
  PASO_IDS,
  /** Los 16 pasos del lote de paracetamol (sin destilación ni antidisolvente). */
  PASOS_PCM,
  /** Pasos de la hoja de un lote (por producto o por estado). */
  pasosDe,
  infoPaso,
} from "./pasos";

/* ── Productos ── */

export {
  /** Los dos lotes: ácido acetilsalicílico (AAS) y paracetamol. */
  PRODUCTOS,
  claves,
  producto,
  /** Rendimiento teórico del lote (kg de producto). */
  teorico,
} from "./productos";
export type { Producto } from "./productos";
export type { Paso } from "./pasos";

/* ── Hoja de producción y revisión de calidad ── */

export {
  /** Casillas de la hoja (18 pasos): especificación, dónde se lee y cómo se comprueba. */
  CAMPOS,
  camposDe,
  /** Casillas de la hoja de un lote. */
  camposLote,
  /** Pasos que verifica un segundo operador. */
  VERIFICACION,
  /** Rendimiento teórico (kg de AAS). */
  TEORICO,
  /** Lo que anotaría un operador cuidadoso ahora en una casilla (ayuda para la pantalla y las pruebas). */
  valorParaAnotar,
  fueraDeSpec,
  /** Si lo anotado no cuadra con lo que marcaba la planta (sin dar el valor): para avisar en el modo guiado. */
  discrepancia,
  /**
   * Revisión de calidad del lote: hallazgos críticos, mayores y menores (seguridad del vidrio, proceso, balance, averías
   * y ALCOA+), veredicto y resumen. Anotar, firmar y verificar se hacen con `actuar` (acciones "anotar", "firmar" y
   * "verificar"), que guardan la hora y lo que marcaba la planta.
   */
  revisar,
  /** Cierre del balance de materia (%): lo que hay más lo que ha salido frente a lo que ha entrado. */
  cierreBalance,
  salicilicoProducto,
  entradas,
  encontrado,
} from "./hoja";
export type { Area, Campo, Gravedad, Hallazgo } from "./hoja";

/* ── Datos fijos de la planta ── */

export {
  /** Equipos con su nombre y para qué sirven. */
  EQUIPOS,
  /** Válvulas manuales y reguladoras con su nombre, su equipo y para qué sirven. */
  VALVULAS,
  ALARMAS,
  LINEAS,
  RECIPIENTES,
} from "./planta";
export type { Equipo, InfoAlarma, InfoValvula, LineaId } from "./planta";
export { AVERIAS, averiasDe, cuandoAveria, infoAveria } from "./averias";
export type { InfoAveria } from "./averias";
export { ENCLAVAMIENTOS } from "./seguridad";
export { AREAS, REFERENCIA, calificacion, notaAreas, notaLote, tiempos } from "./nota";
export type { Nota, NotaArea, TiempoPaso } from "./nota";
export { P as PARAMETROS } from "./parametros";

/* ── Guardado ── */

export { CLAVE_VIDRIO, borrarPartida, deserializar, guardarPartida, leerPartida, serializar } from "./guardado";
export type { PartidaVidrio } from "./guardado";
