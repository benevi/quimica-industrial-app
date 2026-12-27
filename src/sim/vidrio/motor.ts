// Planta de vidrio (simulador v3): estado inicial, paso de 1 s, avance con subpasos, acciones del operador y
// lecturas para la pantalla. Todo es determinista: el mismo lote con las mismas acciones da lo mismo.

import { aislamiento, libreCesta, libreFN, llenarBidon, lodFN } from "./aislamiento";
import { averiasDe, avisar, averias } from "./averias";
import { camisa, choqueTermico, pVaporEntrada, pVaporRed, reguladoras, tAguaTorre, tCamisa } from "./camisa";
import { gases, pN2, tAguaCondSalida } from "./gas";
import { anotar, firmar, verificar } from "./hoja";
import { RHO, fmt, kg, litros, masa, masaVacia, mezclar, sacarKg, sobresaturacion, solidos } from "./materia";
import { P } from "./parametros";
import { ALARMAS, LINEAS, PRIO_ALARMA, RECIPIENTES, type LineaId } from "./planta";
import { pasoActual } from "./pasos";
import { PRODUCTOS, producto } from "./productos";
import { ambiente, energia, estaticaAgitacion, quimica, quimicaEn, trasvases } from "./proceso";
import { ENCLAVAMIENTOS, seguridad } from "./seguridad";
import {
  activa, nuevoEvento, o2FN, o2R, pEsfera, pFN, pR, sinCorriente, tMasaSonda, vol,
} from "./nucleo";
import type {
  Accion, AlarmaEstado, AlarmaId, Gas, Masa, OpcionesLote, Prioridad, RecipienteId, ReguladoraId, Registros, Resultado,
  State, Valvula, ValvulaId,
} from "./tipos";

/* ───────────────────────────── Estado inicial ───────────────────────────── */

const VALVULA_IDS: readonly ValvulaId[] = [
  "HV-501N", "HV-501B", "HV-531", "HV-532", "HV-503", "HV-506",
  "HV-511A", "HV-511P", "HV-511N", "HV-511V", "HV-511F",
  "HV-512A", "HV-512P", "HV-512N", "HV-512V", "HV-512F", "HV-512L",
  "HV-521", "HV-522", "HV-523", "HV-524F",
  "HV-505S", "HV-505Y", "HV-505W", "HV-505R", "HV-505T", "HV-505C", "HV-505D", "HV-505E", "HV-505N",
  "HV-551", "HV-552", "HV-541",
  "HV-551N", "HV-551V", "HV-551P", "HV-551F", "HV-551L", "HV-551D", "HV-552L",
];

/** Aire a presión atmosférica en un volumen V (m³) a T (°C). */
function aire(V: number, T: number): Gas {
  const n = (P.pAtm * 1e5 * V) / (P.R * (T + 273.15));
  return { nN2: n * (1 - P.o2Aire), nO2: n * P.o2Aire };
}

function registrosIniciales(): Registros {
  return {
    entradaAcetico: 0, entradaSalicilico: 0, entradaAnhidrido: 0, entradaAgua: 0, entradaSemilla: 0,
    salidaVenteo: 0, salidaRecuperado: 0, salidaMuestras: 0,
    minPresionCiclos: [], o2Final: null, ciclosPendiente: false, o2MaxBoca: 0, sacos: 0,
    iniCargaAcetico: null, finCargaAcetico: null, litrosAcetico: 0, caudalMaxSinBuzo: 0,
    hora60: null, presVaporMax: 0, litrosHV511: null,
    iniAdicion: null, finAdicion: null, tMaxAdicion: null, tMinAdicion: null, anhidridoDosificado: 0,
    iniPost: null, finPost: null, tiempoPost: 0, tPost: null,
    iniDestilacion: null, finDestilacion: null, destilado: 0, pMinDest: null, tMaxDest: null, volFinalDest: null,
    litrosAguaTurbidez: null, tMaxAgua: null, anhidridoAlAgua: null, siembra: null, sobresaturacionMax: 0,
    iniEnfriamiento: null, rampaMax: 0, hora30: null, finMantenimiento: null,
    destinoUsado: null, o2Aislamiento: null, iniDescarga: null, finDescarga: null, aguasMadres: 0, lavadoKg: 0,
    iniSecado: null, tProductoMax: 0, lodFinal: null, envasadoKg: 0, salicilicoEnvasado: 0, bidones: 0, limpiezaL: 0, reflujoLimpieza: 0,
    inspeccionVidrio: null,
    choqueSOP: [], choqueDisparo: [], golpes: [], estatica: [], disparos: [], psvEsfera: [],
    pMaxR: 0, tMaxReaccion: 0, aireConDisolvente: 0, bocaSinBarrido: 0, sinPinza: 0, agitacionAltaCarga: 0,
    agitacionAltaCrist: 0, aguaRapidaCamisa: 0, perdidaCondensador: 0, tiempoSinAguaCond: 0,
  };
}

/**
 * Empieza un lote nuevo: reactor limpio, vacío y con aire, a la temperatura de la nave; servicios disponibles;
 * todas las válvulas cerradas. El lote siempre empieza por el paso 1.
 */
export function nuevoLote(opciones: OpcionesLote = {}): State {
  const T = P.tAmb;
  const pr = PRODUCTOS[opciones.producto ?? "aas"];
  const lote = opciones.lote ?? `${pr.prefijoLote}-L001`;
  const rec = {} as Record<RecipienteId, { m: Masa; T: number }>;
  for (const id of RECIPIENTES) rec[id] = { m: masaVacia(), T };
  const valvulas = {} as Record<ValvulaId, Valvula>;
  for (const id of VALVULA_IDS) valvulas[id] = { pos: 0, obj: 0 };
  const alarmas = {} as Record<AlarmaId, AlarmaEstado>;
  for (const a of ALARMAS) alarmas[a.id] = { activa: false, reconocida: true, desde: null, veces: 0 };
  const reg = (consigna: number) => ({ modo: "MAN" as const, salida: 0, consigna, rampa: 0, consignaActiva: consigna, pos: 0, integral: 0 });
  return {
    version: 1,
    t: 0,
    lote,
    producto: pr.id,
    ...(opciones.examen ? { examen: true } : {}),
    destinoHoja: opciones.destino ?? "FN-551",
    rec,
    gasR: aire((P.volTotalR + P.volCondensador + P.capD524) / 1000, T),
    gasEsfera: { "HV-511": aire((P.capEsfera + P.volGasEsfera) / 1000, T), "HV-512": aire((P.capEsfera + P.volGasEsfera) / 1000, T) },
    gasFN: aire(P.capFN / 1000, T),
    pColector: P.pAtm,
    camisa: { agua: 0, tAgua: T, gas: "aire", p: 0, tMetal: T, vaporKgs: 0, aguaKgs: 0, condensadoKgs: 0, q: 0 },
    tPared: T,
    valvulas,
    reguladoras: { "PCV-501": reg(1), "TV-501": reg(60), "FV-511": reg(170) },
    agitador: { marcha: false, consigna: 60, rpm: 0 },
    bombaVacio: false,
    boca: false,
    pinzas: { ibc: false, anhidrido: false },
    // Sin recipiente (agua de la red) no hay PPV: el límite lo da liquidoDisponible()
    ibcLitros: pr.liquido.recipiente ?? 0,
    ibcUsados: 1,
    anhidridoContenedor: pr.anhidridoBidon,
    fq503: 0,
    sonda: "A",
    sondaCongelada: null,
    fn: { retenido: masaVacia(), p: P.pAtm, tj: T, camisaOn: false, consignaCamisa: 60, palas: false, palasAbajo: false, finos: false, qFiltrado: 0, evaporado: 0, descargado: 0 },
    cf: { rpm: 0, consigna: 0, retenido: masaVacia(), cargas: 0, rasqueteoFin: null },
    envasado: { bidones: [], kg: 0 },
    muestras: [],
    alarmas,
    disparo: { choque: false, reaccion: false },
    vidrioPendiente: false,
    // Solo las averías que pueden salir en este lote (el de paracetamol no destila; la tela y la centrífuga, según el destino)
    averias: (opciones.averias ?? []).filter((id) => averiasDe(pr.id, opciones.destino ?? "FN-551").some((x) => x.id === id)).map((id) => ({ id, estado: "pendiente", desde: null, aviso: null, respuesta: null, reparada: null, dato: 0 })),
    tareas: [],
    etiqueta: "Limpio",
    caudales: {},
    registros: registrosIniciales(),
    hoja: { entradas: {}, firmas: {}, verificaciones: {} },
    eventos: [{ t: 0, texto: `Empieza el lote ${lote} (${pr.nombre}) a las 06:00.`, tipo: "info" }],
    pausa: null,
    interno: {},
  };
}

/* ───────────────────────────── Paso de 1 s ───────────────────────────── */

function moverValvulas(s: State, dt: number) {
  const v = P.carreraManual * dt;
  for (const id of VALVULA_IDS) {
    const x = s.valvulas[id];
    if (x.pos !== x.obj) x.pos += Math.max(-v, Math.min(v, x.obj - x.pos));
  }
}

function agitador(s: State, dt: number) {
  const a = s.agitador;
  if (sinCorriente(s) || activa(s, "agitadorParado")) a.marcha = false;
  const obj = a.marcha ? a.consigna : 0;
  a.rpm += Math.max(-20 * dt, Math.min(20 * dt, obj - a.rpm));
}

function tareas(s: State) {
  const quedan = [];
  for (const x of s.tareas) {
    if (x.fin > s.t) {
      quedan.push(x);
      continue;
    }
    if (x.tipo === "saco") {
      const pr = producto(s);
      const m = masa({ [pr.claves.mpS]: pr.mp.saco });
      mezclar(s.rec["R-501"], m, P.tAmb, P.cParedR);
      s.registros.entradaSalicilico += pr.mp.saco;
      s.registros.sacos++;
      nuevoEvento(s, `Saco ${s.registros.sacos} de ${pr.mp.nombre} cargado.`);
    } else if (x.tipo === "ibc") {
      s.ibcLitros = P.ibc;
      s.ibcUsados++;
      nuevoEvento(s, `PPV ${s.ibcUsados} conectado.`);
    } else if (x.tipo === "bidon") {
      const k = llenarBidon(s);
      nuevoEvento(s, `Bidón ${s.envasado.bidones.length}: ${k.toFixed(1).replace(".", ",")} kg.`);
    }
  }
  s.tareas = quedan;
}

function resultados(s: State) {
  for (const m of s.muestras) {
    if (m.listo <= s.t && !s.interno[`res${m.t}`]) {
      s.interno[`res${m.t}`] = 1;
      const txt = m.que === "ipc" ? `Resultado del IPC: ${producto(s).mp.nombre} ${m.valor.toFixed(2).replace(".", ",")} %.` : `Resultado de LOD: ${m.valor.toFixed(2).replace(".", ",")} %.`;
      nuevoEvento(s, txt, "aviso");
      if (m.que === "lod") s.registros.lodFinal = m.valor;
      if (!s.pausa) s.pausa = { t: s.t, texto: txt };
    }
  }
}

/** Lo que pasó de verdad, para la hoja y la revisión. */
function registrar(s: State, dt: number) {
  const g = s.registros;
  const paso = pasoActual(s);
  const pr = producto(s);
  const T = s.rec["R-501"].T;
  const p = pR(s) * 1000;
  // Ciclos de inertización (paso 2)
  if (paso === "inertizacion") {
    if (p < 500) {
      s.interno.enVacio = 1;
      s.interno.cicloMin = Math.min(s.interno.cicloMin ?? 1e9, p);
    } else if (p > 950 && s.interno.enVacio) {
      g.minPresionCiclos.push(Math.round(s.interno.cicloMin ?? p));
      s.interno.enVacio = 0;
      s.interno.cicloMin = 1e9;
      nuevoEvento(s, `Ciclo ${g.minPresionCiclos.length} de inertización: fondo de ${fmt(g.minPresionCiclos[g.minPresionCiclos.length - 1] / 1000 - P.pAtm, 2)} bar g.`);
    }
  }
  if (s.boca) g.o2MaxBoca = Math.max(g.o2MaxBoca, o2R(s));
  // El 4-aminofenol se oxida con el aire y da color: cuenta el tiempo en caliente con oxígeno en la cabeza (VE: 40 °C)
  const R = s.rec["R-501"].m;
  if (pr.id === "paracetamol" && R.aminofenol + R.aminofenolS > 1 && T > 40 && o2R(s) > P.o2Max) s.interno.o2Aminofenol = (s.interno.o2Aminofenol ?? 0) + dt;
  if (paso === "cargaAcetico") g.litrosAcetico = s.fq503;
  if (paso === "calentar" && g.hora60 === null && T >= pr.tCalentar - 0.5) g.hora60 = s.t;
  if (s.camisa.gas === "vapor" && s.camisa.vaporKgs > 0) g.presVaporMax = Math.max(g.presVaporMax, s.camisa.p);
  // La mínima cuenta mientras entra el anhídrido (en frío entra sin reaccionar); con la dosificación parada no se acumula
  if (g.iniAdicion !== null && g.finAdicion === null && s.t - g.iniAdicion > 300 && (s.caudales["HV511-R501"] ?? 0) > 1) {
    g.tMinAdicion = Math.min(g.tMinAdicion ?? 1e9, T);
  }
  if (g.iniAdicion !== null && g.finAdicion === null) g.tMaxAdicion = Math.max(g.tMaxAdicion ?? -1e9, T);
  // Postreacción: cuenta el tiempo con la masa a 78 °C o más (AAS) o a 55 °C o más (paracetamol)
  if (paso === "postreaccion" && T >= pr.post.tMin) {
    g.tiempoPost += dt;
    if (g.iniPost === null) g.iniPost = s.t;
    g.tPost = Math.max(g.tPost ?? 0, T);
  }
  // Destilación: el vacío más bajo y la temperatura máxima de la masa una vez pasados los 10 primeros minutos (al
  // hacer vacío sobre la masa caliente, primero hierve de golpe y se enfría hasta su temperatura de ebullición)
  if (paso === "destilacion" && (s.caudales["SG523-D524"] ?? 0) > 0) {
    g.pMinDest = Math.min(g.pMinDest ?? 1e9, p);
    if (g.iniDestilacion !== null && s.t - g.iniDestilacion > 600) g.tMaxDest = Math.max(g.tMaxDest ?? -1e9, T);
  }
  if (paso === "antidisolvente" && g.siembra === null && (s.caudales["HV512-R501"] ?? 0) > 0) g.tMaxAgua = Math.max(g.tMaxAgua ?? -1e9, T);
  if (g.tMaxAgua !== null && g.siembra === null) g.tMaxAgua = Math.max(g.tMaxAgua, T);
  const reflujo = (s.caudales["SG522-R501"] ?? 0) >= 50;
  if (paso === "limpieza" && reflujo) g.reflujoLimpieza += dt;
  if (paso === "limpieza") g.limpiezaL = s.fq503;
  if (paso === "destilacion" && g.destilado > 250 && g.finDestilacion === null) {
    s.interno.sinDest = (s.caudales["SG523-D524"] ?? 0) > 0 ? 0 : (s.interno.sinDest ?? 0) + dt;
    if (s.interno.sinDest >= 120) {
      g.finDestilacion = s.t - 120;
      g.volFinalDest = vol(s, "R-501");
      nuevoEvento(s, `Fin de la destilación: ${Math.round(g.destilado)} L destilados y ${Math.round(g.volFinalDest)} L en el reactor.`);
    }
  }
  const tv = s.reguladoras["TV-501"];
  if (paso === "cristalizacion" && g.iniEnfriamiento === null && tv.modo === "AUTO" && tv.consigna <= 35) g.iniEnfriamiento = s.t;
  if (g.iniEnfriamiento !== null && g.hora30 === null) {
    if (s.t - (s.interno.rampaT ?? g.iniEnfriamiento) >= 900) {
      const T0 = s.interno.rampaTemp ?? T;
      g.rampaMax = Math.max(g.rampaMax, ((T0 - T) * 3600) / (s.t - (s.interno.rampaT ?? g.iniEnfriamiento)));
      s.interno.rampaT = s.t;
      s.interno.rampaTemp = T;
    }
    if (s.interno.rampaTemp === undefined) {
      s.interno.rampaTemp = T;
      s.interno.rampaT = s.t;
    }
    if (T <= 30.5) {
      g.hora30 = s.t;
      g.finMantenimiento = s.t + 3600;
      nuevoEvento(s, "La masa llega a 30 °C: empieza la hora de mantenimiento.");
    }
  }
}

/** Un paso de dt segundos (dt ≤ 2). */
export function paso(s: State, dt = 1) {
  s.caudales = {};
  moverValvulas(s, dt);
  agitador(s, dt);
  reguladoras(s, dt, s.interno.fi511 ?? 0);
  gases(s, dt);
  trasvases(s, dt);
  const qCam = camisa(s, dt);
  const qReac = quimica(s, dt);
  energia(s, dt, qCam, qReac);
  aislamiento(s, dt);
  // La torta húmeda del FN-551 también reacciona: con agua y calor, el AAS disuelto en el líquido que la moja se
  // hidroliza a ácido salicílico (por eso el secado va a 55 °C como máximo). El calor de reacción ahí es despreciable.
  quimicaEn(s, s.rec["FN-551"], dt, s.fn.palas ? 20 : 0);
  ambiente(s, dt);
  choqueTermico(s);
  estaticaAgitacion(s, dt);
  seguridad(s);
  s.t += dt;
  tareas(s);
  resultados(s);
  averias(s);
  registrar(s, dt);
}

/** Avanza el estado `segundos` de planta sobre el mismo objeto. Para si hay pausa y `pararEnPausa`. */
export function avanzarEn(s: State, segundos: number, pararEnPausa = false): number {
  let hecho = 0;
  while (hecho < segundos - 1e-9) {
    const dt = Math.min(1, segundos - hecho);
    paso(s, dt);
    hecho += dt;
    if (pararEnPausa && s.pausa) break;
  }
  return hecho;
}

/* ───────────────────────────── Acciones ───────────────────────────── */

const ok: Resultado = { ok: true };
const no = (mensaje: string): Resultado => ({ ok: false, mensaje });
const cl = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Hay vapor en la camisa (o entrando): no se abre la válvula de fondo. */
const vaporEnCamisa = (s: State) => (s.camisa.gas === "vapor" && s.camisa.p > 0.1) || pVaporEntrada(s) > 0.02;

/** Aplica una acción del operador sobre el mismo objeto. */
export function actuarEn(s: State, a: Accion): Resultado {
  switch (a.tipo) {
    case "valvula": {
      const v = s.valvulas[a.id];
      if (!v) return no(`No existe la válvula ${a.id}.`);
      const obj = cl(a.abrir, 0, 100);
      if (a.id === "HV-506" && obj > 0 && vaporEnCamisa(s)) return no(ENCLAVAMIENTOS.fondo);
      if (a.id === "HV-503" && obj > 0 && s.tareas.some((x) => x.tipo === "ibc")) return no("Estás cambiando el PPV: espera a tener la lanza en el nuevo.");
      v.obj = obj;
      return ok;
    }
    case "reguladora": {
      const r = s.reguladoras[a.id as ReguladoraId];
      if (!r) return no(`No existe la reguladora ${a.id}.`);
      if (a.modo && a.modo !== r.modo) {
        r.modo = a.modo;
        r.integral = a.modo === "AUTO" ? r.pos : 0;
        if (a.modo === "MAN") r.salida = r.pos;
      }
      if (a.salida !== undefined) r.salida = cl(a.salida, 0, 100);
      if (a.consigna !== undefined) {
        const max = a.id === "PCV-501" ? P.pcvMax : a.id === "TV-501" ? 120 : 2000;
        r.consigna = cl(a.consigna, 0, max);
        if (r.rampa <= 0) r.consignaActiva = r.consigna;
      }
      if (a.rampa !== undefined) {
        r.rampa = Math.max(0, a.rampa);
        if (r.rampa > 0 && a.id === "TV-501") r.consignaActiva = tMasaSonda(s);
      }
      return ok;
    }
    case "agitador": {
      // Si no arranca, tampoco cambia la consigna (la pantalla seguiría mostrando la anterior)
      if (a.marcha) {
        if (sinCorriente(s)) return no("No hay corriente.");
        if (activa(s, "agitadorParado")) return no("El agitador ha disparado: no arranca hasta que lo revise mantenimiento.");
        if (vol(s, "R-501") < P.cargaMinima) return no(ENCLAVAMIENTOS.agitador);
      }
      if (a.rpm !== undefined) s.agitador.consigna = cl(a.rpm, 0, P.rpmMax);
      s.agitador.marcha = a.marcha;
      return ok;
    }
    case "bombaVacio":
      if (a.marcha && sinCorriente(s)) return no("No hay corriente.");
      s.bombaVacio = a.marcha;
      return ok;
    case "pinza":
      s.pinzas[a.id] = a.conectada;
      return ok;
    case "boca":
      if (a.abrir && Math.abs(pR(s) - P.pAtm) > 0.02) return no(ENCLAVAMIENTOS.boca);
      s.boca = a.abrir;
      nuevoEvento(s, a.abrir ? "Boca de carga abierta." : "Boca de carga cerrada.");
      return ok;
    case "cargarSaco": {
      if (!s.boca) return no("Abre primero la boca de carga.");
      if (s.tareas.some((x) => x.tipo === "saco")) return no("Espera a terminar el saco que estás cargando.");
      const pedidos = s.registros.sacos + s.tareas.filter((x) => x.tipo === "saco").length;
      const sacos = producto(s).mp.sacos;
      if (pedidos >= sacos) return no(`Ya no quedan sacos en el palé (la hoja pide ${sacos}).`);
      s.tareas.push({ tipo: "saco", fin: s.t + P.cargaSaco });
      return ok;
    }
    case "cambiarIBC":
      if (producto(s).liquido.recipiente === null) return no(`En este lote el ${producto(s).liquido.nombre} llega ${producto(s).liquido.origen}: no hay PPV que cambiar.`);
      if (s.valvulas["HV-503"].pos > 0.5) return no("Cierra HV-503 antes de sacar la lanza del PPV.");
      if (s.tareas.some((x) => x.tipo === "ibc")) return no("Ya estás cambiando el PPV.");
      s.tareas.push({ tipo: "ibc", fin: s.t + P.cambioIBC });
      return ok;
    case "ponerACeroFQ503":
      s.fq503 = 0;
      return ok;
    case "sembrar": {
      if (!s.boca) return no("La semilla se echa por la boca de carga: ábrela con el barrido de N₂.");
      const k = cl(a.kg, 0, 5);
      const m = masa({ [producto(s).claves.prS]: k });
      mezclar(s.rec["R-501"], m, P.tAmb, P.cParedR);
      s.registros.entradaSemilla += k;
      if (s.registros.siembra === null) {
        s.registros.siembra = { t: s.t, T: s.rec["R-501"].T, kg: k };
        s.registros.litrosAguaTurbidez = s.interno.aguaAlReactor ?? 0;
      }
      nuevoEvento(s, `Siembra de ${k.toFixed(2).replace(".", ",")} kg de ${producto(s).corto}.`);
      return ok;
    }
    case "muestra": {
      if (a.que === "ipc") {
        const R = s.rec["R-501"];
        if (vol(s, "R-501") < 50) return no("No hay masa en el reactor.");
        // Área de la materia prima frente a la del producto (simplificación: moles)
        const { mp, mpS, pr, prS } = producto(s).claves;
        const nS = (R.m[mp] + R.m[mpS]) / producto(s).mp.mm;
        const nP = (R.m[pr] + R.m[prS]) / producto(s).pr.mm;
        const valor = nS + nP > 0 ? (100 * nS) / (nS + nP) : 0;
        const sale = sacarKg(R.m, P.muestraKg);
        s.registros.salidaMuestras += kg(sale);
        const lab = s.averias.some((x) => x.id === "laboratorio" && x.estado !== "resuelta") ? P.ipcLabAveria : P.ipcLab;
        s.muestras.push({ que: "ipc", t: s.t, listo: s.t + lab, valor: Math.round(valor * 1000) / 1000 });
        nuevoEvento(s, "Muestra de IPC al laboratorio.");
        return ok;
      }
      const F = s.rec["FN-551"];
      const prS = producto(s).claves.prS;
      if (F.m[prS] < 1) return no("No hay torta en el FN-551.");
      if (Math.abs(pFN(s) - P.pAtm) > 0.05) return no("Rompe el vacío con N₂ hasta la presión atmosférica antes de abrir el tomamuestras.");
      const valor = lodFN(s);
      const fr = 0.1 / (F.m[prS] + kg(s.fn.retenido));
      const sale = sacarKg(F.m, kg(F.m) * fr);
      sacarKg(s.fn.retenido, kg(s.fn.retenido) * fr);
      s.registros.salidaMuestras += kg(sale);
      s.muestras.push({ que: "lod", t: s.t, listo: s.t + P.lodLab, valor: Math.round(valor * 1000) / 1000 });
      nuevoEvento(s, "Muestra de LOD al laboratorio.");
      return ok;
    }
    case "sonda":
      s.sonda = a.usar;
      nuevoEvento(s, `Control de temperatura con la sonda ${a.usar}.`);
      return ok;
    case "centrifuga":
      if (a.rpm > 0 && sinCorriente(s)) return no("No hay corriente.");
      s.cf.consigna = cl(a.rpm, 0, 1000);
      return ok;
    case "rasquetear":
      if (s.cf.rpm > 100) return no("La rasqueta solo entra con la cesta a 100 rpm o menos.");
      if (s.rec["C-552"].m[producto(s).claves.prS] <= P.talonCesta + 0.5) return no("No hay torta en la cesta.");
      if (s.cf.rasqueteoFin !== null) return no("Ya se está rasqueteando.");
      s.cf.rasqueteoFin = s.t + P.rasqueteo;
      return ok;
    case "palasFN":
      s.fn.palas = a.giro;
      s.fn.palasAbajo = a.abajo;
      return ok;
    case "camisaFN":
      s.fn.camisaOn = a.encendida;
      if (a.consigna !== undefined) s.fn.consignaCamisa = cl(a.consigna, 10, 90);
      return ok;
    case "envasarBidon":
      if (s.valvulas["HV-551D"].pos < 50) return no("Abre la válvula de descarga HV-551D.");
      if (!s.fn.palas) return no("Las palas tienen que girar para empujar el producto.");
      if (Math.abs(pFN(s) - P.pAtm) > 0.05) return no("El FN-551 tiene que estar a presión atmosférica.");
      if (s.tareas.some((x) => x.tipo === "bidon")) return no("Termina el bidón que estás llenando.");
      if (s.rec["FN-551"].m[producto(s).claves.prS] <= P.talonFN + 0.5) return no("No queda producto en el FN-551.");
      s.tareas.push({ tipo: "bidon", fin: s.t + P.envasarSeg });
      return ok;
    case "inspeccionarVidrio": {
      const paso = pasoActual(s);
      if (paso === "limpieza" || paso === null) {
        const poro = s.averias.find((x) => x.id === "poroVidrio");
        if (poro && poro.estado === "pendiente") {
          poro.estado = "activa";
          poro.desde = s.t;
          nuevoEvento(s, "La inspección del vidrio encuentra algo raro.", "averia");
        }
        s.registros.inspeccionVidrio = (poro && poro.estado !== "pendiente") || s.vidrioPendiente ? "poro" : "ok";
        nuevoEvento(s, s.registros.inspeccionVidrio === "poro" ? "Inspección: hay un punto oscuro con aureola en el vidrio." : "Inspección del vidrio: sin daños visibles.");
      } else {
        s.interno.inspeccionInicial = s.t;
        nuevoEvento(s, s.vidrioPendiente ? "Inspección: el vidrio está pendiente de revisión tras un choque térmico." : "Inspección del vidrio: sin daños visibles.");
      }
      return ok;
    }
    case "etiqueta":
      s.etiqueta = a.valor;
      return ok;
    case "avisar": {
      const n = avisar(s);
      nuevoEvento(s, `Aviso a ${a.a === "jefe" ? "jefe de turno" : "mantenimiento"}${a.texto ? `: ${a.texto}` : ""}${n ? "" : " (no había averías nuevas)"}.`);
      return ok;
    }
    case "rearmar": {
      const tah = producto(s).tah;
      if (s.disparo.reaccion && s.rec["R-501"].T > tah) return no(`La masa sigue por encima de ${tah} °C: no se puede rearmar todavía.`);
      s.disparo.choque = false;
      s.disparo.reaccion = false;
      nuevoEvento(s, "Enclavamientos rearmados.");
      return ok;
    }
    case "reconocer":
      for (const [id, x] of Object.entries(s.alarmas)) if (!a.alarma || a.alarma === id) x.reconocida = true;
      return ok;
    case "anotar": {
      const e = anotar(s, a.campo, a.valor);
      return e ? no(e) : ok;
    }
    case "firmar": {
      const e = firmar(s, a.paso);
      if (!e) nuevoEvento(s, `Paso «${a.paso}» firmado.`);
      return e ? no(e) : ok;
    }
    case "verificar": {
      const e = verificar(s, a.paso);
      return e ? no(e) : ok;
    }
  }
}

/* ───────────────────────────── Lecturas para la pantalla ───────────────────────────── */

export type Lectura = {
  tag: string;
  nombre: string;
  valor: number | string;
  unidad: string;
  decimales: number;
  /** Prioridad de la alarma activa de este instrumento (null si no hay). */
  alarma: Prioridad | null;
};

const ALARMA_TAG: Partial<Record<string, AlarmaId[]>> = {
  "TI-501": ["TAHH-501", "TAH-501", "TDA-501"], "PI-501": ["PAHH-501", "PAH-501"], "PI-501J": ["PSV-501J", "PAH-501J"],
  "TI-501J": ["TSAHH-501", "TSA-501", "JHA-501"], "AI-501": ["OAH-501"], "FI-521": ["FAL-521"], "TI-521": ["TAH-521"],
  "LI-524": ["LAHH-524", "LAH-524"], "LI-541": ["LAH-541"], "PI-511": ["PSV-511", "PAH-511"], "PI-512": ["PSV-512", "PAH-512"],
  "SI-501": ["SAL-501"], "PI-531": ["PAL-531"], "PI-N2": ["PAL-N2"], "PI-VAP": ["PAL-VAP"], "TI-551": ["TAH-551"], "LI-551": ["LAH-551"],
};

/** Todos los instrumentos con su valor, unidad y alarma. */
export function lecturas(s: State): Record<string, Lectura> {
  const R = s.rec["R-501"];
  const out: Record<string, Lectura> = {};
  const L = (tag: string, nombre: string, valor: number | string, unidad: string, decimales = 1) => {
    const ids = ALARMA_TAG[tag] ?? [];
    const act = ids.find((id) => s.alarmas[id].activa);
    out[tag] = { tag, nombre, valor: typeof valor === "number" ? Math.round(valor * 10 ** decimales) / 10 ** decimales : valor, unidad, decimales, alarma: act ? PRIO_ALARMA[act] : null };
  };
  const corte = sinCorriente(s);
  L("TI-501", `Temperatura de la masa (sonda ${s.sonda})`, tMasaSonda(s), "°C");
  L("TI-501A", "Temperatura de la masa, sonda A", tMasaSonda(s, "A"), "°C");
  L("TI-501B", "Temperatura de la masa, sonda B (fondo)", tMasaSonda(s, "B"), "°C");
  L("TI-501J", "Temperatura de la camisa", tCamisa(s), "°C");
  // Las presiones se leen como en un manovacuómetro de planta: relativas a la atmósfera, el vacío en negativo.
  L("PI-501", "Presión de la cabeza (manovacuómetro)", pR(s) - P.pAtm, "bar g", 2);
  L("PI-501J", "Presión de la camisa", s.camisa.p, "bar g", 2);
  L("XI-501J", "Qué hay en la camisa", s.camisa.gas === "vapor" && s.camisa.p > 0.02 ? "vapor" : s.camisa.agua > 700 ? "agua" : s.camisa.agua > 50 ? "agua o condensado (parcial)" : s.camisa.gas === "n2" ? "vacía con N₂" : "vacía", "");
  L("LI-505J", "Agua o condensado en la camisa", s.camisa.agua, "L", 0);
  L("LI-501", "Volumen en el reactor", vol(s, "R-501"), "L", 0);
  L("WI-501", "Peso del contenido (células de carga)", kg(R.m), "kg", 0);
  L("AI-501", "Oxígeno en la cabeza", o2R(s), "%", 1);
  L("SI-501", "Velocidad del agitador", corte ? 0 : s.agitador.rpm, "rpm", 0);
  L("JI-501", "Potencia del agitador", corte || vol(s, "R-501") < 1 ? 0 : P.kWAgitador * Math.pow(s.agitador.rpm / P.rpmMax, 3) * Math.min(1, vol(s, "R-501") / P.cargaMinima), "kW", 1);
  L("PI-531", "Vacío del colector (P-531)", s.pColector - P.pAtm, "bar g", 2);
  L("LI-511", "Graduación de HV-511", vol(s, "HV-511"), "L", 0);
  L("PI-511", "Presión de HV-511", pEsfera(s, "HV-511") - P.pAtm, "bar g", 2);
  L("LI-512", "Graduación de HV-512", vol(s, "HV-512"), "L", 0);
  L("PI-512", "Presión de HV-512", pEsfera(s, "HV-512") - P.pAtm, "bar g", 2);
  L("FI-511", "Caudal de anhídrido acético (FV-511)", s.interno.fi511 ?? 0, "L/h", 0);
  L("ZI-511", "Abertura de FV-511", s.reguladoras["FV-511"].pos, "%", 0);
  L("ZI-501S", "Abertura de PCV-501", s.reguladoras["PCV-501"].pos, "%", 0);
  L("ZI-501W", "Abertura de TV-501", s.reguladoras["TV-501"].pos, "%", 0);
  const pr = producto(s);
  L("FQ-503", `Contador de carga de ${pr.liquido.nombre}`, s.fq503, "L", 0);
  if (pr.liquido.recipiente !== null) L("LI-PPV", `${pr.liquido.nombre[0].toUpperCase()}${pr.liquido.nombre.slice(1)} que queda en el PPV`, s.ibcLitros, "L", 0);
  L("FI-521", "Agua de torre al condensador (rotámetro)", (s.interno.aguaCond ?? 0) * 3.6, "m³/h", 1);
  L("TI-521", "Agua de salida del condensador", tAguaCondSalida(s), "°C");
  L("LI-524", "Graduación de D-524", vol(s, "D-524"), "L", 0);
  L("LI-541", "Nivel de T-541", vol(s, "T-541"), "L", 0);
  L("PI-N2", "Presión del nitrógeno de red", pN2(s) - P.pAtm, "bar g", 1);
  L("PI-VAP", "Presión del vapor de red", pVaporRed(s), "bar g", 1);
  L("TI-CW", "Temperatura del agua de torre", tAguaTorre(s), "°C");
  L("PI-551", "Presión del FN-551 (manovacuómetro)", pFN(s) - P.pAtm, "bar g", 2);
  L("TI-551", "Temperatura del producto en el FN-551", s.rec["FN-551"].T, "°C");
  L("TI-551J", "Agua de la camisa del FN-551", s.fn.tj, "°C");
  L("LI-551", "Líquido sobre la torta del FN-551", libreFN(s), "L", 0);
  L("AI-551", "Oxígeno en el FN-551", o2FN(s), "%", 1);
  L("SI-552", "Velocidad de la cesta de C-552", s.cf.rpm, "rpm", 0);
  L("LI-552", "Líquido en la cesta de C-552", libreCesta(s), "L", 0);
  L("WI-ENV", "Báscula de envasado", s.envasado.kg, "kg", 1);
  L("XI-BOCA", "Boca de carga", s.boca ? "abierta" : "cerrada", "");
  return out;
}

/* ───────────────────────────── Flujos y niveles ───────────────────────────── */

export type Flujo = {
  activo: boolean;
  caudal: number;
  unidad: string;
  /** Solo en los tubos de vidrio y la carga desde las esferas: lo que se ve. */
  aspecto?: "nada" | "gotas" | "chorro" | "empañado";
};

const UNIDAD_LINEA: Partial<Record<LineaId, string>> = {
  "IBC-R501": "L/min", "ANH-HV511": "L/min", "AP-HV512": "L/min", "AGUA-E521": "m³/h", "AGUA-CAMISA": "m³/h",
  "CAMISA-RETORNO": "m³/h", "DRENAJE-CAMISA": "m³/h", "VAPOR-CAMISA": "kg/h", "BYPASS-VAPOR": "kg/h", "CONDENSADO": "kg/h",
  "R501-E521": "kg/h", "N2-R501": "Nm³/h", "R501-VENTEO": "Nm³/h", "R501-VACIO": "Nm³/h", "N2-CAMISA": "Nm³/h",
  "N2-FN551": "Nm³/h", "FN551-VACIO": "Nm³/h", "HV511-VACIO": "Nm³/h", "HV512-VACIO": "Nm³/h", "N2-HV511": "Nm³/h",
  "N2-HV512": "Nm³/h", "C552-FN551": "kg", "FN551-ENVASADO": "kg",
};

function aspecto(Lh: number): "nada" | "gotas" | "chorro" {
  return Lh < P.sgGotas ? "nada" : Lh < P.sgChorro ? "gotas" : "chorro";
}

/** Qué líneas llevan algo y cuánto (último segundo). */
export function flujos(s: State): Record<LineaId, Flujo> {
  const out = {} as Record<LineaId, Flujo>;
  for (const l of LINEAS) {
    const q = s.caudales[l] ?? 0;
    out[l] = { activo: q > 1e-6, caudal: Math.round(q * 10) / 10, unidad: UNIDAD_LINEA[l] ?? "L/h" };
  }
  out["SG522-R501"].aspecto = aspecto(s.caudales["SG522-R501"] ?? 0);
  out["SG523-D524"].aspecto = activa(s, "sg523Empanado") ? "empañado" : aspecto(s.caudales["SG523-D524"] ?? 0);
  out["HV511-R501"].aspecto = aspecto(s.caudales["HV511-R501"] ?? 0);
  out["HV512-R501"].aspecto = aspecto(s.caudales["HV512-R501"] ?? 0);
  return out;
}

export type Nivel = {
  litros: number;
  capacidad: number;
  fraccion: number;
  kg: number;
  solidoKg: number;
  temperatura: number;
  /** Lo que se ve por la mirilla o el vidrio. */
  aspecto: "vacío" | "transparente" | "turbidez incipiente" | "suspensión" | "sólido sin disolver" | "torta";
};

const CAPACIDAD: Record<RecipienteId, number> = {
  "R-501": P.volTotalR, "HV-511": P.capEsfera, "HV-512": P.capEsfera, "D-524": P.capD524, "T-541": P.capT541,
  "FN-551": P.capFN, "C-552": 400,
};

/** Nivel, sólidos y aspecto de cada recipiente. */
export function niveles(s: State): Record<RecipienteId, Nivel> {
  const out = {} as Record<RecipienteId, Nivel>;
  const { mpS, prS } = producto(s).claves;
  for (const id of RECIPIENTES) {
    const r = s.rec[id];
    const L = litros(r.m);
    const sol = solidos(r.m);
    let asp: Nivel["aspecto"] = L < 0.5 ? "vacío" : "transparente";
    if (L >= 0.5) {
      if (r.m[mpS] > 1 && r.m[mpS] >= r.m[prS]) asp = "sólido sin disolver";
      else if (r.m[prS] > 5) asp = id === "FN-551" || id === "C-552" ? "torta" : "suspensión";
      else if (r.m[prS] > 0.05 || (id === "R-501" && sobresaturacion(r.m, r.T, s.producto) >= P.turbidez)) asp = "turbidez incipiente";
    }
    if ((id === "FN-551" || id === "C-552") && r.m[prS] > 5 && litros(r.m) - r.m[prS] / RHO[prS] < 1) asp = "torta";
    out[id] = { litros: L, capacidad: CAPACIDAD[id], fraccion: Math.min(1, L / CAPACIDAD[id]), kg: kg(r.m), solidoKg: sol, temperatura: r.T, aspecto: asp };
  }
  return out;
}

export type AlarmaVista = { id: AlarmaId; texto: string; prio: Prioridad; desde: number | null; reconocida: boolean; queHacer: string };

/** Alarmas activas, primero las de más prioridad. */
export function alarmas(s: State): AlarmaVista[] {
  const orden: Record<Prioridad, number> = { alta: 0, media: 1, baja: 2 };
  return ALARMAS.filter((a) => s.alarmas[a.id].activa)
    .map((a) => ({ id: a.id, texto: a.texto, prio: a.prio, desde: s.alarmas[a.id].desde, reconocida: s.alarmas[a.id].reconocida, queHacer: a.queHacer }))
    .sort((x, y) => orden[x.prio] - orden[y.prio]);
}



/* ───────────────────────────── API pura ───────────────────────────── */

/** Copia profunda del estado (es JSON puro). */
export const clonar = (s: State): State => structuredClone(s);

/** Avanza `segundos` de planta en pasos de 1 s sobre una copia y la devuelve (no toca `s`). */
export function avanzar(s: State, segundos: number): State {
  const n = clonar(s);
  avanzarEn(n, segundos);
  return n;
}

/** Aplica una acción sobre una copia: devuelve el estado nuevo y si se pudo hacer (con el motivo si no). */
export function actuar(s: State, a: Accion): { s: State; resultado: Resultado } {
  const n = clonar(s);
  const resultado = actuarEn(n, a);
  return { s: n, resultado };
}

/** Devuelve la pausa pendiente (algo que conviene mirar) y la borra. */
export function tomarPausa(s: State): { t: number; texto: string } | null {
  const p = s.pausa;
  s.pausa = null;
  return p;
}
