// Planta de vidrio (simulador v3): las 12 averías del plan (apartado 4) y 4 más de la segunda mitad del lote
// (descarga, filtración, centrífuga y secado; diciembre de 2026). Cada una aparece en su momento del lote si se eligió
// al empezar; el operador la detecta por las lecturas y las alarmas, avisa y hace lo que pide la situación;
// mantenimiento la deja resuelta un tiempo después del aviso (VE).

import { abierta, ap, nuevoEvento, pausar, pFN, vol } from "./nucleo";
import { P } from "./parametros";
import { PASOS, pasoActual, pasosDe } from "./pasos";
import { producto } from "./productos";
import type { AveriaId, AveriaEstado, Destino, ProductoId, State } from "./tipos";

export type InfoAveria = {
  id: AveriaId;
  titulo: string;
  /** Cuándo aparece. */
  cuando: string;
  /** Cómo se nota. */
  sintoma: string;
  /** Qué hay que hacer (lo que cuenta como respuesta, además de avisar). */
  clave: string;
  /** Minutos que tarda mantenimiento desde el aviso (VE). */
  reparacion: number;
  /** Si hace falta avisar a alguien. */
  avisar: boolean;
  /** Lotes en los que puede salir (por defecto, los dos). */
  productos?: readonly ProductoId[];
  /** Destinos de la descarga con los que puede salir (por defecto, los dos). */
  destinos?: readonly Destino[];
};

export const AVERIAS: readonly InfoAveria[] = [
  { id: "faltaVapor", titulo: "Falta de vapor", cuando: "Al calentar (paso 5).", sintoma: "PI-VAP baja a 0,3 bar g y la masa apenas se calienta (PAL-VAP).", clave: "avisar al jefe de turno y no forzar el bypass", reparacion: 30, avisar: true },
  { id: "purgador", titulo: "Purgador atascado", cuando: "Al calentar con vapor en la postreacción (paso 8).", sintoma: "El condensado se queda en la camisa: TI-501J baja, la masa deja de calentarse y no sale nada por el purgador.", clave: "abrir un poco el bypass del purgador HV-505C", reparacion: 45, avisar: true },
  { id: "aguaCaliente", titulo: "Agua de torre caliente", cuando: "Al enfriar en la cristalización (paso 13).", sintoma: "TI-CW sube a 33 °C: la masa deja de bajar antes de 30 °C.", clave: "avisar y esperar con la masa agitada; no dar por buena la temperatura final", reparacion: 60, avisar: true },
  { id: "vacioBomba", titulo: "La bomba de vacío no llega", cuando: "En la inertización (paso 2).", sintoma: "PI-531 se queda en unos −0,7 bar g (PAL-531).", clave: "avisar a mantenimiento y no contar ciclos que no bajen de −0,90 bar g", reparacion: 30, avisar: true },
  { id: "fugaN2", titulo: "Presión baja de nitrógeno", cuando: "Al reinertizar tras la carga de sólido (paso 4).", sintoma: "PI-N2 baja a 0,8 bar g (PAL-N2): los ciclos tardan mucho.", clave: "avisar y no abrir nada hasta tener O₂ < 2 %", reparacion: 20, avisar: true },
  { id: "sondaCongelada", titulo: "Sonda de temperatura congelada", cuando: "En la adición (paso 7).", sintoma: "TI-501A no se mueve y no coincide con TI-501B (TDA-501).", clave: "pasar el control a la sonda B", reparacion: 30, avisar: true },
  { id: "agitadorParado", titulo: "El agitador se para", cuando: "En la adición (paso 7).", sintoma: "SI-501 a 0 rpm y SAL-501: sin agitar, el anhídrido acético se acumula sin reaccionar.", clave: "cerrar la dosificación (FV-511 o HV-511F) en menos de 5 min", reparacion: 20, avisar: true },
  { id: "fv511Pegada", titulo: "FV-511 pegada", cuando: "En la adición (paso 7).", sintoma: "FI-511 no sigue la consigna: la reguladora se queda al 40 % y la masa se calienta.", clave: "cortar con la válvula de bloqueo HV-511F", reparacion: 30, avisar: true },
  { id: "sg523Empanado", titulo: "SG-523 empañado", cuando: "En la destilación (paso 10).", sintoma: "No se ve si corre el destilado por el tubo de vidrio.", clave: "seguir el destilado por la graduación de D-524 y avisar para limpiarlo", reparacion: 20, avisar: true, productos: ["aas"] },
  { id: "poroVidrio", titulo: "Poro en el vitrificado", cuando: "En la inspección del vidrio de la limpieza (paso 18).", sintoma: "La inspección por la mirilla encuentra un punto oscuro con aureola en el vidrio.", clave: "etiquetar el reactor «Fuera de servicio» y avisar (prueba de chispa antes del siguiente lote)", reparacion: 0, avisar: true },
  { id: "corte", titulo: "Corte de corriente", cuando: "En el enfriamiento de la cristalización (paso 13), 10 min.", sintoma: "Se paran el agitador y la bomba de vacío; las reguladoras van a su posición de fallo.", clave: "al volver la corriente, arrancar otra vez el agitador", reparacion: 0, avisar: true },
  { id: "laboratorio", titulo: "El laboratorio tarda", cuando: "En el IPC (paso 9).", sintoma: "El resultado tarda 2 h en vez de 30 min.", clave: "esperar al resultado con la masa caliente y agitada; no seguir sin él", reparacion: 0, avisar: false },
  { id: "fondoTaponado", titulo: "Válvula de fondo taponada", cuando: "En la descarga (paso 15).", sintoma: "Con la válvula de fondo HV-506 abierta, el nivel del reactor (LI-501) no baja y no llega nada al destino.", clave: "cerrar HV-506 y avisar a mantenimiento; no golpear la válvula ni meter nada por el fondo (el vidrio se rompe)", reparacion: 30, avisar: true },
  { id: "telaColmatada", titulo: "Tela del FN-551 colmatada", cuando: "En la filtración de la descarga (paso 15).", sintoma: "El filtrado del FN-551 a T-541 casi no corre aunque hay líquido encima de la torta y presión de N₂.", clave: "avisar y no subir la presión del FN-551 por encima de 1,5 bar g para forzar la filtración", reparacion: 40, avisar: true, destinos: ["FN-551"] },
  { id: "vibracionC552", titulo: "La centrífuga vibra", cuando: "En la segunda carga de la centrífuga (paso 15).", sintoma: "La centrífuga C-552 vibra y suena fuerte con la cesta cargada: la torta se ha repartido mal.", clave: "bajar C-552 a 300 rpm o menos en menos de 5 min y avisar; no volver a subirla hasta que la revisen", reparacion: 15, avisar: true, destinos: ["C-552"] },
  { id: "vacioFN", titulo: "Entra aire en el FN-551", cuando: "En el secado a vacío (paso 16).", sintoma: "En pleno secado, PI-551 sube de −0,96 a unos −0,6 bar g, el oxígeno del FN-551 (AI-551) sube y el producto se calienta como si ya estuviera seco, sin estarlo.", clave: "avisar a mantenimiento y seguir secando sin subir la camisa del FN-551 por encima de 60 °C para compensar", reparacion: 45, avisar: true },
];

/** Presión máxima de N₂ en el FN-551 para filtrar (SOP ficticia, VE). */
export const PMAX_FILTRAR_FN = 1.5;

export const infoAveria = (id: AveriaId) => AVERIAS.find((a) => a.id === id) as InfoAveria;

/**
 * Averías que pueden salir en un lote (el de paracetamol no destila: no tiene la de SG-523; la tela solo sale con el
 * FN-551 y la vibración con la centrífuga). Sin destino, las del producto con cualquier destino.
 */
export const averiasDe = (prod: ProductoId, destino?: Destino): readonly InfoAveria[] =>
  AVERIAS.filter((a) => (!a.productos || a.productos.includes(prod)) && (!destino || !a.destinos || a.destinos.includes(destino)));

/** «Cuándo aparece» con el número de paso del lote (los textos de AVERIAS llevan los del lote de AAS). */
export function cuandoAveria(id: AveriaId, prod: ProductoId) {
  const pasos = pasosDe(prod);
  return infoAveria(id).cuando.replace(/\(paso (\d+)/, (_m, n: string) => {
    const pid = PASOS[Number(n) - 1]?.id;
    const k = pasos.findIndex((p) => p.id === pid);
    return `(paso ${k >= 0 ? k + 1 : n}`;
  });
}

/** FV-511 cerrada por el operador (manual al 0 % o consigna 0 en automático), no por el enclavamiento. */
function fv511CerradaAMano(s: State) {
  const fv = s.reguladoras["FV-511"];
  return fv.modo === "MAN" ? fv.salida <= 0 : fv.consigna <= 0;
}

function empezar(s: State, a: AveriaEstado, dato = 0) {
  a.estado = "activa";
  a.desde = s.t;
  a.dato = dato;
  // Sin el nombre de la avería: el operador ve el síntoma y tiene que encontrar la causa (el nombre sale en la revisión)
  const sintoma = infoAveria(a.id).sintoma;
  nuevoEvento(s, `Algo no va como debería: ${sintoma}`, "averia");
  pausar(s, `${sintoma} Busca la causa en las lecturas y decide qué hacer.`);
}

function responder(s: State, a: AveriaEstado) {
  if (a.respuesta === null) {
    a.respuesta = s.t;
    nuevoEvento(s, `${infoAveria(a.id).titulo}: respuesta correcta (${infoAveria(a.id).clave}).`);
  }
}

/** Avisar: todas las averías activas sin aviso quedan avisadas y mantenimiento llega a su tiempo. */
export function avisar(s: State) {
  let n = 0;
  for (const a of s.averias) {
    if (a.estado !== "activa" || a.aviso !== null) continue;
    a.aviso = s.t;
    a.reparada = s.t + infoAveria(a.id).reparacion * 60;
    n++;
  }
  return n;
}

/** Un paso de las averías: aparecen, se detecta la respuesta y se resuelven. */
export function averias(s: State) {
  const paso = pasoActual(s);
  const reg = s.registros;
  for (const a of s.averias) {
    if (a.estado === "pendiente") {
      switch (a.id) {
        case "vacioBomba":
          if (paso === "inertizacion" && s.bombaVacio) empezar(s, a);
          break;
        case "fugaN2":
          if (paso === "cargaSolido" && reg.sacos >= producto(s).mp.sacos && !s.boca) empezar(s, a);
          break;
        case "faltaVapor":
          if (paso === "calentar" && s.camisa.vaporKgs > 0) empezar(s, a);
          break;
        case "sondaCongelada":
          if (paso === "adicion" && reg.iniAdicion !== null && s.t - reg.iniAdicion > 600) {
            empezar(s, a, s.rec["R-501"].T);
            s.sondaCongelada = s.rec["R-501"].T;
          }
          break;
        case "agitadorParado":
          if (paso === "adicion" && reg.iniAdicion !== null && s.t - reg.iniAdicion > 1200) {
            empezar(s, a);
            s.agitador.marcha = false;
            s.interno.agitadorDisparado = 1;
          }
          break;
        case "fv511Pegada":
          if (paso === "adicion" && reg.iniAdicion !== null && s.t - reg.iniAdicion > 900) empezar(s, a);
          break;
        case "purgador":
          if (paso === "postreaccion" && s.camisa.vaporKgs > 0) empezar(s, a);
          break;
        case "sg523Empanado":
          if (paso === "destilacion" && reg.destilado > 20) empezar(s, a);
          break;
        case "aguaCaliente":
          if (paso === "cristalizacion" && reg.iniEnfriamiento !== null) empezar(s, a);
          break;
        case "corte":
          if (paso === "cristalizacion" && reg.iniEnfriamiento !== null && s.t - reg.iniEnfriamiento > 3600) {
            empezar(s, a);
            s.interno.corteFin = s.t + 600;
            s.agitador.marcha = false;
            s.bombaVacio = false;
          }
          break;
        case "laboratorio":
          if (s.muestras.some((m) => m.que === "ipc")) empezar(s, a);
          break;
        case "poroVidrio":
          break; // aparece al inspeccionar en la limpieza (motor.ts)
        case "fondoTaponado":
          // Cuando ya ha salido algo y queda más de la mitad en el reactor
          if (paso === "descarga" && reg.iniDescarga !== null && s.t - reg.iniDescarga > 60 && abierta(s, "HV-506") && vol(s, "R-501") > 450) empezar(s, a);
          break;
        case "telaColmatada":
          if (paso === "descarga" && abierta(s, "HV-551F") && s.rec["FN-551"].m[producto(s).claves.prS] > 80) empezar(s, a);
          break;
        case "vibracionC552":
          if (paso === "descarga" && s.cf.cargas >= 1 && s.cf.rpm >= 700 && s.rec["C-552"].m[producto(s).claves.prS] > 60) empezar(s, a);
          break;
        case "vacioFN":
          if (paso === "lavadoSecado" && reg.iniSecado !== null && s.t - reg.iniSecado > 3600 && abierta(s, "HV-551P")) empezar(s, a);
          break;
      }
      continue;
    }
    if (a.estado !== "activa") continue;
    // Respuesta
    switch (a.id) {
      case "purgador":
        if (ap(s, "HV-505C") > 0.05) responder(s, a);
        break;
      case "sondaCongelada":
        if (s.sonda === "B") responder(s, a);
        break;
      case "agitadorParado":
        // El enclavamiento ya cierra FV-511; cuenta lo que hace el operador: bajar FV-511 a cero o cerrar HV-511F
        if (a.desde !== null && s.t - a.desde <= 300 && (fv511CerradaAMano(s) || !abierta(s, "HV-511F") || s.rec["HV-511"].m.anhidrido < 0.1)) responder(s, a);
        break;
      case "fv511Pegada":
        if (!abierta(s, "HV-511F")) responder(s, a);
        break;
      case "sg523Empanado":
        if (a.aviso !== null) responder(s, a);
        break;
      case "poroVidrio":
        if (s.etiqueta === "Fuera de servicio" && a.aviso !== null) responder(s, a);
        break;
      case "corte":
        if ((s.interno.corteFin ?? 0) <= s.t && s.agitador.marcha) responder(s, a);
        break;
      case "laboratorio":
        break;
      case "fondoTaponado":
        if (a.aviso !== null && !abierta(s, "HV-506")) responder(s, a);
        break;
      case "telaColmatada":
        if ((pFN(s) - P.pAtm) > PMAX_FILTRAR_FN + 0.05) s.interno.telaForzada = 1;
        if (a.aviso !== null && !s.interno.telaForzada) responder(s, a);
        break;
      case "vibracionC552":
        if (s.cf.consigna > 300 && a.respuesta !== null) s.interno.vibracionSubida = 1;
        if (a.desde !== null && s.t - a.desde <= 300 && s.cf.consigna <= 300) responder(s, a);
        break;
      case "vacioFN":
        if (s.fn.camisaOn && s.fn.consignaCamisa > 60) s.interno.vacioCompensado = 1;
        if (a.aviso !== null && !s.interno.vacioCompensado) responder(s, a);
        break;
      default:
        if (a.aviso !== null) responder(s, a);
    }
    // Resolución
    const fin = (() => {
      switch (a.id) {
        case "corte":
          return a.respuesta !== null;
        case "laboratorio": {
          const m = s.muestras.find((x) => x.que === "ipc");
          if (m && m.listo <= s.t) {
            if (s.hoja.firmas.ipc === undefined || s.hoja.firmas.ipc >= m.listo) responder(s, a);
            return true;
          }
          return false;
        }
        case "poroVidrio":
          return a.respuesta !== null;
        case "agitadorParado":
          return a.reparada !== null && s.t >= a.reparada;
        case "fondoTaponado":
          // Mantenimiento solo la desatasca con la válvula cerrada
          return a.reparada !== null && s.t >= a.reparada && !abierta(s, "HV-506");
        case "vibracionC552":
          // Y revisa la cesta con la centrífuga a poca velocidad
          return a.reparada !== null && s.t >= a.reparada && s.cf.rpm <= 300;
        default:
          return a.reparada !== null && s.t >= a.reparada;
      }
    })();
    if (fin) {
      a.estado = "resuelta";
      if (a.id === "sondaCongelada") s.sondaCongelada = null;
      if (a.id === "agitadorParado") s.interno.agitadorDisparado = 0;
      nuevoEvento(s, `${infoAveria(a.id).titulo}: resuelta.`);
    }
  }
}
