// Reactor R-204 v2: qué significa cada alarma e interlock y qué se hace (para la pantalla y la guía).
// Las 25 alarmas de v1 reutilizan sus textos (src/sim/reactor/ayudas.ts) salvo las que nombraban equipos de v1;
// las nuevas (3.13 y 14.4) y los interlocks I-01…I-14 se escriben aquí con los equipos de v2.
// Material didáctico sobre un equipo ficticio: en planta manda el procedimiento vigente (SOP).

import { AYUDA_ALARMA as AYUDA_V1, type Ayuda } from "../ayudas";
import { ALARMAS } from "./planta";
import type { InterlockId } from "./tipos";

export type { Ayuda };

const FIJAS: Record<string, Ayuda> = {
  LAHH: { significa: "Nivel del 90 %: el interlock I-04 cierra todas las entradas de líquido (XV-211…214, XV-205, XV-210A, XV-206R).", hacer: "Mira qué estabas cargando y cuánto (WQ-21x, FQ-205): hay más líquido del previsto. No reabras; avisa al jefe de turno." },
  PAHH: { significa: "Presión de 1,5 bar g: el interlock I-03 corta el calor, la dosificación de B, el nitrógeno y las cargas desde los HT.", hacer: "Busca la causa (vapor sin salida, CO₂ del bicarbonato, nitrógeno abierto). Comprueba el venteo y avisa." },
  OAH: { significa: "Más de un 2 % de oxígeno con disolvente dentro: la atmósfera no es inerte.", hacer: "No cargues disolvente (I-05 no deja abrir XV-211 ni XV-214). Repite la inertización y avisa." },
  ZA: { significa: "La válvula no llega a la posición que se le manda en 10 s (finales de carrera).", hacer: "Mira su faceplate: si no cierra, corta con la válvula manual de la línea en campo y avisa a mantenimiento." },
  "PAL-HT": { significa: "El tanque de cabeza está en vacío: no le entra nitrógeno al vaciarse.", hacer: "Cierra la carga y avisa: el regulador de la manta no abre. No abras el tanque a la atmósfera." },
  "FAL-HT": { significa: "Las válvulas de la carga están abiertas pero no pasa nada.", hacer: "Mira el peso del HT (¿vacío?), la HV de campo y la presión del reactor." },
  "WAP-HT": { significa: "Faltan pocos kilos para la cantidad objetivo de la carga. Es solo un aviso: no cierra nada.", hacer: "Prepárate para cerrar la XV de la carga mirando la báscula del HT." },
  "WAH-HT": { significa: "Se ha llegado a la cantidad objetivo. Es solo un aviso: la válvula sigue abierta.", hacer: "Cierra ya la XV de la carga y después la HV en campo. Si te pasas, anótalo: es un hallazgo." },
  "LAH-204I": { significa: "Hay 40 L de agua en la bola de cabeza S-204.", hacer: "Purga el agua a T-207 con XV-204S (o pon la purga en AUTO). A 60 L el agua vuelve al reactor." },
  "LAH-204R": { significa: "El receptor D-204 está al 85 %.", hacer: "Vigila: a 95 % el I-07 manda el condensado a reflujo. ¿Cabe lo que falta por destilar?" },
  "LAHH-204R": { significa: "D-204 al 95 %: I-07 cierra XV-204D y abre XV-204RF.", hacer: "Quita calor, avisa y vacía D-204 a T-209 con permiso." },
  "LAH-207": { significa: "T-207 (aguas de lavado) al 85 %.", hacer: "Comprueba que cabe lo que falta; a 95 % el I-08 cierra lo que lo llena." },
  "LAH-208": { significa: "T-208 (aguas madres) al 85 %.", hacer: "Comprueba que cabe lo que falta; a 95 % el I-08 para P-207." },
  "LAH-209": { significa: "T-209 al 85 %.", hacer: "Comprueba que cabe lo que falta; a 95 % el I-08 cierra XV-209 y para P-209." },
  "LAH-206": { significa: "La bola de fondo S-206 al 85 %.", hacer: "Frena o cierra la entrada (XV-206): a 95 % la cierra el I-08." },
  "LAHH-206": { significa: "S-206 al 95 %: el I-08 cierra XV-206.", hacer: "Termina de pasar lo que falte cuando haya sitio; mira la bola." },
  "AAL-206C": { significa: "Cae la conductividad en la salida de la bola: llega la interfase.", hacer: "Mira la bola y cierra XV-206F si ya pasa orgánica." },
  "LAH-215": { significa: "Hay más de 300 L de líquido en la cesta de C-215.", hacer: "Para P-207 y espera a que escurra: con mucho líquido la cesta se desequilibra y vibra." },
  CSS: { significa: "La masa hierve y ninguna válvula de condensado (XV-204RF, XV-204SP, XV-204D) está abierta.", hacer: "Abre la ruta que pida el paso; si no, quita calor. El condensador se inunda y deja de condensar." },
  "AAL-204C": { significa: "Cae la conductividad en la línea de fondo: llega la interfase.", hacer: "Mira SG-204F y cierra XV-204F al ver la orgánica." },
  "FAL-204J": { significa: "No circula el fluido de la camisa.", hacer: "Arranca la bomba de reserva P-204JB y avisa. El I-12 corta el vapor." },
  "LAL-204J": { significa: "Nivel bajo en el tanque de expansión de la camisa.", hacer: "Avisa a mantenimiento: puede haber una fuga de fluido térmico." },
  CHG: { significa: "La TCU está cambiando de medio de frío (3 min, con el frío al 30 %).", hacer: "Espera: es informativa." },
  ESP: { significa: "Espuma en el reactor (CO₂ del bicarbonato o ebullición de golpe al bajar el vacío).", hacer: "Frena: cierra la carga de bicarbonato o sube la consigna de vacío. LI-204 lee alto con espuma." },
  DTC: { significa: "La camisa va más lejos de la masa que el límite puesto en TIC-204 (15 °C en la cristalización).", hacer: "Comprueba el límite del TIC-204 y la rampa: con mucha diferencia el producto se pega a la pared." },
  AIR: { significa: "Sin aire de instrumentos: las válvulas automáticas van a su posición de fallo.", hacer: "Reconoce, comprueba posiciones y avisa. Al volver el aire nada se reabre solo." },
  PVH: { significa: "El vacío no llega a la consigna en 15 min.", hacer: "Mira P-206 y las fugas; no subas la camisa para compensar. Avisa." },
  "PAH-210": { significa: "El FN-210 pasa de 1,3 bar g: más de lo que pide la filtración.", hacer: "Cierra XV-210N y comprueba PCV-210. A 1,5 bar g el I-13 corta el N₂ y la entrada de suspensión; la PSV-210 abre a 2,0." },
  "PVH-210": { significa: "Con P-211 en marcha 15 min, el FN-210 sigue por encima de 100 mbar abs: entra aire o gas por algún sitio.", hacer: "No subas la camisa para compensar: rompe el vacío con N₂ (nunca con aire), avisa a mantenimiento y vigila AI-210." },
  "TAH-210": { significa: "El producto pasa de 55 °C en el FN-210, el máximo de la hoja.", hacer: "Baja la consigna de TIC-210 y avisa: el producto puede degradarse. Anótalo en incidencias." },
  "TDA-210": { significa: "Las dos sondas del producto del FN-210 se separan más de 3 °C.", hacer: "Fíate de la que está dentro de la torta (TI-210B en el eje si las palas están abajo); avisa a instrumentación. No descargues hasta saber la temperatura real." },
  "OAH-210": { significa: "Más de un 2 % de oxígeno en el FN-210 con tolueno dentro: la atmósfera no es inerte.", hacer: "No abras XV-214F (I-05); para la descarga y repite los ciclos de vacío y N₂. Si fue al romper el vacío, avisa: es un hallazgo crítico." },
  "IAH-210": { significa: "M-210 tira por encima de la intensidad nominal: las palas no pueden con la torta.", hacer: "Sube las palas (ZI-210) y avisa. Si ha disparado (I-14), no rearmes con las palas abajo." },
  "WAH-210E": { significa: "El bidón llega a 50 kg netos en WI-210E. Es un aviso: XV-210D sigue abierta.", hacer: "Cierra XV-210D, comprueba el peso y cierra y etiqueta el bidón antes de poner otro." },
  "SAH-215": { significa: "El filtrado de C-215 sale turbio, blanco: pasa cristal a las aguas madres.", hacer: "Para P-207 (no cargues más) y avisa: la tela de la cesta está rota o mal puesta." },
  ESD: { significa: "Paro de emergencia del R-204 (I-10).", hacer: "Todo queda seguro: sin entradas, sin calor, frío al máximo y agitación en marcha. Rearma solo con permiso." },
};

function plantilla(id: string): Ayuda | undefined {
  if (id.startsWith("ZA-")) return FIJAS.ZA;
  for (const p of ["PAL", "FAL", "WAP", "WAH"]) if (id.startsWith(p + "-")) return FIJAS[`${p}-HT`];
  return undefined;
}

/** Ayuda de cada alarma de `planta.ts` (las 25 de v1 y las de 3.13, con las plantillas por equipo ya expandidas). */
export const AYUDA_ALARMA_V2: Record<string, Ayuda> = Object.fromEntries(
  ALARMAS.map((a) => [a.id, FIJAS[a.id] ?? plantilla(a.id) ?? AYUDA_V1[a.id]]).filter(([, v]) => v !== undefined),
);

/** Qué hacer cuando dispara cada interlock. */
export const AYUDA_INTERLOCK_V2: Record<InterlockId, string> = {
  "I-01": "Averigua por qué se paró el agitador. Si el motor ha disparado, no lo rearmes sin permiso y avisa. Con M-204 a 90 rpm y la masa entre 68 y 75 °C, vuelve a abrir XV-205 y arrancar P-205.",
  "I-02": "Espera a que la masa baje de 80 °C; vuelve a la cascada y retoma la adición solo con la masa entre 68 y 75 °C. Avisa.",
  "I-03": "Se rearma cuando la presión baja de 1,5 bar g. Antes de volver a calentar o cargar, encuentra la causa.",
  "I-04": "Se rearma cuando el nivel baja del 90 %. No sigas cargando: comprueba cuánto has cargado.",
  "I-05": "Termina la inertización (oxígeno por debajo del 2 %) antes de abrir XV-211 o XV-214.",
  "I-06": "Es normal al vaciar: por debajo de 500 L el agitador no cubre el rodete. Si pasa con el reactor lleno, avisa.",
  "I-07": "D-204 está lleno: el condensado vuelve al reactor. Quita calor y vacía D-204 con permiso.",
  "I-08": "Un tanque de destino (o la bola S-206) está al 95 %: espera a que haya sitio antes de seguir.",
  "I-09": "HT-212 está lleno: el interlock ha cerrado XV-212A. Comprueba la cantidad objetivo de WQ-212A.",
  "I-10": "Paro de emergencia: busca la causa con el jefe de turno y rearma solo con permiso.",
  "I-11": "La bomba se ha quedado sin líquido en el origen y se ha parado: es normal al terminar un trasvase. Cierra su ruta.",
  "I-12": "Sin circulación en la camisa se corta el vapor: arranca la reserva P-204JB y avisa.",
  "I-13": "El FN-210 llegó a 1,5 bar g: el interlock cierra el N₂ y la entrada de suspensión. Ventea con XV-210V hasta 1,0 bar g y busca la causa (PCV-210).",
  "I-14": "M-210 disparó por sobreintensidad: sube las palas del todo antes de rearmar y avisa. Rearmar con las palas en la torta lo vuelve a disparar.",
};
