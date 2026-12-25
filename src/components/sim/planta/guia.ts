// Modo guiado de la planta de vidrio: para cada paso de la hoja, la lista ordenada de mandos que hay que tocar (o de lo
// que hay que esperar mirando un instrumento). Sigue el guion del operador automático (`src/sim/vidrio/operador.ts`)
// con las mismas condiciones, para que lo que señala la pantalla sea lo que de verdad hace avanzar el lote.
// Solo lee el estado: no actúa. El avance es monótono (lo guarda la pantalla): un mando que se abre y luego se cierra
// aparece dos veces, una con «abre» y otra con «cierra».

import { libreCesta, libreFN } from "@/sim/vidrio/aislamiento";
import { tCamisa } from "@/sim/vidrio/camisa";
import { fmt, sobresaturacion } from "@/sim/vidrio/materia";
import { pEsfera, pFN, pR, tMasaSonda, vol } from "@/sim/vidrio/nucleo";
import { P } from "@/sim/vidrio/parametros";
import { VERIFICACION } from "@/sim/vidrio/hoja";
import { ALARMAS } from "@/sim/vidrio/planta";
import { claves, producto } from "@/sim/vidrio/productos";
import type { PasoId, ReguladoraId, State, ValvulaId } from "@/sim/vidrio/tipos";

export type ItemGuia = {
  texto: string;
  /** Lo que hay que tocar o mirar: id de válvula, reguladora o equipo de la escena; «hoja» para la hoja; «alarmas». */
  objetivo: string;
  hecho: (s: State) => boolean;
  /** No hay que tocar nada: dejar pasar el tiempo mirando el instrumento. */
  espera?: boolean;
};

const ATM = P.pAtm;
const ob = (s: State, id: ValvulaId) => s.valvulas[id].obj;

const abre = (id: ValvulaId, texto: string, min = 1): ItemGuia => ({ texto, objetivo: id, hecho: (s) => ob(s, id) >= min });
const cierra = (id: ValvulaId, texto: string): ItemGuia => ({ texto, objetivo: id, hecho: (s) => ob(s, id) === 0 });
const espera = (texto: string, objetivo: string, hecho: (s: State) => boolean): ItemGuia => ({ texto, objetivo, hecho, espera: true });
const reg = (id: ReguladoraId, texto: string, hecho: (s: State) => boolean): ItemGuia => ({ texto, objetivo: id, hecho });
const auto = (id: ReguladoraId, s: State, min: number, max: number) => s.reguladoras[id].modo === "AUTO" && s.reguladoras[id].consigna >= min && s.reguladoras[id].consigna <= max;
const manCero = (id: ReguladoraId, s: State) => s.reguladoras[id].modo === "MAN" && s.reguladoras[id].salida <= 0.5;

function firma(paso: PasoId): ItemGuia {
  const v = VERIFICACION.includes(paso);
  return {
    texto: v
      ? "Anota en la hoja las casillas que faltan, firma el paso y pide la verificación del segundo operador."
      : "Anota en la hoja las casillas que faltan y firma el paso.",
    objetivo: "hoja",
    hecho: (s) => s.hoja.firmas[paso] !== undefined,
  };
}

/** Ciclos de vacío y N₂ del reactor hasta `pMax` (bar a). */
function ciclos(n: number, pMax: number, conBomba = true): ItemGuia[] {
  const out: ItemGuia[] = [];
  const barg = fmt(pMax - ATM, 2);
  if (conBomba) out.push({ texto: "Arranca la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => s.bombaVacio });
  for (let i = 1; i <= n; i++) {
    out.push(
      abre("HV-531", `Ciclo ${i} de ${n}: abre el vacío de la cabeza HV-531.`),
      espera(`Espera a que PI-501 baje de ${barg} bar g.`, "PI-501", (s) => pR(s) < pMax),
      cierra("HV-531", "Cierra HV-531: el vacío se queda dentro."),
      abre("HV-501N", "Rompe el vacío con nitrógeno: abre HV-501N."),
      espera("Espera a que PI-501 vuelva a la presión atmosférica (0,00 bar g).", "PI-501", (s) => pR(s) > 1.0),
      cierra("HV-501N", "Cierra HV-501N."),
    );
  }
  out.push({ texto: "Para la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => !s.bombaVacio });
  return out;
}

/** Vaciar la camisa: cerrar servicios, drenar y soplar con N₂. */
function vaciarCamisa(desde: "vapor" | "agua"): ItemGuia[] {
  const out: ItemGuia[] = [];
  if (desde === "vapor") {
    out.push(
      cierra("HV-505S", "Cierra el vapor a la camisa HV-505S."),
      reg("PCV-501", "Pon la reductora PCV-501 en manual al 0 %.", (s) => manCero("PCV-501", s)),
    );
  } else {
    out.push(
      cierra("HV-505W", "Cierra la ida de agua de torre HV-505W."),
      cierra("HV-505R", "Cierra el retorno del agua HV-505R."),
      reg("TV-501", "Pon la reguladora de agua TV-501 en manual al 0 %.", (s) => manCero("TV-501", s)),
    );
  }
  out.push(
    abre("HV-505E", "Abre el venteo de la camisa HV-505E."),
    abre("HV-505D", "Abre el drenaje de la camisa HV-505D."),
    espera("Espera a que se drene la camisa (LI-505J, unos 40 L que quedan en el fondo).", "camisa", (s) => s.camisa.agua <= P.residuoCamisa + 1 && s.camisa.p < 0.05),
    abre("HV-505N", "Sopla con N₂ lo que queda: abre HV-505N."),
    espera("Espera a que la camisa quede vacía (LI-505J a 0 L).", "camisa", (s) => s.camisa.agua < 1),
    cierra("HV-505N", "Cierra el soplado HV-505N."),
    cierra("HV-505D", "Cierra el drenaje HV-505D."),
  );
  return out;
}

function camisaAgua(consigna: number, manual?: number): ItemGuia[] {
  return [
    espera("Espera a que el acero de la camisa baje de 100 °C (TI-501J): el agua sobre acero caliente da golpe de ariete.", "camisa", (s) => tCamisa(s) < 100),
    abre("HV-505E", "Deja abierto el venteo de la camisa HV-505E: sale el aire al llenar."),
    abre("HV-505R", "Abre el retorno del agua HV-505R."),
    abre("HV-505W", "Abre la ida de agua de torre HV-505W."),
    manual !== undefined
      ? reg("TV-501", `TV-501 en manual al ${manual} %: la camisa se llena despacio.`, (s) => s.reguladoras["TV-501"].modo === "MAN" && s.reguladoras["TV-501"].salida > 0)
      : reg("TV-501", `TV-501 en automático con consigna ${consigna} °C.`, (s) => auto("TV-501", s, consigna - 1.5, consigna + 1.5)),
  ];
}

function camisaVapor(consigna: number): ItemGuia[] {
  return [
    abre("HV-505T", "Abre el purgador de la camisa HV-505T: el condensado tiene que salir."),
    reg("PCV-501", `Reductora PCV-501 en automático a ${String(consigna).replace(".", ",")} bar g.`, (s) => auto("PCV-501", s, consigna - 0.05, consigna + 0.05)),
    abre("HV-505S", "Abre el vapor a la camisa HV-505S."),
  ];
}

function llenarEsfera(id: "HV-511" | "HV-512", litros: number, que: string, hasta = `llénala hasta unos ${litros} L`): ItemGuia[] {
  const [A, Pv, N, V] = id === "HV-511" ? (["HV-511A", "HV-511P", "HV-511N", "HV-511V"] as const) : (["HV-512A", "HV-512P", "HV-512N", "HV-512V"] as const);
  return [
    cierra(V, `Cierra el venteo de la esfera ${V}.`),
    { texto: "Arranca la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => s.bombaVacio },
    abre(Pv, `Haz vacío en la esfera: abre ${Pv}.`),
    espera(`Espera a que ${id} tenga vacío (PI-${id.slice(3)} por debajo de −0,8 bar g).`, id, (s) => pEsfera(s, id) < 0.2),
    abre(A, `Abre la aspiración ${A}: entra ${que}.`),
    espera(`Mira la graduación de ${id}: ${hasta}.`, id, (s) => vol(s, id) >= litros - 1 || (id === "HV-511" && s.anhidridoContenedor <= 0.01)),
    cierra(A, `Cierra la aspiración ${A}.`),
    cierra(Pv, `Cierra el vacío ${Pv}.`),
    { texto: "Para la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => !s.bombaVacio },
    abre(N, `Rompe el vacío de la esfera con N₂: abre ${N} poco.`),
    espera(`Espera a que la esfera llegue a la presión atmosférica (PI-${id.slice(3)} a 0 bar g).`, id, (s) => pEsfera(s, id) >= ATM - 0.03),
    cierra(N, `Cierra ${N}: el vidrio no aguanta presión.`),
    abre(V, `Abre el venteo ${V} a la cabeza del reactor.`),
  ];
}

const tm = (s: State) => tMasaSonda(s);

/** Carga de sólido por la boca con barrido de N₂ (igual en los dos lotes; cambia el texto de los sacos). */
function guiaCargaSolido(textoSacos: string, sacos: number): ItemGuia[] {
  return [
    abre("HV-532", "Abre el venteo HV-532: la cabeza a presión atmosférica."),
    abre("HV-501B", "Abre el barrido de N₂ de la boca HV-501B (unos 30 %)."),
    { texto: "Abre la boca de carga.", objetivo: "boca", hecho: (s) => s.boca },
    cierra("HV-532", "Cierra el venteo HV-532: el N₂ sale por la boca."),
    { texto: "Agitador M-501 en marcha a 30 rpm o menos.", objetivo: "M-501", hecho: (s) => s.agitador.marcha && s.agitador.consigna <= 30 },
    { texto: textoSacos, objetivo: "boca", hecho: (s) => s.registros.sacos >= sacos },
    { texto: "Cierra la boca de carga.", objetivo: "boca", hecho: (s) => !s.boca },
    cierra("HV-501B", "Cierra el barrido HV-501B."),
    ...ciclos(3, 0.19),
    firma("cargaSolido"),
  ];
}

export const GUIA: Record<PasoId, ItemGuia[]> = {
  previas: [
    {
      texto: "Pulsa la mirilla de la tapa del reactor: enciende su luz, mira dentro (limpio y seco) y pulsa «Inspeccionar el vidrio».",
      objetivo: "mirilla",
      hecho: (s) => s.interno.inspeccionInicial !== undefined,
    },
    firma("previas"),
  ],
  inertizacion: [cierra("HV-532", "Comprueba que el venteo HV-532 está cerrado."), ...ciclos(3, 0.09), firma("inertizacion")],
  cargaAcetico: [
    { texto: "Conecta la pinza de tierra al PPV y pon a cero el contador FQ-503.", objetivo: "IBC", hecho: (s) => s.pinzas.ibc },
    { texto: "Arranca la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => s.bombaVacio || pR(s) < 0.22 },
    abre("HV-531", "Abre el vacío HV-531 para aspirar el ácido acético."),
    espera("Espera a unos −0,80 bar g en PI-501.", "PI-501", (s) => pR(s) < 0.2),
    cierra("HV-531", "Cierra HV-531."),
    { texto: "Para la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => !s.bombaVacio },
    abre("HV-503", "Abre HV-503 poco (25 %): despacio hasta cubrir el tubo buzo."),
    espera("Espera a tener 200 L en el reactor (LI-501): el tubo buzo queda cubierto.", "R-501", (s) => vol(s, "R-501") > P.tuboBuzo + 10),
    abre("HV-503", "Ahora abre HV-503 del todo.", 90),
    espera(`Carga hasta unos ${P.aceticoLote - 30} L en FQ-503 (si el PPV se vacía, cierra HV-503 y cámbialo).`, "IBC", (s) => s.fq503 >= P.aceticoLote - 30),
    { texto: "Cierra HV-503 casi del todo (20 %) para el final.", objetivo: "HV-503", hecho: (s) => ob(s, "HV-503") <= 30 || s.fq503 >= P.aceticoLote - 2 },
    espera(`Para justo en ${P.aceticoLote} L de FQ-503.`, "IBC", (s) => s.fq503 >= P.aceticoLote - 1.5),
    cierra("HV-503", "Cierra HV-503."),
    abre("HV-501N", "Rompe el vacío con N₂: abre HV-501N."),
    espera("Espera a la presión atmosférica en PI-501.", "PI-501", (s) => pR(s) >= ATM - 0.005),
    cierra("HV-501N", "Cierra HV-501N."),
    firma("cargaAcetico"),
  ],
  cargaSolido: guiaCargaSolido(`Carga los ${P.sacos} sacos de ácido salicílico (uno a uno, con EPI contra el polvo).`, P.sacos),
  calentar: [
    { texto: "Agitador M-501 a 60 rpm.", objetivo: "M-501", hecho: (s) => s.agitador.marcha && s.agitador.consigna >= 55 },
    abre("HV-521", "Abre el agua de torre al condensador HV-521."),
    abre("HV-532", "Abre el venteo HV-532 (la manta de N₂ con HV-501N un poco abierta)."),
    ...camisaVapor(1),
    espera("Espera a que la masa pase de 25 °C (TI-501).", "TI-501", (s) => tm(s) >= 25),
    reg("PCV-501", "Sube PCV-501 a 2 bar g.", (s) => auto("PCV-501", s, 1.95, 2.05)),
    espera("Espera a que la masa pase de 40 °C.", "TI-501", (s) => tm(s) >= 40),
    reg("PCV-501", "Sube PCV-501 a 3 bar g (el máximo de la SOP).", (s) => auto("PCV-501", s, 2.95, 3.05)),
    espera("Espera a que la masa pase de 50 °C.", "TI-501", (s) => tm(s) >= 50),
    reg("PCV-501", "Baja PCV-501 a 1 bar g: la inercia del acero sigue calentando.", (s) => auto("PCV-501", s, 0.95, 1.05)),
    espera("Espera a 60 °C en TI-501.", "TI-501", (s) => tm(s) >= 59.5),
    cierra("HV-505S", "Cierra el vapor HV-505S."),
    reg("PCV-501", "Pon PCV-501 en manual al 0 %.", (s) => manCero("PCV-501", s)),
    abre("HV-505E", "Abre el venteo de la camisa HV-505E: se va el vapor que queda."),
    espera("Mira por la mirilla, con la luz encendida: espera a que el ácido salicílico se disuelva (líquido claro, sin grumos en el fondo).", "mirilla", (s) => s.rec["R-501"].m.salicilicoS < 1),
    firma("calentar"),
  ],
  prepararHV511: [
    { texto: "Conecta la pinza de tierra al bidón de anhídrido acético.", objetivo: "ANH", hecho: (s) => s.pinzas.anhidrido },
    ...llenarEsfera("HV-511", 199, "el anhídrido acético", "aspira todo el bidón (unos 180 L)"),
    firma("prepararHV511"),
  ],
  adicion: [
    ...vaciarCamisa("vapor"),
    cierra("HV-505E", "Cierra el venteo de la camisa HV-505E…"),
    cierra("HV-505T", "…y el purgador HV-505T: con agua no hace falta."),
    ...camisaAgua(63),
    reg("FV-511", "Dosificadora FV-511 en automático a 165 L/h.", (s) => auto("FV-511", s, 120, 180)),
    abre("HV-511F", "Abre el bloqueo HV-511F: empieza la adición. Mira el goteo bajo la esfera."),
    espera("Dosifica mirando TI-501 (60–65 °C). Si pasa de 65 °C o baja de 60 °C, cierra FV-511. Espera a que HV-511 se vacíe.", "TI-501", (s) => s.registros.finAdicion !== null),
    cierra("HV-511F", "Cierra el bloqueo HV-511F."),
    reg("FV-511", "Pon FV-511 en manual al 0 %.", (s) => manCero("FV-511", s)),
    espera("Mantén 15 min a 60–65 °C para que reaccione lo que queda.", "TI-501", (s) => s.registros.finAdicion !== null && s.t >= s.registros.finAdicion + 15 * 60),
    firma("adicion"),
  ],
  postreaccion: [
    ...vaciarCamisa("agua"),
    cierra("HV-505E", "Cierra el venteo de la camisa HV-505E."),
    ...camisaVapor(0.5),
    espera("Espera a que la masa llegue a 79 °C (TI-501).", "TI-501", (s) => tm(s) >= 79),
    cierra("HV-505S", "Cierra el vapor HV-505S."),
    reg("PCV-501", "Pon PCV-501 en manual al 0 %.", (s) => manCero("PCV-501", s)),
    abre("HV-505E", "Abre el venteo de la camisa HV-505E: se va el vapor que queda."),
    espera("Mantén una hora a 78 °C o más mirando TI-501 (si baja de 78 °C, un toque de vapor).", "TI-501", (s) => s.registros.tiempoPost >= 61 * 60),
    firma("postreaccion"),
  ],
  ipc: [
    { texto: "Toma la muestra de IPC con el tomamuestras cerrado.", objetivo: "R-501", hecho: (s) => s.muestras.some((m) => m.que === "ipc") },
    espera("Espera al resultado del laboratorio con la masa caliente y agitada.", "R-501", (s) => s.muestras.some((m) => m.que === "ipc" && m.listo <= s.t)),
    firma("ipc"),
  ],
  destilacion: [
    cierra("HV-522", "Comprueba que el retorno HV-522 está cerrado."),
    abre("HV-523", "Abre HV-523: el condensado va al receptor D-524 por SG-523."),
    cierra("HV-501N", "Cierra la manta de N₂ HV-501N."),
    cierra("HV-532", "Cierra el venteo HV-532."),
    { texto: "Arranca la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => s.bombaVacio },
    abre("HV-531", "Abre el vacío HV-531: la cabeza baja hacia −0,86 bar g."),
    espera("Espera a que PI-501 baje de −0,71 bar g.", "PI-501", (s) => pR(s) < 0.3),
    cierra("HV-505E", "Cierra el venteo de la camisa HV-505E."),
    ...camisaVapor(1),
    espera("Destila 300 L mirando SG-523 y la graduación de D-524 (la masa hierve a unos 65–70 °C).", "D-524", (s) => s.registros.destilado >= 295),
    cierra("HV-505S", "Cierra el vapor HV-505S."),
    reg("PCV-501", "Pon PCV-501 en manual al 0 %.", (s) => manCero("PCV-501", s)),
    abre("HV-505E", "Abre el venteo de la camisa HV-505E."),
    cierra("HV-531", "Cierra el vacío HV-531."),
    { texto: "Para la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => !s.bombaVacio },
    espera("Espera a que deje de caer destilado por SG-523.", "SG-523", (s) => s.registros.finDestilacion !== null),
    cierra("HV-523", "Cierra HV-523."),
    abre("HV-501N", "Rompe el vacío con N₂: abre HV-501N."),
    espera("Espera a la presión atmosférica en PI-501.", "PI-501", (s) => pR(s) >= ATM - 0.005),
    cierra("HV-501N", "Cierra HV-501N."),
    abre("HV-532", "Abre el venteo HV-532."),
    abre("HV-524F", "Vacía D-524 a disolvente recuperado: abre HV-524F."),
    espera("Espera a que D-524 quede vacío.", "D-524", (s) => vol(s, "D-524") < 0.5),
    cierra("HV-524F", "Cierra HV-524F."),
    abre("HV-505D", "Drena el condensado de la camisa: abre HV-505D."),
    espera("Espera a que se drene la camisa.", "camisa", (s) => s.camisa.agua <= P.residuoCamisa + 1 && s.camisa.p < 0.05),
    abre("HV-505N", "Sopla con N₂: abre HV-505N."),
    espera("Espera a la camisa vacía.", "camisa", (s) => s.camisa.agua < 1),
    cierra("HV-505N", "Cierra HV-505N."),
    cierra("HV-505D", "Cierra HV-505D."),
    cierra("HV-505T", "Cierra el purgador HV-505T."),
    ...camisaAgua(54).slice(0, 4),
    reg("TV-501", "TV-501 en manual al 100 %: enfría a unos 55 °C.", (s) => s.reguladoras["TV-501"].modo === "MAN" && s.reguladoras["TV-501"].salida >= 90),
    espera("Espera a que la masa baje a 55 °C.", "TI-501", (s) => tm(s) <= 55.5),
    ...vaciarCamisa("agua"),
    cierra("HV-505E", "Cierra el venteo de la camisa HV-505E."),
    firma("destilacion"),
  ],
  prepararHV512: [...llenarEsfera("HV-512", 190, "agua purificada"), firma("prepararHV512")],
  antidisolvente: [
    { texto: "Agitador M-501 a 60 rpm.", objetivo: "M-501", hecho: (s) => s.agitador.marcha && s.agitador.consigna >= 55 && s.agitador.consigna <= 65 },
    espera("Espera a que la masa esté a unos 55 °C.", "TI-501", (s) => tm(s) <= 56),
    abre("HV-512F", "Abre HV-512F poco (unos 20 %): el agua cae despacio. Destruye el anhídrido que sobra y la masa se calienta unos grados: no pases de 62 °C."),
    espera("Mira por la mirilla, con la luz encendida: espera a la primera turbidez (el líquido se vela).", "mirilla", (s) => sobresaturacion(s.rec["R-501"].m, s.rec["R-501"].T) >= P.turbidez || s.rec["R-501"].m.aasS > 0.05),
    cierra("HV-512F", "Cierra HV-512F en cuanto veas la turbidez."),
    abre("HV-532", "Abre el venteo HV-532 para la presión atmosférica."),
    abre("HV-501B", "Abre el barrido de N₂ de la boca HV-501B."),
    { texto: "Abre la boca de carga.", objetivo: "boca", hecho: (s) => s.boca || s.registros.siembra !== null },
    { texto: "Echa la semilla: 1,5 kg de AAS.", objetivo: "boca", hecho: (s) => s.registros.siembra !== null },
    { texto: "Cierra la boca de carga.", objetivo: "boca", hecho: (s) => !s.boca },
    cierra("HV-501B", "Cierra el barrido HV-501B."),
    espera("Madura 30 min: el cristal crece sobre la semilla.", "R-501", (s) => s.registros.siembra !== null && s.t >= s.registros.siembra.t + 30 * 60),
    firma("antidisolvente"),
  ],
  cristalizacion: [
    abre("HV-512F", "Abre HV-512F poco (unos 17 %): sigue el agua al reactor."),
    espera("Espera a que se vacíe HV-512.", "HV-512", (s) => vol(s, "HV-512") < 1),
    cierra("HV-512F", "Cierra HV-512F."),
    ...llenarEsfera("HV-512", 190, "agua purificada"),
    ...camisaAgua(30, 3),
    abre("HV-512F", "Abre HV-512F poco otra vez: el resto del agua, en 60 min o más."),
    espera("Espera a que se vacíe HV-512.", "HV-512", (s) => vol(s, "HV-512") < 1),
    cierra("HV-512F", "Cierra HV-512F."),
    espera(`Espera a que se llene la camisa de agua (LI-505J, ${P.volCamisa} L).`, "camisa", (s) => s.camisa.agua >= P.volCamisa - 5),
    reg("TV-501", "TV-501 en automático: consigna 30 °C y rampa de 8 °C/h.", (s) => auto("TV-501", s, 29, 31) && s.reguladoras["TV-501"].rampa > 0 && s.reguladoras["TV-501"].rampa <= 10),
    espera("Enfría hasta 30 °C mirando TI-501 (al final va lento: solo es agua de torre).", "TI-501", (s) => s.registros.hora30 !== null),
    espera("Mantén 1 h a 30 °C o menos.", "TI-501", (s) => s.registros.finMantenimiento !== null && s.t >= s.registros.finMantenimiento),
    firma("cristalizacion"),
  ],
  prepararAislamiento: [
    { texto: "Arranca la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => s.bombaVacio },
    ...[1, 2].flatMap((i): ItemGuia[] => [
      abre("HV-551P", `Ciclo ${i} de 2: vacío en el FN-551 (HV-551P).`),
      espera("Espera a −0,82 bar g o menos en PI-551.", "FN-551", (s) => pFN(s) < 0.19),
      cierra("HV-551P", "Cierra HV-551P."),
      abre("HV-551N", "N₂ al FN-551: abre HV-551N."),
      espera("Espera a que PI-551 vuelva a la presión atmosférica (0,00 bar g).", "FN-551", (s) => pFN(s) >= ATM - 0.005),
      cierra("HV-551N", "Cierra HV-551N."),
    ]),
    { texto: "Para la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => !s.bombaVacio },
    { texto: "Si la hoja dice C-552: arráncala a 800 rpm.", objetivo: "C-552", hecho: (s) => s.destinoHoja !== "C-552" || s.cf.rpm >= 790 },
    firma("prepararAislamiento"),
  ],
  descarga: [
    { texto: "Agitador M-501 a 40 rpm: el cristal no se va al fondo.", objetivo: "M-501", hecho: (s) => s.agitador.marcha && s.agitador.consigna <= 45 },
    { texto: "FN-551: abre su venteo HV-551V y el filtrado HV-551F (con C-552, pasa al siguiente).", objetivo: "FN-551", hecho: (s) => s.destinoHoja === "C-552" || (ob(s, "HV-551V") > 0 && ob(s, "HV-551F") > 0) },
    cierra("HV-532", "Cierra el venteo del reactor HV-532."),
    abre("HV-501N", "Presuriza el reactor con N₂ (HV-501N) a unos 0,2 bar g."),
    espera("Espera a 0,2 bar g en la cabeza (PI-501).", "PI-501", (s) => pR(s) >= ATM + 0.18),
    { texto: "Abre la línea al destino de la hoja: HV-551 (FN-551) o HV-552 (C-552).", objetivo: "fondo", hecho: (s) => ob(s, s.destinoHoja === "FN-551" ? "HV-551" : "HV-552") > 0 },
    abre("HV-506", "Abre la válvula de fondo HV-506: sale la suspensión."),
    espera("Vacía el reactor (para el agitador por debajo de 60 L). Con C-552, para entre cargas de 180 kg.", "R-501", (s) => s.registros.finDescarga !== null),
    { texto: "Aclara el reactor con 100 L de agua de HV-512 (llénala, fondo cerrado, HV-512F y luego al destino).", objetivo: "HV-512", hecho: (s) => s.hoja.firmas.descarga !== undefined || (s.registros.finDescarga !== null && vol(s, "R-501") < 0.05 && (s.interno.aguaAlReactor ?? 0) > (s.producto === "paracetamol" ? 95 : 475)) },
    { texto: "FN-551: filtra las aguas madres con N₂ a 1 bar g (HV-551N y HV-551F) hasta que no quede líquido.", objetivo: "FN-551", hecho: (s) => s.destinoHoja === "C-552" || libreFN(s) < 0.5 },
    abre("HV-532", "Ventea el reactor: abre HV-532."),
    firma("descarga"),
  ],
  lavadoSecado: [
    { texto: "Lava la torta con 2 × 150 kg de agua de HV-512 por HV-512L (FN-551: HV-551L; C-552: HV-552L).", objetivo: "HV-512", hecho: (s) => s.registros.lavadoKg >= 290 },
    { texto: "FN-551: filtra el lavado y sopla con N₂ 30 min. C-552: escurre, baja a 100 rpm y rasquetea al FN-551.", objetivo: "FN-551", hecho: (s) => (s.destinoHoja === "FN-551" ? libreFN(s) < 0.5 : libreCesta(s) < 0.5 && s.cf.rasqueteoFin === null && s.rec["C-552"].m[claves(s).prS] <= 5) },
    { texto: "Seca: palas girando abajo, camisa del FN-551 a 60 °C, P-531 en marcha y HV-551P abierta.", objetivo: "FN-551", hecho: (s) => s.fn.camisaOn && ob(s, "HV-551P") > 0 && s.bombaVacio },
    espera("Seca hasta que el producto deje de evaporar (TI-551 sube). Producto ≤ 55 °C.", "FN-551", (s) => s.rec["FN-551"].T >= 49 && s.fn.evaporado < 1e-4),
    { texto: "Rompe el vacío con N₂ y toma la muestra de LOD.", objetivo: "FN-551", hecho: (s) => s.muestras.some((m) => m.que === "lod") },
    espera("Espera al resultado de LOD (0,5 % o menos).", "FN-551", (s) => s.muestras.some((m) => m.que === "lod" && m.listo <= s.t)),
    firma("lavadoSecado"),
  ],
  envasado: [
    { texto: "FN-551 a presión atmosférica: venteo HV-551V abierto y palas girando abajo.", objetivo: "FN-551", hecho: (s) => s.fn.palas && Math.abs(pFN(s) - ATM) < 0.05 },
    abre("HV-551D", "Abre la descarga de producto HV-551D."),
    { texto: "Llena bidones de 50 kg hasta vaciar el FN-551.", objetivo: "FN-551", hecho: (s) => s.rec["FN-551"].m[claves(s).prS] <= P.talonFN + 0.5 && !s.tareas.some((x) => x.tipo === "bidon") },
    cierra("HV-551D", "Cierra HV-551D."),
    firma("envasado"),
  ],
  limpieza: [
    cierra("HV-506", "Cierra la válvula de fondo HV-506 y las líneas del aislamiento."),
    { texto: "Carga 800 L de ácido acético desde el PPV (pinza, vacío, HV-503 despacio hasta el tubo buzo).", objetivo: "IBC", hecho: (s) => s.registros.limpiezaL >= 790 },
    { texto: "Calienta a reflujo (unos 118 °C): agitador, condensador, HV-522 abierta y vapor por escalones a 1, 2 y 3 bar g (cambia a 25 y 40 °C).", objetivo: "camisa", hecho: (s) => s.registros.reflujoLimpieza > 0 },
    espera("30 min de reflujo de limpieza.", "SG-522", (s) => s.registros.reflujoLimpieza >= 31 * 60),
    { texto: "Cierra el vapor, vacía la camisa, cierra HV-522 y manda el ácido acético a T-541 (HV-541 y HV-506).", objetivo: "HV-541", hecho: (s) => vol(s, "R-501") < 0.05 },
    { texto: "Enciende la luz de la mirilla e inspecciona el vidrio desde la vista de la mirilla (reactor vacío).", objetivo: "mirilla", hecho: (s) => s.registros.inspeccionVidrio !== null },
    { texto: "Pon la etiqueta del reactor («Limpio» o «Fuera de servicio»).", objetivo: "R-501", hecho: (s) => s.etiqueta === "Limpio" || s.etiqueta === "Fuera de servicio" },
    firma("limpieza"),
  ],
};

/** Carga de agua purificada desde la red por HV-503 (lote de paracetamol): sin PPV ni pinza, el agua no es inflamable. */
function cargaAgua(litros: number): ItemGuia[] {
  return [
    { texto: "Pon a cero el contador FQ-503 (el agua purificada viene de la red: no hay PPV ni pinza de tierra).", objetivo: "IBC", hecho: (s) => s.fq503 < 1 || vol(s, "R-501") > 1 },
    { texto: "Arranca la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => s.bombaVacio || pR(s) < 0.22 },
    abre("HV-531", "Abre el vacío HV-531 para aspirar el agua."),
    espera("Espera a unos −0,80 bar g en PI-501.", "PI-501", (s) => pR(s) < 0.2),
    cierra("HV-531", "Cierra HV-531."),
    { texto: "Para la bomba de vacío P-531.", objetivo: "P-531", hecho: (s) => !s.bombaVacio },
    abre("HV-503", "Abre HV-503 poco (25 %) hasta cubrir el tubo buzo: así se hace siempre."),
    espera("Espera a tener 200 L en el reactor (LI-501).", "R-501", (s) => vol(s, "R-501") > P.tuboBuzo + 10),
    abre("HV-503", "Ahora abre HV-503 del todo.", 90),
    espera(`Carga hasta unos ${litros - 30} L en FQ-503.`, "IBC", (s) => s.fq503 >= litros - 30),
    { texto: "Cierra HV-503 casi del todo (20 %) para el final.", objetivo: "HV-503", hecho: (s) => ob(s, "HV-503") <= 30 || s.fq503 >= litros - 2 },
    espera(`Para justo en ${litros} L de FQ-503.`, "IBC", (s) => s.fq503 >= litros - 1.5),
    cierra("HV-503", "Cierra HV-503."),
  ];
}

/** Lote de paracetamol: los pasos que cambian (los demás son los del AAS). No tiene destilación ni antidisolvente. */
const GUIA_PCM: Partial<Record<PasoId, ItemGuia[]>> = {
  cargaAcetico: [
    ...cargaAgua(800),
    abre("HV-501N", "Rompe el vacío con N₂: abre HV-501N."),
    espera("Espera a la presión atmosférica en PI-501.", "PI-501", (s) => pR(s) >= ATM - 0.005),
    cierra("HV-501N", "Cierra HV-501N."),
    firma("cargaAcetico"),
  ],
  cargaSolido: guiaCargaSolido("Carga los 8 sacos de 4-aminofenol (uno a uno, con mascarilla FFP3, guantes y gafas: es mutágeno de categoría 2, H341).", 8),
  calentar: [
    { texto: "Agitador M-501 a 60 rpm: el 4-aminofenol no se disuelve del todo, queda en suspensión.", objetivo: "M-501", hecho: (s) => s.agitador.marcha && s.agitador.consigna >= 55 },
    abre("HV-521", "Abre el agua de torre al condensador HV-521."),
    abre("HV-532", "Abre el venteo HV-532 (la manta de N₂ con HV-501N un poco abierta: el 4-aminofenol se oxida con el aire)."),
    ...camisaVapor(1),
    espera("Espera a que la masa pase de 25 °C (TI-501).", "TI-501", (s) => tm(s) >= 25),
    reg("PCV-501", "Sube PCV-501 a 2 bar g.", (s) => auto("PCV-501", s, 1.95, 2.05)),
    espera("Espera a que la masa pase de 40 °C.", "TI-501", (s) => tm(s) >= 40),
    reg("PCV-501", "Baja PCV-501 a 1 bar g: la inercia del acero sigue calentando.", (s) => auto("PCV-501", s, 0.95, 1.05)),
    espera("Espera a 50 °C en TI-501.", "TI-501", (s) => tm(s) >= 49.5),
    cierra("HV-505S", "Cierra el vapor HV-505S."),
    reg("PCV-501", "Pon PCV-501 en manual al 0 %.", (s) => manCero("PCV-501", s)),
    abre("HV-505E", "Abre el venteo de la camisa HV-505E: se va el vapor que queda."),
    firma("calentar"),
  ],
  prepararHV511: [
    { texto: "Conecta la pinza de tierra al bidón de anhídrido acético.", objetivo: "ANH", hecho: (s) => s.pinzas.anhidrido },
    ...llenarEsfera("HV-511", 199, "el anhídrido acético", "aspira todo el bidón (unos 190 L)"),
    firma("prepararHV511"),
  ],
  adicion: [
    ...vaciarCamisa("vapor"),
    cierra("HV-505E", "Cierra el venteo de la camisa HV-505E…"),
    cierra("HV-505T", "…y el purgador HV-505T: con agua no hace falta."),
    ...camisaAgua(55),
    reg("FV-511", "Dosificadora FV-511 en automático a 180 L/h.", (s) => auto("FV-511", s, 120, 200)),
    abre("HV-511F", "Abre el bloqueo HV-511F: empieza la adición. Mira el goteo bajo la esfera y la mirilla: la masa se vuelve blanca al cristalizar el paracetamol."),
    espera("Dosifica mirando TI-501 (55–60 °C). Si pasa de 60 °C, cierra FV-511. Espera a que HV-511 se vacíe.", "TI-501", (s) => s.registros.finAdicion !== null),
    cierra("HV-511F", "Cierra el bloqueo HV-511F."),
    reg("FV-511", "Pon FV-511 en manual al 0 %.", (s) => manCero("FV-511", s)),
    espera("Mantén 15 min a 55–60 °C para que reaccione lo que queda.", "TI-501", (s) => s.registros.finAdicion !== null && s.t >= s.registros.finAdicion + 15 * 60),
    firma("adicion"),
  ],
  postreaccion: [
    ...vaciarCamisa("agua"),
    cierra("HV-505E", "Cierra el venteo de la camisa HV-505E."),
    ...camisaVapor(0.5),
    espera("Espera a que la masa llegue a 56 °C (TI-501).", "TI-501", (s) => tm(s) >= 56),
    cierra("HV-505S", "Cierra el vapor HV-505S."),
    reg("PCV-501", "Pon PCV-501 en manual al 0 %.", (s) => manCero("PCV-501", s)),
    abre("HV-505E", "Abre el venteo de la camisa HV-505E: se va el vapor que queda."),
    espera("Mantén una hora a 55 °C o más mirando TI-501 (si baja de 55 °C, un toque de vapor).", "TI-501", (s) => s.registros.tiempoPost >= 61 * 60),
    firma("postreaccion"),
  ],
  cristalizacion: [
    ...vaciarCamisa("vapor"),
    cierra("HV-505T", "Cierra el purgador HV-505T: con agua no hace falta."),
    ...camisaAgua(30, 3),
    espera(`Espera a que se llene la camisa de agua (LI-505J, ${P.volCamisa} L).`, "camisa", (s) => s.camisa.agua >= P.volCamisa - 5),
    reg("TV-501", "TV-501 en automático: consigna 30 °C y rampa de 8 °C/h.", (s) => auto("TV-501", s, 29, 31) && s.reguladoras["TV-501"].rampa > 0 && s.reguladoras["TV-501"].rampa <= 10),
    espera("Enfría hasta 30 °C mirando TI-501: sale más paracetamol del agua.", "TI-501", (s) => s.registros.hora30 !== null),
    espera("Mantén 1 h a 30 °C o menos.", "TI-501", (s) => s.registros.finMantenimiento !== null && s.t >= s.registros.finMantenimiento),
    firma("cristalizacion"),
  ],
  limpieza: [
    cierra("HV-506", "Cierra la válvula de fondo HV-506 y las líneas del aislamiento."),
    { texto: "Carga 800 L de agua purificada por HV-503 (vacío y HV-503 despacio hasta el tubo buzo).", objetivo: "IBC", hecho: (s) => s.registros.limpiezaL >= 790 },
    { texto: "Calienta a reflujo (unos 100 °C): agitador, condensador, HV-522 abierta y vapor por escalones a 1, 2 y 3 bar g (cambia a 25 y 40 °C).", objetivo: "camisa", hecho: (s) => s.registros.reflujoLimpieza > 0 },
    espera("30 min de reflujo de limpieza.", "SG-522", (s) => s.registros.reflujoLimpieza >= 31 * 60),
    { texto: "Cierra el vapor, vacía la camisa, cierra HV-522 y manda el agua a T-541 (HV-541 y HV-506).", objetivo: "HV-541", hecho: (s) => vol(s, "R-501") < 0.05 },
    { texto: "Enciende la luz de la mirilla e inspecciona el vidrio desde la vista de la mirilla (reactor vacío).", objetivo: "mirilla", hecho: (s) => s.registros.inspeccionVidrio !== null },
    { texto: "Pon la etiqueta del reactor («Limpio» o «Fuera de servicio»).", objetivo: "R-501", hecho: (s) => s.etiqueta === "Limpio" || s.etiqueta === "Fuera de servicio" },
    firma("limpieza"),
  ],
};

/** La lista de mandos del paso para el lote en curso. */
export function guiaPaso(s: Pick<State, "producto">, paso: PasoId): ItemGuia[] {
  return (s.producto === "paracetamol" ? GUIA_PCM[paso] : undefined) ?? GUIA[paso];
}

/** Algo que corre prisa y va antes que el siguiente punto de la lista. */
export function urgente(s: State, paso: PasoId | null): ItemGuia | null {
  const al = ALARMAS.find((a) => s.alarmas[a.id].activa && !s.alarmas[a.id].reconocida && a.prio === "alta");
  if (al) return { texto: `Alarma ${al.id}: ${al.texto}. ${al.queHacer}`, objetivo: "alarmas", hecho: () => false };
  if (producto(s).liquido.recipiente !== null && (paso === "cargaAcetico" || paso === "limpieza") && s.ibcLitros < 15 && !s.tareas.some((x) => x.tipo === "ibc")) {
    if (ob(s, "HV-503") > 0) return { texto: "El PPV está vacío: cierra HV-503 antes de cambiarlo.", objetivo: "HV-503", hecho: () => false };
    if ((paso === "cargaAcetico" && s.fq503 < producto(s).liquido.litros - 10) || (paso === "limpieza" && s.registros.limpiezaL < 790)) return { texto: "Cambia el PPV por uno lleno.", objetivo: "IBC", hecho: () => false };
  }
  if (paso === "destilacion" && vol(s, "D-524") > 400 && ob(s, "HV-524F") === 0) return { texto: "D-524 pasa de 400 L: vacíalo a disolvente recuperado (abre HV-524F).", objetivo: "HV-524F", hecho: () => false };
  if (paso === "destilacion" && vol(s, "D-524") < 5 && ob(s, "HV-524F") > 0 && s.registros.finDestilacion === null) return { texto: "D-524 ya está vacío: cierra HV-524F.", objetivo: "HV-524F", hecho: () => false };
  const tMax = producto(s).adicion.tMax;
  if (paso === "adicion" && s.registros.iniAdicion !== null && s.registros.finAdicion === null && tm(s) > tMax && ob(s, "HV-511F") > 0 && s.reguladoras["FV-511"].pos > 1)
    return { texto: `La masa pasa de ${tMax} °C: cierra FV-511 (manual al 0 %) hasta que baje.`, objetivo: "FV-511", hecho: () => false };
  return null;
}

/** Avanza el índice mientras el punto en curso esté hecho (nunca retrocede). */
export function avanzarGuia(s: State, paso: PasoId, idx: number): number {
  const lista = guiaPaso(s, paso);
  let i = Math.max(0, idx);
  while (i < lista.length - 1 && lista[i].hecho(s)) i++;
  return i;
}
