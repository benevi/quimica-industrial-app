// Reactor R-204 v2: guía de averías (docs/plan/reactor-v2.md, apartado 7). Las 13 de v1 se reutilizan tal cual
// (src/sim/reactor/guia.ts; cuando la v1 se congele en v1/, cambiar la ruta del import) y se añaden las 8 nuevas.
// Material didáctico sobre un equipo ficticio: en planta manda el procedimiento vigente (SOP).

import { GUIA as GUIA_V1, type Guia } from "../guia";
import type { Fault } from "./tipos";

export type { Guia };

const L = {
  fluidos: { slug: "fluidos-a-fondo", titulo: "Fluidos a fondo" },
  inert: { slug: "inertizacion-a-fondo", titulo: "Inertización a fondo" },
  gases: { slug: "gases-de-planta-a-fondo", titulo: "Nitrógeno, aire comprimido y vacío a fondo" },
  extr: { slug: "extraccion-a-fondo", titulo: "Extracción líquido-líquido a fondo" },
  instr: { slug: "instrumentos-a-fondo", titulo: "Instrumentos de medida a fondo" },
  dest: { slug: "destilacion-a-fondo", titulo: "Destilación a fondo" },
  calor: { slug: "calor-y-frio-a-fondo", titulo: "Intercambio de calor y frío a fondo" },
  bombas: { slug: "bombas-a-fondo", titulo: "Bombas a fondo" },
  alarmas: { slug: "alarmas-y-seguridad-a-fondo", titulo: "Alarmas, enclavamientos y sistemas de seguridad a fondo" },
  hoja: { slug: "hoja-de-produccion-a-fondo", titulo: "La hoja de producción a fondo" },
  desv: { slug: "desviaciones-y-capa-a-fondo", titulo: "Desviaciones y CAPA a fondo" },
};

const NUEVAS: Record<Exclude<Fault, keyof typeof GUIA_V1>, Guia> = {
  htValvula: {
    titulo: "XV-211 no cierra",
    sintomas: ["Mandas cerrar XV-211 y su estado se queda en «cerrando» y luego «discrepancia» (ZA-XV-211).", "WQ-211 sigue subiendo después de los 2610 kg, a menos ritmo."],
    pistas: ["Mira los finales de carrera de XV-211 en su faceplate.", "Si la automática no cierra, ¿qué otra válvula hay en la misma línea que puedas cerrar tú?"],
    clave: "cerrar HV-211 en campo, avisar y anotar los kilos reales",
    pasos: ["Cierra HV-211 en campo: corta la carga aunque XV-211 siga abierta.", "Avisa al jefe de turno y a mantenimiento.", "Anota en la hoja los kilos reales (WQ-211) y en incidencias lo que pasó; si pasan de 2620 kg, es una desviación."],
    porque: "Una válvula que no cierra sigue cargando disolvente: el exceso cambia la proporción de la carga y puede llenar el reactor.",
    enPlanta: "La válvula manual de campo es la segunda barrera de la línea. La discrepancia de posición avisa de que el actuador o el vástago no responden.",
    lecciones: [L.fluidos, L.instr, L.hoja],
  },
  htN2: {
    titulo: "El regulador de N₂ de HT-211 no abre",
    sintomas: ["El caudal de carga cae sin tocar nada.", "PI-211 marca vacío y salta PAL-211."],
    pistas: ["Compara el caudal con lo que esperas por la altura del HT.", "Un tanque que se vacía tiene que respirar: ¿por dónde le entra el gas?"],
    clave: "cerrar XV-211 y avisar, sin abrir el HT a la atmósfera",
    pasos: ["Cierra XV-211 y HV-211.", "Avisa a mantenimiento: el regulador de la manta de nitrógeno no abre.", "No abras el HT a la atmósfera para que respire: entraría aire en un tanque de disolvente."],
    porque: "Al bajar el líquido, el gas de cabeza del HT se expande (Boyle) y la presión cae hasta que la columna ya no empuja.",
    enPlanta: "Cada depósito tiene que saber por dónde respira; con manta de nitrógeno, por su regulador.",
    lecciones: [L.fluidos, L.inert, L.gases],
  },
  emulsion: {
    titulo: "Emulsión en el lavado 1",
    sintomas: ["A los 30 min de reposo la interfase sigue turbia en SG-204.", "La capa intermedia es gruesa y la conductividad baja despacio."],
    pistas: ["Mira la mirilla del reactor antes de abrir el fondo.", "Si las fases no se separan, ¿qué ganas con esperar?"],
    clave: "esperar sin forzar, avisar y mandar la capa intermedia con la acuosa",
    pasos: ["Avisa al jefe de turno.", "Espera más reposo (la hoja admite hasta 60 min); no agites ni fuerces.", "Decanta mirando SG-204F: la capa intermedia va con la acuosa.", "Anótalo en incidencias."],
    porque: "Con una emulsión, decantar deprisa manda orgánica con producto a T-207 o deja agua en el reactor.",
    enPlanta: "Las emulsiones se rompen con tiempo; a veces con sal o temperatura, siempre según el procedimiento.",
    lecciones: [L.extr],
  },
  conductimetro: {
    titulo: "El conductímetro AI-204C se queda alto",
    sintomas: ["La conductividad no baja aunque SG-204F ya muestra orgánica amarilla."],
    pistas: ["Compara AI-204C con la mirilla de línea.", "¿Cuántos kilos esperabas que fueran a T-207?"],
    clave: "cortar por la mirilla y por los kilos esperados, y avisar a instrumentación",
    pasos: ["Cierra XV-204F al ver la orgánica en SG-204F, aunque no salte AAL-204C.", "Compara los kilos de T-207 con los esperados.", "Avisa a instrumentación."],
    porque: "Ningún sensor sustituye a mirar: un conductímetro sucio o averiado no ve el cambio de fase.",
    enPlanta: "La mirilla y los kilos esperados son la comprobación independiente del instrumento.",
    lecciones: [L.extr, L.instr],
  },
  receptor: {
    titulo: "D-204 no se vació en el lote anterior",
    sintomas: ["LAH-204R salta antes de tiempo en la concentración (o I-07)."],
    pistas: ["¿Qué leíste en LI-204R en las comprobaciones previas?", "Si el receptor ya tenía 600 L, ¿cuántos caben ahora?"],
    clave: "pasar a reflujo, parar el calor y avisar",
    pasos: ["Abre XV-204RF y cierra XV-204D: el condensado vuelve al reactor.", "Baja la consigna de TIC-204 (sin calor).", "Avisa; vacía D-204 a T-209 con permiso y anota lo que pasó."],
    porque: "Un receptor lleno no admite destilado: el condensado no tiene salida.",
    enPlanta: "Las comprobaciones previas existen para esto: si anotaste «0 %» sin mirarlo, es un dato inexacto.",
    lecciones: [L.dest, L.hoja],
  },
  bombaCamisa: {
    titulo: "Dispara la bomba de la camisa P-204J",
    sintomas: ["FI-204J a 0, FAL-204J; I-12 corta el vapor; TI-204JE y TI-204JS se separan."],
    pistas: ["Mira el faceplate de la TCU.", "La TCU tiene una bomba de reserva."],
    clave: "arrancar la reserva P-204JB y avisar",
    pasos: ["Arranca P-204JB.", "Comprueba que vuelve la circulación y que I-12 se rearma.", "Avisa a mantenimiento."],
    porque: "Sin circulación el fluido térmico no lleva calor ni frío a la camisa.",
    enPlanta: "Las bombas críticas llevan reserva; el cambio se hace según el procedimiento.",
    lecciones: [L.calor, L.bombas],
  },
  vacioBomba: {
    titulo: "La bomba de vacío pierde el anillo líquido",
    sintomas: ["La presión sube aunque PV-204P esté abierta; PVH; sale menos destilado."],
    pistas: ["Compara la presión con la consigna del PIC-204.", "Si el vacío no llega, ¿qué pasa con la temperatura de ebullición?"],
    clave: "quitar calor (bajar TIC-204) y avisar",
    pasos: ["Baja la consigna de TIC-204: no subas la camisa para compensar.", "Avisa a mantenimiento."],
    porque: "Con peor vacío la masa hierve más caliente: subir la camisa calentaría el producto por encima de 75 °C.",
    enPlanta: "La bomba de anillo líquido necesita su líquido de cierre.",
    lecciones: [L.dest, L.gases],
  },
  aire: {
    titulo: "Falta el aire de instrumentos",
    sintomas: ["AIR; todas las válvulas automáticas van a su posición de fallo; los totalizadores paran."],
    pistas: ["Mira PI-AI.", "Cuando vuelva el aire, ¿se reabre algo solo?"],
    clave: "reconocer, comprobar posiciones y avisar; al volver el aire, reabrir en orden",
    pasos: ["Reconoce la alarma y comprueba que cada válvula está en su posición de fallo.", "Avisa.", "Al volver el aire nada se reabre solo: reabre en el orden del paso."],
    porque: "Las válvulas están diseñadas para ir a la posición segura sin aire.",
    enPlanta: "Por eso cada válvula tiene su posición de fallo, cerrada o abierta.",
    lecciones: [L.gases, L.alarmas],
  },
};

export const GUIA_V2: Record<Fault, Guia> = { ...GUIA_V1, ...NUEVAS };
