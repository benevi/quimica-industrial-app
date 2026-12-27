// Planta de vidrio (simulador v3): operador automático. Lleva un lote bueno de principio a fin por los dos caminos
// (filtro-secador FN-551 o centrífuga C-552) usando solo `actuarEn` y `paso`, como haría la pantalla, y responde a las
// averías como pide la hoja. Sirve para las pruebas (`npm run check:sim-vidrio`), para preparar estados de partida
// y para enseñar los errores clásicos (ERRORES), que se repiten igual cada vez.

import { libreCesta, libreFN } from "./aislamiento";
import { infoAveria } from "./averias";
import { tCamisa } from "./camisa";
import { VERIFICACION, camposDe, camposLote, valorParaAnotar } from "./hoja";
import { actuarEn, nuevoLote, paso } from "./motor";
import { sobresaturacion } from "./materia";
import { activa, pEsfera, pFN, pR, tMasaSonda, vol } from "./nucleo";
import { P } from "./parametros";
import { pasoActual } from "./pasos";
import { liquidoDisponible, producto } from "./productos";
import type { Accion, OpcionesLote, PasoId, ProductoId, Resultado, State, ValvulaId } from "./tipos";

export type Operador = {
  s: State;
  /** Acciones rechazadas sin esperarlo y esperas que no se cumplieron. */
  fallos: string[];
  /** Lo que se escribirá en las incidencias de la hoja. */
  incidencias: string[];
  /** Responde a las averías (avisar y lo que pida cada una). */
  responder: boolean;
  hacer(a: Accion, puedeFallar?: boolean): Resultado;
  /** Abre una válvula manual al % pedido (no espera a la carrera). */
  v(id: ValvulaId, pct: number): void;
  /** Avanza segundo a segundo hasta que se cumpla `cond` (o pasen `max` s). */
  hasta(cond: () => boolean, max: number, que: string): boolean;
  espera(seg: number): void;
  anota(campo: string): void;
  firma(paso: PasoId): void;
};

const ATM = P.pAtm;
/** Caudal de la adición (L/h): que dure algo más de una hora. */
const caudalAdicion = (s: State) => (producto(s).id === "paracetamol" ? 180 : 165);
/** Litros de ácido acético que se destilan (centro de la casilla de la hoja). */
const DESTILADO = 300;
/** Litros de ácido acético de la limpieza. */
const LIMPIEZA = 800;

/** Crea el operador sobre un estado (lo modifica). */
export function crearOperador(s: State, responder = true): Operador {
  const op: Operador = {
    s,
    fallos: [],
    incidencias: [],
    responder,
    hacer(a, puedeFallar = false) {
      const r = actuarEn(s, a);
      if (!r.ok && !puedeFallar) op.fallos.push(`${fmtT(s.t)} ${JSON.stringify(a)}: ${r.mensaje}`);
      return r;
    },
    v(id, pct) {
      op.hacer({ tipo: "valvula", id, abrir: pct });
      // Al cerrar el venteo se cierra también la manta de N₂ (si no, el N₂ presuriza la cabeza)
      if (id === "HV-532" && pct === 0 && !s.interno.opSinManta) op.hacer({ tipo: "valvula", id: "HV-501N", abrir: 0 });
    },
    hasta(cond, max, que) {
      for (let k = 0; k < max; k++) {
        paso(s, 1);
        vigilar(op);
        if (cond()) return true;
      }
      op.fallos.push(`${fmtT(s.t)} no se cumplió en ${Math.round(max / 60)} min: ${que}`);
      return false;
    },
    espera(seg) {
      for (let k = 0; k < seg; k++) {
        paso(s, 1);
        vigilar(op);
      }
    },
    anota(campo) {
      const v = valorParaAnotar(s, campo);
      if (v === "") op.fallos.push(`${fmtT(s.t)} la casilla ${campo} no tiene valor que anotar`);
      else op.hacer({ tipo: "anotar", campo, valor: v });
    },
    firma(p) {
      for (const c of camposDe(p, s)) {
        if (c.opcional || s.hoja.entradas[c.id]) continue;
        op.anota(c.id);
      }
      op.hacer({ tipo: "firmar", paso: p });
      if (VERIFICACION.includes(p)) op.hacer({ tipo: "verificar", paso: p });
    },
  };
  return op;
}

const fmtT = (t: number) => `${(t / 3600).toFixed(2)} h`;

/** Casillas de hora que se anotan en el momento (contemporáneo). La hora de fin de la carga de ácido acético, al final. */
const alMomento = (s: State) => camposLote(s).filter((c) => c.cuando && c.id !== "acetico.fin");

/** Lo que hace el operador cada segundo además del guion: manta de N₂, horas al momento y averías. */
function vigilar(op: Operador) {
  const s = op.s;
  // Manta de N₂: con el venteo abierto, el N₂ mantiene la cabeza un poco por encima de la atmosférica
  if (s.valvulas["HV-532"].obj > 0 && !s.boca && !s.interno.opSinManta) {
    const p = pR(s);
    const obj = p < ATM + 0.004 ? 25 : p > ATM + 0.015 ? 3 : s.valvulas["HV-501N"].obj;
    if (obj !== s.valvulas["HV-501N"].obj) op.v("HV-501N", obj);
  }
  // Horas y resultados en cuanto pasan
  const pa = pasoActual(s);
  if (pa) {
    for (const c of alMomento(s)) {
      if (c.paso !== pa || s.hoja.entradas[c.id] || !c.cuando || c.cuando(s) === null) continue;
      if (c.real && c.real(s) === null) continue;
      op.anota(c.id);
    }
  }
  if (op.responder) averias(op);
}

function averias(op: Operador) {
  const s = op.s;
  if (s.interno.opReanudar && s.camisa.agua >= P.volCamisa - 5) {
    const ad = producto(s).adicion;
    if (s.reguladoras["TV-501"].modo === "MAN") op.hacer({ tipo: "reguladora", id: "TV-501", modo: "AUTO", consigna: ad.consigna });
    if (tMasaSonda(s) <= ad.consigna + 0.5) {
      s.interno.opReanudar = 0;
      op.hacer({ tipo: "reguladora", id: "FV-511", modo: "AUTO", consigna: caudalAdicion(s) });
      op.v("HV-511F", 100);
    }
  }
  for (const a of s.averias) {
    const i = infoAveria(a.id);
    if (a.estado === "activa") {
      if (!s.interno[`opVista_${a.id}`]) {
        s.interno[`opVista_${a.id}`] = 1;
        op.incidencias.push(`${i.titulo} a las ${hora(s.t)}`);
      }
      if (i.avisar && a.aviso === null && a.id !== "poroVidrio") op.hacer({ tipo: "avisar", a: a.id === "corte" ? "jefe" : "mantenimiento", texto: i.titulo });
      switch (a.id) {
        case "purgador":
          if (s.valvulas["HV-505C"].obj < 20) op.v("HV-505C", 25);
          break;
        case "sondaCongelada":
          if (s.sonda !== "B") op.hacer({ tipo: "sonda", usar: "B" });
          break;
        case "agitadorParado":
        case "fv511Pegada":
          if (s.valvulas["HV-511F"].obj > 0) {
            op.v("HV-511F", 0);
            op.hacer({ tipo: "reguladora", id: "FV-511", modo: "MAN", salida: 0 });
            s.interno.opReabrir511 = 1;
            // Sin reacción, el agua de la camisa enfriaría la masa por debajo de 60 °C: se corta y se drena
            op.v("HV-505W", 0);
            op.v("HV-505R", 0);
            op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 0 });
            op.v("HV-505D", 100);
          }
          break;
        case "corte":
          if ((s.interno.corteFin ?? 0) <= s.t && !s.agitador.marcha) op.hacer({ tipo: "agitador", marcha: true }, true);
          break;
        case "fondoTaponado":
          // Se cierra la válvula de fondo y se espera a mantenimiento (nada de golpes ni varillas)
          if (s.valvulas["HV-506"].obj > 0) {
            op.v("HV-506", 0);
            s.interno.opReabrir506 = 1;
          }
          break;
        case "vibracionC552":
          if (s.cf.consigna > 300) {
            s.interno.opRpmAntes = s.cf.consigna;
            op.hacer({ tipo: "centrifuga", rpm: 300 });
          }
          break;
        case "aguaCaliente":
          // Se para la rampa donde esté: cuando vuelva el agua fría, la rampa sigue desde ahí
          if (!s.interno.opRampaParada && s.reguladoras["TV-501"].modo === "AUTO") {
            s.interno.opRampaParada = 1;
            op.hacer({ tipo: "reguladora", id: "TV-501", consigna: Math.max(30, Math.round(tMasaSonda(s))), rampa: 0 });
          }
          break;
      }
    } else if (a.estado === "resuelta" && !s.interno[`opFin_${a.id}`]) {
      s.interno[`opFin_${a.id}`] = 1;
      if (a.id === "purgador") op.v("HV-505C", 0);
      if (a.id === "aguaCaliente" && s.interno.opRampaParada) op.hacer({ tipo: "reguladora", id: "TV-501", consigna: 30, rampa: 8 });
      if (a.id === "agitadorParado") op.hacer({ tipo: "agitador", marcha: true }, true);
      if (a.id === "fondoTaponado" && s.interno.opReabrir506) {
        s.interno.opReabrir506 = 0;
        op.v("HV-506", 100);
      }
      if (a.id === "vibracionC552" && s.interno.opRpmAntes) {
        op.hacer({ tipo: "centrifuga", rpm: s.interno.opRpmAntes });
        s.interno.opRpmAntes = 0;
      }
      if ((a.id === "agitadorParado" || a.id === "fv511Pegada") && s.interno.opReabrir511 && s.registros.finAdicion === null) {
        // Primero la camisa otra vez con agua; la dosificación se reabre cuando esté llena (abajo)
        s.interno.opReabrir511 = 0;
        s.interno.opReanudar = 1;
        op.v("HV-505D", 0);
        op.v("HV-505R", 100);
        op.v("HV-505W", 100);
        op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 20 });
      }
    }
  }
}

const hora = (t: number) => {
  const m = Math.floor((t + P.hora0) / 60) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/* ───────────────────────────── Maniobras repetidas ───────────────────────────── */

/** Lleva la cabeza del reactor a presión atmosférica con N₂ (cierra el N₂ al llegar). */
function romperVacioR(op: Operador) {
  const s = op.s;
  op.v("HV-501N", 100);
  op.hasta(() => pR(s) >= 0.93, 1800, "romper el vacío del reactor con N₂");
  op.v("HV-501N", 5);
  op.hasta(() => pR(s) >= ATM - 0.004, 1800, "llevar el reactor a presión atmosférica");
  op.v("HV-501N", 0);
  op.espera(10);
}

/** Vacía la camisa de agua o de vapor: cierra, abre venteo y drenaje, sopla con N₂ y lo cierra todo. */
function vaciarCamisa(op: Operador) {
  const s = op.s;
  for (const id of ["HV-505S", "HV-505Y", "HV-505W", "HV-505R"] as const) op.v(id, 0);
  op.hacer({ tipo: "reguladora", id: "PCV-501", modo: "MAN", salida: 0 });
  op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 0 });
  op.espera(10);
  op.v("HV-505E", 100);
  op.v("HV-505D", 100);
  op.hasta(() => s.camisa.agua <= P.residuoCamisa + 1 && s.camisa.p < 0.05, 900, "drenar la camisa");
  op.v("HV-505N", 100);
  op.hasta(() => s.camisa.agua < 1, 600, "soplar la camisa con N₂");
  op.espera(30);
  for (const id of ["HV-505N", "HV-505D", "HV-505E", "HV-505T", "HV-505C"] as const) op.v(id, 0);
  op.espera(10);
}

/** Camisa con agua de torre y TV-501 en automático. Espera a que el acero esté por debajo de 100 °C. */
function camisaAgua(op: Operador, consigna: number) {
  const s = op.s;
  vaciarCamisa(op);
  op.hasta(() => tCamisa(s) < 100, 1800, "acero de la camisa por debajo de 100 °C");
  op.v("HV-505E", 100);
  op.v("HV-505R", 100);
  op.v("HV-505W", 100);
  op.hacer({ tipo: "reguladora", id: "TV-501", modo: "AUTO", consigna, rampa: 0 });
}

/** Camisa con vapor: purgador abierto, HV-505S y PCV-501 en automático a la consigna. */
function camisaVapor(op: Operador, consigna: number) {
  vaciarCamisa(op);
  op.v("HV-505T", 100);
  op.hacer({ tipo: "reguladora", id: "PCV-501", modo: "AUTO", consigna });
  op.v("HV-505S", 100);
}

/** Cierra el vapor y abre el venteo de la camisa para que el vapor que queda no siga calentando. */
function cerrarVapor(op: Operador) {
  op.v("HV-505S", 0);
  op.hacer({ tipo: "reguladora", id: "PCV-501", modo: "MAN", salida: 0 });
  op.v("HV-505E", 100);
}

/** Abre la boca de carga: barrido de N₂ con el venteo abierto y la cabeza a presión atmosférica. */
function abrirBoca(op: Operador) {
  const s = op.s;
  s.interno.opSinManta = 1;
  op.v("HV-501N", 0);
  op.v("HV-532", 100);
  op.v("HV-501B", 30);
  op.hasta(() => Math.abs(pR(s) - ATM) < 0.012, 600, "cabeza a presión atmosférica para abrir la boca");
  op.hacer({ tipo: "boca", abrir: true });
}

function cerrarBoca(op: Operador, venteo: boolean) {
  op.hacer({ tipo: "boca", abrir: false });
  op.v("HV-501B", 0);
  if (!venteo) op.v("HV-532", 0);
  op.espera(10);
  op.s.interno.opSinManta = 0;
}

/** Ciclos de vacío y N₂ en la cabeza del reactor hasta `pMax` (bar a). */
function ciclosReactor(op: Operador, n: number, pMax: number) {
  const s = op.s;
  op.hacer({ tipo: "bombaVacio", marcha: true });
  for (let i = 0; i < n; i++) {
    op.v("HV-531", 100);
    op.hasta(() => pR(s) < pMax, 3 * 3600, `vacío del ciclo ${i + 1} por debajo de ${Math.round(pMax * 1000)} mbar`);
    op.v("HV-531", 0);
    op.espera(10);
    op.v("HV-501N", 100);
    op.hasta(() => pR(s) > 1.005, 3 * 3600, `N₂ del ciclo ${i + 1}`);
    op.v("HV-501N", 0);
    op.espera(10);
  }
  op.hacer({ tipo: "bombaVacio", marcha: false });
}

/** Carga ácido acético del PPV por vacío hasta `litros` en FQ-503 (empieza despacio hasta cubrir el tubo buzo). */
function cargarAcetico(op: Operador, litros: number) {
  const s = op.s;
  // El agua purificada viene de la red: no hay PPV que poner a tierra
  if (producto(s).liquido.inflamable) op.hacer({ tipo: "pinza", id: "ibc", conectada: true });
  op.hacer({ tipo: "ponerACeroFQ503" });
  op.v("HV-532", 0);
  op.hacer({ tipo: "bombaVacio", marcha: true });
  op.v("HV-531", 100);
  op.hasta(() => pR(s) < 0.2, 3600, "vacío de 200 mbar para la carga de ácido acético");
  op.v("HV-531", 0);
  op.hacer({ tipo: "bombaVacio", marcha: false });
  const abrir = () => op.v("HV-503", vol(s, "R-501") < P.tuboBuzo + 10 ? 25 : 100);
  abrir();
  let vueltas = 0;
  while (s.fq503 < litros - 3 && vueltas++ < 20) {
    op.hasta(() => liquidoDisponible(s) < 15 || s.fq503 >= litros - (s.fq503 > litros - 30 ? 3 : 30) || (vol(s, "R-501") > P.tuboBuzo + 10 && s.valvulas["HV-503"].obj < 100), 7200, "carga de ácido acético");
    if (s.fq503 >= litros - 30 && s.fq503 < litros - 3) {
      op.v("HV-503", 20);
      op.hasta(() => s.fq503 >= litros - 1.5 || liquidoDisponible(s) < 5, 3600, "final de la carga de ácido acético");
      if (s.fq503 >= litros - 1.5) break;
    }
    if (liquidoDisponible(s) < 15) {
      op.v("HV-503", 0);
      op.espera(10);
      op.hacer({ tipo: "cambiarIBC" });
      op.hasta(() => !s.tareas.some((x) => x.tipo === "ibc"), 900, "cambio de PPV");
      // El vacío ha ido bajando con la carga: se repasa antes de seguir
      if (pR(s) > 0.35) {
        op.hacer({ tipo: "bombaVacio", marcha: true });
        op.v("HV-531", 100);
        op.hasta(() => pR(s) < 0.2, 3600, "vacío tras el cambio de PPV");
        op.v("HV-531", 0);
        op.hacer({ tipo: "bombaVacio", marcha: false });
      }
    }
    abrir();
  }
  op.v("HV-503", 0);
  op.espera(15);
}

/** Llena una esfera aspirando con vacío hasta `litros` (o hasta vaciar el contenedor), rompe el vacío y la ventea. */
function llenarEsfera(op: Operador, id: "HV-511" | "HV-512", litros: number) {
  const s = op.s;
  const [A, Pv, N, V, F] = id === "HV-511" ? (["HV-511A", "HV-511P", "HV-511N", "HV-511V", "HV-511F"] as const) : (["HV-512A", "HV-512P", "HV-512N", "HV-512V", "HV-512F"] as const);
  op.v(F, 0);
  if (id === "HV-512") op.v("HV-512L", 0);
  op.v(V, 0);
  op.hacer({ tipo: "bombaVacio", marcha: true });
  op.v(Pv, 100);
  op.hasta(() => pEsfera(s, id) < 0.2, 1800, `vacío en ${id}`);
  op.v(A, 100);
  op.hasta(() => vol(s, id) >= litros - 1 || (id === "HV-511" && s.anhidridoContenedor <= 0.01), 3600, `llenado de ${id}`);
  op.v(A, 0);
  op.v(Pv, 0);
  op.espera(10);
  op.hacer({ tipo: "bombaVacio", marcha: false });
  op.v(N, 10);
  op.hasta(() => pEsfera(s, id) >= ATM - 0.03, 900, `romper el vacío de ${id}`);
  op.v(N, 0);
  op.espera(5);
  op.v(V, 100);
  op.espera(20);
}

/** Echa agua de HV-512 al reactor a unos `lMin` L/min hasta `litros` (o hasta `parar`). */
function aguaAlReactor(op: Operador, litros: number, aperture: number, parar?: () => boolean) {
  const s = op.s;
  const ini = s.interno.aguaAlReactor ?? 0;
  op.v("HV-512F", aperture);
  op.hasta(() => (s.interno.aguaAlReactor ?? 0) - ini >= litros - 0.5 || vol(s, "HV-512") < 0.05 || (parar ? parar() : false), 6 * 3600, "agua de HV-512 al reactor");
  op.v("HV-512F", 0);
  op.espera(5);
}

/** Empieza la destilación a vacío: condensado al receptor, venteo y manta cerrados, P-531 y HV-531 abiertas, vapor a 1 bar g. */
export function empezarDestilacion(op: Operador) {
  const s = op.s;
  op.v("HV-522", 0);
  op.v("HV-523", 100);
  s.interno.opSinManta = 1;
  op.v("HV-501N", 0);
  op.v("HV-532", 0);
  op.hacer({ tipo: "bombaVacio", marcha: true });
  op.v("HV-531", 100);
  op.hasta(() => pR(s) < 0.3, 1800, "vacío de 300 mbar en la cabeza");
  camisaVapor(op, 1);
}

/* ───────────────────────────── Guion de los 18 pasos ───────────────────────────── */

export const GUION: Record<PasoId, (op: Operador) => void> = {
  previas(op) {
    op.hacer({ tipo: "inspeccionarVidrio" });
    op.espera(60);
    op.firma("previas");
  },
  inertizacion(op) {
    ciclosReactor(op, 3, 0.09);
    op.firma("inertizacion");
  },
  cargaAcetico(op) {
    cargarAcetico(op, producto(op.s).liquido.litros);
    op.anota("acetico.fin");
    romperVacioR(op);
    op.firma("cargaAcetico");
  },
  cargaSolido(op) {
    const s = op.s;
    abrirBoca(op);
    op.v("HV-532", 0);
    op.hacer({ tipo: "agitador", marcha: true, rpm: 25 });
    for (let i = 0; i < producto(s).mp.sacos; i++) {
      op.hacer({ tipo: "cargarSaco" });
      op.hasta(() => !s.tareas.some((x) => x.tipo === "saco"), 600, "saco");
    }
    op.anota("solido.o2max");
    cerrarBoca(op, false);
    ciclosReactor(op, 3, 0.19);
    op.firma("cargaSolido");
  },
  calentar(op) {
    const s = op.s;
    op.hacer({ tipo: "agitador", marcha: true, rpm: 60 });
    op.v("HV-521", 100);
    op.v("HV-532", 100);
    op.espera(30);
    camisaVapor(op, 1);
    op.hasta(() => tMasaSonda(s) >= 25, 3 * 3600, "masa a 25 °C");
    op.hacer({ tipo: "reguladora", id: "PCV-501", consigna: 2 });
    op.hasta(() => tMasaSonda(s) >= 40, 3 * 3600, "masa a 40 °C");
    const pr = producto(s);
    if (pr.tCalentar >= 55) {
      op.hacer({ tipo: "reguladora", id: "PCV-501", consigna: 3 });
      op.hasta(() => tMasaSonda(s) >= pr.tCalentar - 10, 3 * 3600, `masa a ${pr.tCalentar - 10} °C`);
    }
    op.hacer({ tipo: "reguladora", id: "PCV-501", consigna: 1 });
    op.hasta(() => tMasaSonda(s) >= pr.tCalentar - 0.5, 3 * 3600, `masa a ${pr.tCalentar} °C`);
    cerrarVapor(op);
    if (pr.disuelveAlCalentar) op.hasta(() => s.rec["R-501"].m[pr.claves.mpS] < 1, 4 * 3600, "sólido disuelto");
    op.firma("calentar");
  },
  prepararHV511(op) {
    op.hacer({ tipo: "pinza", id: "anhidrido", conectada: true });
    llenarEsfera(op, "HV-511", 199);
    op.firma("prepararHV511");
  },
  adicion(op) {
    const s = op.s;
    const pr = producto(s);
    camisaAgua(op, pr.adicion.consigna);
    op.hacer({ tipo: "reguladora", id: "FV-511", modo: "AUTO", consigna: caudalAdicion(s) });
    op.v("HV-511F", 100);
    op.hasta(() => s.registros.finAdicion !== null, 6 * 3600, "fin de la adición");
    op.v("HV-511F", 0);
    op.hacer({ tipo: "reguladora", id: "FV-511", modo: "MAN", salida: 0 });
    op.espera(15 * 60);
    op.firma("adicion");
  },
  postreaccion(op) {
    const s = op.s;
    // Vapor a 0,5 bar g hasta 1 °C por encima del mínimo (79 °C el AAS, 56 °C el paracetamol); luego se cierra: la masa
    // apenas se enfría en una hora
    const tMin = producto(s).post.tMin;
    camisaVapor(op, 0.5);
    op.hasta(() => tMasaSonda(s) >= tMin + 1, 3 * 3600, `masa a ${tMin + 1} °C`);
    cerrarVapor(op);
    op.hasta(() => s.registros.tiempoPost >= 61 * 60 || tMasaSonda(s) < tMin + 0.3, 2 * 3600, `una hora a ${tMin} °C o más`);
    if (s.registros.tiempoPost < 61 * 60) {
      // Se ha enfriado antes de la hora: un toque de vapor
      camisaVapor(op, 0.5);
      op.hasta(() => tMasaSonda(s) >= tMin + 1.5, 3600, `masa a ${tMin + 1.5} °C`);
      cerrarVapor(op);
      op.hasta(() => s.registros.tiempoPost >= 61 * 60, 2 * 3600, `una hora a ${tMin} °C o más`);
    }
    op.firma("postreaccion");
  },
  ipc(op) {
    const s = op.s;
    op.hacer({ tipo: "muestra", que: "ipc" });
    op.hasta(() => s.muestras.some((m) => m.que === "ipc" && m.listo <= s.t), 4 * 3600, "resultado del IPC");
    op.espera(60);
    op.firma("ipc");
  },
  destilacion(op) {
    const s = op.s;
    empezarDestilacion(op);
    op.hasta(() => s.registros.destilado >= DESTILADO - 5, 6 * 3600, "destilación");
    // Se corta el vapor y el vacío a la vez: sin vacío deja de hervir
    cerrarVapor(op);
    op.v("HV-531", 0);
    op.hacer({ tipo: "bombaVacio", marcha: false });
    op.hasta(() => s.registros.finDestilacion !== null, 3600, "fin de la destilación");
    op.v("HV-523", 0);
    romperVacioR(op);
    op.v("HV-532", 100);
    s.interno.opSinManta = 0;
    op.v("HV-524F", 100);
    op.hasta(() => vol(s, "D-524") < 0.5, 3600, "vaciar D-524");
    op.v("HV-524F", 0);
    // Agua de torre para bajar a unos 55 °C y camisa vacía: la primera agua calienta unos grados al destruir el anhídrido
    if (tMasaSonda(s) > 55.5) {
      camisaAgua(op, 54);
      op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 100 });
      op.hasta(() => tMasaSonda(s) <= 55.5, 3 * 3600, "masa a 55 °C");
    }
    vaciarCamisa(op);
    op.firma("destilacion");
  },
  prepararHV512(op) {
    llenarEsfera(op, "HV-512", 190);
    op.firma("prepararHV512");
  },
  antidisolvente(op) {
    const s = op.s;
    op.hacer({ tipo: "agitador", marcha: true, rpm: 60 });
    op.hasta(() => tMasaSonda(s) <= 56, 3600, "masa a 56 °C");
    aguaAlReactor(op, 190, 19, () => sobresaturacion(s.rec["R-501"].m, s.rec["R-501"].T) >= P.turbidez);
    abrirBoca(op);
    op.hacer({ tipo: "sembrar", kg: P.semilla });
    op.espera(60);
    cerrarBoca(op, true);
    op.espera(30 * 60);
    op.firma("antidisolvente");
  },
  cristalizacion(op) {
    const s = op.s;
    if (producto(s).id === "paracetamol") {
      // La camisa se llena despacio de agua de torre (sin golpe de frío) y luego baja en rampa
      camisaAgua(op, tMasaSonda(s));
      op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 3 });
      op.hasta(() => s.camisa.agua >= P.volCamisa - 5, 3 * 3600, "camisa llena de agua");
      op.hacer({ tipo: "reguladora", id: "TV-501", modo: "AUTO", consigna: 30, rampa: 8 });
      op.hasta(() => s.registros.hora30 !== null, 10 * 3600, "masa a 30 °C");
      op.hasta(() => s.t >= (s.registros.finMantenimiento ?? 0), 3 * 3600, "hora de mantenimiento a 30 °C");
      op.firma("cristalizacion");
      return;
    }
    aguaAlReactor(op, 200, 17);
    llenarEsfera(op, "HV-512", 190);
    // La camisa se llena despacio de agua de torre mientras entra el resto del agua: sin golpe de frío
    camisaAgua(op, tMasaSonda(s));
    op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 3 });
    aguaAlReactor(op, 190, 17);
    op.hasta(() => s.camisa.agua >= P.volCamisa - 5, 3 * 3600, "camisa llena de agua");
    op.hacer({ tipo: "reguladora", id: "TV-501", modo: "AUTO", consigna: 30, rampa: 8 });
    op.hasta(() => s.registros.hora30 !== null, 10 * 3600, "masa a 30 °C");
    op.hasta(() => s.t >= (s.registros.finMantenimiento ?? 0), 3 * 3600, "hora de mantenimiento a 30 °C");
    op.firma("cristalizacion");
  },
  prepararAislamiento(op) {
    const s = op.s;
    op.hacer({ tipo: "bombaVacio", marcha: true });
    for (let i = 0; i < 2; i++) {
      op.v("HV-551P", 100);
      op.hasta(() => pFN(s) < 0.19, 1800, "vacío del FN-551");
      op.v("HV-551P", 0);
      op.v("HV-551N", 100);
      op.hasta(() => pFN(s) >= ATM - 0.005, 1800, "N₂ al FN-551");
      op.v("HV-551N", 0);
      op.espera(5);
    }
    op.hacer({ tipo: "bombaVacio", marcha: false });
    if (s.destinoHoja === "C-552") {
      op.hacer({ tipo: "centrifuga", rpm: 800 });
      op.hasta(() => s.cf.rpm >= 800, 600, "C-552 a 800 rpm");
    }
    op.firma("prepararAislamiento");
  },
  descarga(op) {
    if (op.s.destinoHoja === "FN-551") descargaFN(op);
    else descargaCentrifuga(op);
  },
  lavadoSecado(op) {
    const s = op.s;
    if (s.destinoHoja === "FN-551") {
      for (let i = 1; i <= 2; i++) {
        venteaFN(op);
        llenarEsfera(op, "HV-512", 160);
        lavarTorta(op, "HV-551L", 150 * i);
        filtrarFN(op, 1.0, "filtrar el lavado");
      }
      // Soplado con N₂ 30 min
      op.v("HV-551N", 100);
      op.espera(30 * 60);
      op.v("HV-551N", 0);
      op.v("HV-551F", 0);
    }
    secar(op);
    op.firma("lavadoSecado");
  },
  envasado(op) {
    const s = op.s;
    // El producto se ha enfriado: N₂ hasta la presión atmosférica y venteo abierto mientras se descarga
    op.v("HV-551N", 30);
    op.hasta(() => pFN(s) >= ATM - 0.01, 1800, "FN-551 a presión atmosférica");
    op.v("HV-551N", 0);
    op.v("HV-551V", 100);
    op.hacer({ tipo: "palasFN", giro: true, abajo: true });
    op.v("HV-551D", 100);
    op.espera(10);
    while (s.rec["FN-551"].m[producto(s).claves.prS] > P.talonFN + 0.5) {
      const r = op.hacer({ tipo: "envasarBidon" }, true);
      if (!r.ok) {
        op.fallos.push(`envasado: ${r.mensaje}`);
        break;
      }
      op.hasta(() => !s.tareas.some((x) => x.tipo === "bidon"), 900, "bidón");
    }
    op.v("HV-551D", 0);
    op.hacer({ tipo: "palasFN", giro: false, abajo: false });
    op.firma("envasado");
  },
  limpieza(op) {
    const s = op.s;
    for (const id of ["HV-506", "HV-551", "HV-552", "HV-551F", "HV-551V"] as const) op.v(id, 0);
    op.hacer({ tipo: "centrifuga", rpm: 0 });
    op.hacer({ tipo: "camisaFN", encendida: false });
    cargarAcetico(op, LIMPIEZA);
    romperVacioR(op);
    op.hacer({ tipo: "agitador", marcha: true, rpm: 60 });
    op.v("HV-521", 100);
    op.v("HV-522", 100);
    op.v("HV-532", 100);
    camisaVapor(op, 1);
    op.hasta(() => tMasaSonda(s) >= 25, 3 * 3600, "líquido de limpieza a 25 °C");
    op.hacer({ tipo: "reguladora", id: "PCV-501", consigna: 2 });
    op.hasta(() => tMasaSonda(s) >= 40, 3 * 3600, "líquido de limpieza a 40 °C");
    op.hacer({ tipo: "reguladora", id: "PCV-501", consigna: 3 });
    op.hasta(() => s.registros.reflujoLimpieza >= 31 * 60, 4 * 3600, "30 min de reflujo de limpieza");
    vaciarCamisa(op);
    op.v("HV-522", 0);
    op.v("HV-541", 100);
    op.v("HV-506", 100);
    op.hasta(() => vol(s, "R-501") < 50, 3600, "vaciar el líquido de limpieza");
    op.hacer({ tipo: "agitador", marcha: false });
    op.hasta(() => vol(s, "R-501") < 0.05, 3600, "reactor vacío");
    op.v("HV-506", 0);
    op.v("HV-541", 0);
    op.hacer({ tipo: "inspeccionarVidrio" });
    const dano = s.registros.inspeccionVidrio === "poro" || s.vidrioPendiente;
    op.hacer({ tipo: "etiqueta", valor: dano ? "Fuera de servicio" : "Limpio" });
    if (dano) {
      op.hacer({ tipo: "avisar", a: "mantenimiento", texto: "Daño en el vitrificado: prueba de chispa antes del siguiente lote" });
      if (!op.incidencias.some((x) => x.startsWith("Poro"))) op.incidencias.push(`Daño en el vidrio en la inspección de la limpieza a las ${hora(s.t)}; reactor «Fuera de servicio»`);
    }
    op.hacer({ tipo: "anotar", campo: "incidencias", valor: op.incidencias.length ? op.incidencias.join(". ") + "." : "Sin incidencias." });
    op.hacer({ tipo: "reconocer" });
    op.espera(60);
    op.firma("limpieza");
  },
};

/* ───────────────────────────── Aislamiento ───────────────────────────── */

function venteaFN(op: Operador) {
  const s = op.s;
  op.v("HV-551N", 0);
  op.v("HV-551F", 0);
  op.v("HV-551V", 100);
  op.hasta(() => pFN(s) <= ATM + 0.01, 1800, "ventear el FN-551");
  op.v("HV-551V", 0);
}

function presionFN(op: Operador, barg: number) {
  const s = op.s;
  op.v("HV-551V", 0);
  op.v("HV-551N", 100);
  op.hasta(() => pFN(s) >= ATM + barg, 1800, "presión de N₂ en el FN-551");
  op.v("HV-551N", 0);
}

/** Filtra con N₂ a unos `barg` bar g (el N₂ se abre y se cierra para mantener la presión) hasta que no quede líquido encima. */
function filtrarFN(op: Operador, barg: number, que: string) {
  const s = op.s;
  presionFN(op, barg);
  op.v("HV-551F", 100);
  op.hasta(() => {
    const p = pFN(s) - ATM;
    const obj = p < barg - 0.1 ? 100 : p > barg + 0.05 ? 0 : s.valvulas["HV-551N"].obj;
    if (obj !== s.valvulas["HV-551N"].obj) op.v("HV-551N", obj);
    return libreFN(s) < 0.5;
  }, 6 * 3600, que);
  op.v("HV-551N", 0);
}

/** Echa agua de lavado de HV-512 al FN-551 o a la cesta hasta `hastaKg` acumulados. */
function lavarTorta(op: Operador, linea: "HV-551L" | "HV-552L", hastaKg: number) {
  const s = op.s;
  op.v(linea, 100);
  op.v("HV-512L", 100);
  op.hasta(() => s.registros.lavadoKg >= hastaKg - 0.8 || vol(s, "HV-512") < 0.05, 3600, "lavado de la torta");
  op.v("HV-512L", 0);
  op.v(linea, 0);
  op.espera(10);
}

/** Presión de la cabeza del reactor a unos 0,2 bar g con N₂ (venteo cerrado). */
function presionReactor(op: Operador) {
  const s = op.s;
  s.interno.opSinManta = 1;
  op.v("HV-532", 0);
  op.v("HV-501N", 100);
  op.hasta(() => pR(s) >= ATM + 0.2, 1800, "0,2 bar g en el reactor");
  op.v("HV-501N", 15);
}

/** Regula el N₂ de la cabeza para mantener unos 0,2 bar g mientras se vacía el reactor. */
function mantenerPresion(op: Operador) {
  const s = op.s;
  const p = pR(s) - ATM;
  const obj = p < 0.17 ? 40 : p > 0.24 ? 0 : s.valvulas["HV-501N"].obj;
  if (obj !== s.valvulas["HV-501N"].obj) op.v("HV-501N", obj);
}

function aclarado(op: Operador, destino: "FN-551" | "C-552") {
  const s = op.s;
  llenarEsfera(op, "HV-512", 105);
  // El aclarado entra con el fondo cerrado y luego sale al destino
  op.v("HV-506", 0);
  aguaAlReactor(op, 100, 60);
  op.hacer({ tipo: "agitador", marcha: true, rpm: 40 }, true);
  op.espera(120);
  op.v(destino === "FN-551" ? "HV-551" : "HV-552", destino === "FN-551" ? 100 : 60);
  op.v("HV-506", 100);
  op.hasta(() => vol(s, "R-501") < 0.05, 3600, "aclarado al destino");
  op.hacer({ tipo: "agitador", marcha: false });
}

function descargaFN(op: Operador) {
  const s = op.s;
  op.hacer({ tipo: "agitador", marcha: true, rpm: 40 });
  op.v("HV-551V", 100);
  op.v("HV-551F", 100);
  presionReactor(op);
  op.v("HV-551", 100);
  op.v("HV-506", 100);
  op.hasta(() => {
    mantenerPresion(op);
    if (vol(s, "R-501") < 60 && s.agitador.marcha) op.hacer({ tipo: "agitador", marcha: false });
    return s.registros.finDescarga !== null;
  }, 4 * 3600, "reactor vacío");
  op.v("HV-501N", 0);
  aclarado(op, "FN-551");
  op.v("HV-551", 0);
  op.v("HV-506", 0);
  op.v("HV-551V", 0);
  filtrarFN(op, 1.0, "filtrar las aguas madres");
  ventearReactor(op);
  op.firma("descarga");
}

function ventearReactor(op: Operador) {
  const s = op.s;
  op.v("HV-501N", 0);
  op.v("HV-532", 100);
  op.hasta(() => pR(s) < ATM + 0.01, 1800, "ventear el reactor");
  s.interno.opSinManta = 0;
}

/** Velocidad de la centrífuga; con la cesta vibrando no se sube hasta que mantenimiento la revise. */
function rpmCentrifuga(op: Operador, rpm: number) {
  const s = op.s;
  if (rpm > 300 && activa(s, "vibracionC552")) op.hasta(() => !activa(s, "vibracionC552"), 3600, "revisión de la centrífuga");
  op.hacer({ tipo: "centrifuga", rpm });
}

function descargaCentrifuga(op: Operador) {
  const s = op.s;
  const C = s.rec["C-552"];
  op.hacer({ tipo: "agitador", marcha: true, rpm: 40 });
  presionReactor(op);
  op.v("HV-506", 100);
  let cargas = 0;
  const lavadoPorCarga = 150;
  while (cargas < 6) {
    // Carga de la cesta a unos 180 kg de cristal sin pasar de 300 L de líquido
    rpmCentrifuga(op, 800);
    op.hasta(() => s.cf.rpm >= 800 || activa(s, "vibracionC552"), 600, "C-552 a 800 rpm");
    op.hasta(() => {
      mantenerPresion(op);
      const libre = libreCesta(s);
      const obj = libre > 200 ? 0 : libre < 120 ? 60 : s.valvulas["HV-552"].obj;
      if (obj !== s.valvulas["HV-552"].obj) op.v("HV-552", obj);
      if (vol(s, "R-501") < 60 && s.agitador.marcha) op.hacer({ tipo: "agitador", marcha: false });
      return C.m[producto(s).claves.prS] >= P.cestaCap - 8 || s.registros.finDescarga !== null;
    }, 4 * 3600, "carga de la cesta");
    op.v("HV-552", 0);
    op.v("HV-501N", 0);
    cargas++;
    const ultima = s.registros.finDescarga !== null;
    if (ultima) {
      op.v("HV-501N", 0);
      aclarado(op, "C-552");
      op.v("HV-552", 0);
    }
    op.hasta(() => libreCesta(s) < 1, 3600, "escurrir la carga");
    // Lavado de la carga y escurrido a 1000 rpm
    const objetivo = ultima ? 300 : Math.min(300, s.registros.lavadoKg + lavadoPorCarga);
    llenarEsfera(op, "HV-512", Math.min(195, objetivo - s.registros.lavadoKg + 5));
    lavarTorta(op, "HV-552L", objetivo);
    rpmCentrifuga(op, 1000);
    op.hasta(() => libreCesta(s) < 0.5, 3600, "escurrir el lavado");
    op.espera(10 * 60);
    op.hacer({ tipo: "centrifuga", rpm: 100 });
    op.hasta(() => s.cf.rpm <= 100, 600, "C-552 a 100 rpm");
    op.hacer({ tipo: "rasquetear" });
    op.hasta(() => s.cf.rasqueteoFin === null, 600, "rasqueteo");
    if (ultima) break;
  }
  op.hacer({ tipo: "centrifuga", rpm: 0 });
  op.v("HV-506", 0);
  ventearReactor(op);
  op.firma("descarga");
}

/** Secado a vacío en el FN-551 con agua a 60 °C y las palas abajo; baja la camisa al acercarse a 55 °C. */
function secar(op: Operador) {
  const s = op.s;
  const F = s.rec["FN-551"];
  op.v("HV-551V", 0);
  op.v("HV-551N", 0);
  op.v("HV-551F", 0);
  op.hacer({ tipo: "palasFN", giro: true, abajo: true });
  op.hacer({ tipo: "camisaFN", encendida: true, consigna: 60 });
  op.hacer({ tipo: "bombaVacio", marcha: true });
  op.v("HV-551P", 100);
  for (let intento = 0; intento < 8; intento++) {
    op.hasta(() => {
      if (F.T >= 50 && s.fn.consignaCamisa > 52) op.hacer({ tipo: "camisaFN", encendida: true, consigna: 52 });
      // Con aire entrando no se evapora y el producto se calienta sin estar seco: no se da por bueno
      return F.T >= 49 && s.fn.evaporado < 1e-4 && !activa(s, "vacioFN");
    }, 16 * 3600, "producto seco (temperatura que sube)");
    op.espera(30 * 60);
    // Muestra de LOD a presión atmosférica
    op.v("HV-551P", 0);
    op.v("HV-551N", 30);
    op.hasta(() => pFN(s) >= ATM - 0.03, 1800, "romper el vacío del FN-551");
    op.v("HV-551N", 0);
    op.espera(5);
    op.hacer({ tipo: "muestra", que: "lod" });
    const m = s.muestras[s.muestras.length - 1];
    op.hasta(() => m.listo <= s.t, 3600, "resultado de LOD");
    if (m.valor <= 0.5) break;
    op.v("HV-551P", 100);
  }
  op.hacer({ tipo: "camisaFN", encendida: false });
  op.hacer({ tipo: "bombaVacio", marcha: false });
}

/* ───────────────────────────── Lotes completos ───────────────────────────── */

/** Ejecuta el guion desde el paso en curso hasta antes de `hasta` (o hasta el final). */
export function correrHasta(op: Operador, hasta: PasoId | null = null) {
  for (let i = 0; i < 40; i++) {
    const p = pasoActual(op.s);
    if (p === null || p === hasta) return;
    GUION[p](op);
    if (pasoActual(op.s) === p) {
      op.fallos.push(`no se pudo firmar el paso «${p}»`);
      return;
    }
  }
}

/** Lote bueno completo: estado final y operador (con sus fallos, que deberían ser ninguno). */
export function loteBueno(opciones: OpcionesLote = {}, responder = true) {
  const s = nuevoLote(opciones);
  const op = crearOperador(s, responder);
  correrHasta(op, null);
  return { s, op };
}

/* ───────────────────────────── Errores clásicos ───────────────────────────── */

export type ErrorClasico = {
  id: string;
  titulo: string;
  /** Paso al que hay que llegar con el lote bueno antes de cometer el error. */
  desde: PasoId;
  /** Lotes en los que tiene sentido (por defecto, los dos). */
  productos?: readonly ProductoId[];
  /** Comete el error y deja pasar el tiempo que haga falta para ver el efecto. Devuelve el resultado de la acción clave. */
  hacer: (op: Operador) => Resultado | null;
};

export const ERRORES: readonly ErrorClasico[] = [
  {
    id: "vaporSinEscalones", titulo: "Vapor a 3 bar g de golpe con el reactor frío", desde: "calentar",
    hacer(op) {
      op.hacer({ tipo: "agitador", marcha: true, rpm: 60 });
      op.v("HV-521", 100);
      op.v("HV-532", 100);
      op.espera(30);
      op.v("HV-505T", 100);
      op.hacer({ tipo: "reguladora", id: "PCV-501", modo: "AUTO", consigna: 3 });
      op.v("HV-505S", 100);
      op.espera(300);
      return null;
    },
  },
  {
    // Desde la carga de ácido acético (reactor vacío, pared a 15 °C): la gráfica admite 160 °C y la red da 162 °C. Con el
    // ácido acético ya cargado (a 20 °C, más de 17 para que no se congele) la pared sube a unos 19 °C, la gráfica admite
    // unos 164 °C y el bypass solo da el hallazgo mayor de presión: por eso el error se hace con el reactor vacío.
    id: "bypassVapor", titulo: "Vapor de red por el bypass de la reductora con el reactor vacío y frío", desde: "cargaAcetico",
    hacer(op) {
      op.v("HV-532", 100);
      op.v("HV-521", 100);
      op.espera(30);
      op.v("HV-505T", 100);
      op.v("HV-505Y", 100);
      op.espera(300);
      return null;
    },
  },
  {
    id: "cargaFria", titulo: "Agua a 15 °C con la camisa a 5 bar g", desde: "destilacion", productos: ["aas"],
    hacer(op) {
      const s = op.s;
      llenarEsfera(op, "HV-512", 50);
      op.v("HV-522", 0);
      op.v("HV-523", 100);
      camisaVapor(op, 5);
      op.hasta(() => s.camisa.p > 4.9, 1800, "camisa a 5 bar g");
      op.v("HV-512F", 30);
      op.espera(120);
      op.v("HV-512F", 0);
      return null;
    },
  },
  {
    id: "aguaConVapor", titulo: "Agua de torre en la camisa con vapor, sin drenar ni soplar", desde: "adicion",
    hacer(op) {
      // Vapor de nuevo en la camisa (como si se hubiera calentado un poco más) y, sin cerrar ni drenar, agua
      op.v("HV-505T", 100);
      op.hacer({ tipo: "reguladora", id: "PCV-501", modo: "AUTO", consigna: 1 });
      op.v("HV-505S", 100);
      op.espera(120);
      op.v("HV-505W", 100);
      op.v("HV-505R", 100);
      op.hacer({ tipo: "reguladora", id: "TV-501", modo: "MAN", salida: 100 });
      op.espera(120);
      return null;
    },
  },
  {
    id: "dosisRapida", titulo: "Adición rápida con la masa a 40 °C y calentar después con vapor", desde: "adicion",
    hacer(op) {
      const s = op.s;
      // En frío el anhídrido entra y casi no reacciona: se acumula
      camisaAgua(op, 40);
      op.hasta(() => tMasaSonda(s) <= 41, 3 * 3600, "masa a 40 °C");
      op.hacer({ tipo: "reguladora", id: "FV-511", modo: "MAN", salida: 100 });
      op.v("HV-511F", 100);
      op.hasta(() => s.registros.finAdicion !== null, 3600, "adición rápida");
      // Y luego se calienta con vapor sin vigilar: la reacción arranca de golpe
      camisaVapor(op, 1);
      op.hasta(() => s.disparo.reaccion || tMasaSonda(s) > 90, 3 * 3600, "calentar con todo el anhídrido dentro");
      op.espera(1800);
      return null;
    },
  },
  {
    // En el paracetamol la acetilación es casi instantánea: el IPC saldría bien igual
    id: "sinPostreaccion", titulo: "Saltarse la hora a 80 °C y tomar el IPC enseguida", desde: "postreaccion", productos: ["aas"],
    hacer(op) {
      const s = op.s;
      op.firma("postreaccion");
      op.hacer({ tipo: "muestra", que: "ipc" });
      op.hasta(() => s.muestras.some((m) => m.que === "ipc" && m.listo <= s.t), 4 * 3600, "resultado del IPC");
      return null;
    },
  },
  {
    id: "aguaEnCaliente", titulo: "Echar la primera agua con la masa a 80 °C y dejarla caliente", desde: "antidisolvente", productos: ["aas"],
    hacer(op) {
      const s = op.s;
      op.hacer({ tipo: "agitador", marcha: true, rpm: 60 });
      camisaVapor(op, 1);
      op.hasta(() => tMasaSonda(s) >= 80, 3 * 3600, "masa a 80 °C");
      aguaAlReactor(op, 190, 60);
      op.hasta(() => tMasaSonda(s) >= 80, 3 * 3600, "masa otra vez a 80 °C");
      cerrarVapor(op);
      op.espera(2 * 3600);
      return null;
    },
  },
  {
    id: "sinPinza", titulo: "Carga de ácido acético sin la pinza de tierra", desde: "cargaAcetico", productos: ["aas"],
    hacer(op) {
      const s = op.s;
      op.hacer({ tipo: "bombaVacio", marcha: true });
      op.v("HV-531", 100);
      op.hasta(() => pR(s) < 0.2, 3600, "vacío");
      op.v("HV-531", 0);
      op.v("HV-503", 25);
      op.espera(300);
      op.v("HV-503", 0);
      return null;
    },
  },
  {
    id: "sobrepresionEsfera", titulo: "Romper el vacío de HV-511 con N₂ y no cerrarlo", desde: "prepararHV511",
    hacer(op) {
      const s = op.s;
      op.hacer({ tipo: "pinza", id: "anhidrido", conectada: true });
      op.hacer({ tipo: "bombaVacio", marcha: true });
      op.v("HV-511P", 100);
      op.hasta(() => pEsfera(s, "HV-511") < 0.2, 1800, "vacío en HV-511");
      op.v("HV-511A", 100);
      op.hasta(() => s.anhidridoContenedor <= 0.01, 3600, "llenar HV-511");
      op.v("HV-511A", 0);
      op.v("HV-511P", 0);
      op.v("HV-511N", 100);
      op.espera(120);
      op.v("HV-511N", 0);
      return null;
    },
  },
  {
    id: "bocaConVacio", titulo: "Abrir la boca de carga con el reactor a vacío", desde: "cargaAcetico",
    hacer(op) {
      const s = op.s;
      op.hacer({ tipo: "bombaVacio", marcha: true });
      op.v("HV-531", 100);
      op.hasta(() => pR(s) < 0.2, 3600, "vacío");
      op.v("HV-531", 0);
      return op.hacer({ tipo: "boca", abrir: true }, true);
    },
  },
];

/** Prepara un lote bueno hasta el paso del error y lo comete. */
export function cometerError(id: string, opciones: OpcionesLote = {}) {
  const e = ERRORES.find((x) => x.id === id);
  if (!e) throw new Error(`No existe el error ${id}`);
  if (e.productos && !e.productos.includes(opciones.producto ?? "aas")) throw new Error(`El error ${id} no es de este lote`);
  const s = nuevoLote(opciones);
  const op = crearOperador(s);
  correrHasta(op, e.desde);
  const resultado = e.hacer(op);
  return { s, op, resultado };
}

