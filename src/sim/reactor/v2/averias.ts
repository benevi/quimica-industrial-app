// Reactor R-204 v2: cuándo aparece cada avería y qué hace en la planta (docs/plan/reactor-v2.md, apartado 7).
// Aparición y efecto físico de las 21 averías. La respuesta del operador está en `evaluarRespuestas` (al final).

import { RECIPIENTES } from "./planta";
import { evento, faseInferior, litros, tmReal } from "./nucleo";
import { lodFN } from "./aislamiento";
import type { Fault, FaultState, State } from "./tipos";

function disparo(s: State, f: FaultState): boolean {
  const r = s.registros;
  const enAd = r.inicioAdicion !== null && r.finAdicion === null;
  const minAd = r.inicioAdicion !== null ? (s.t - r.inicioAdicion) / 60 : 0;
  const antes = r.inicioAdicion === null;
  const tm = tmReal(s);
  switch (f.id) {
    case "vacio": return s.motores["P-206"].funciona;
    case "camisaSucia": return true;
    case "sensor": return tm > 45 && antes;
    case "disco": return tm > 55 && antes;
    case "tcuAtascada": return tm > 58 && antes && s.r.tcu.u > 20;
    case "caudalimetro": return enAd && minAd > 1;
    case "agua": return enAd && minAd > 15;
    case "agitador": return enAd && minAd > 30;
    case "valvulaB": return r.finAdicion !== null && !s.motores["P-205"].funciona;
    case "condensador": return r.tiempoReflujo > 20 * 60;
    case "corte": return r.tiempoReflujo > 45 * 60;
    case "barrera": return r.tiempoReflujo > 60 * 60;
    case "htValvula":
    case "htN2": return s.caudales["HT211-R204"] > 0;
    case "emulsion": return r.co2Total > 0 && !r.decantaciones.some((d) => d.desde === "R-204") && s.fases["R-204"].reposoDesde !== null;
    case "conductimetro": return s.caudales["R204-FONDO"] > 0 && faseInferior(s, "R-204").tipo === "acuosa";
    case "aire": return s.totales["WQ-212"] > 100;
    case "nitrogeno": return r.pminConc !== null && r.volDestilado > 600; // al final de la concentración, antes de romper el vacío
    case "receptor": return s.valvulas["XV-204D"].pos > 5;
    case "bombaCamisa": return r.volDestilado > 300 && s.motores["P-206"].funciona;
    case "vacioBomba": return r.volDestilado > 150 && s.motores["P-206"].funciona;
    // Aislamiento y secado (apartado 14.6)
    case "telaRota": return r.cargasC215.length >= 1 && s.caudales["P207-C215"] > 0;
    case "vacioSecado": return r.iniSecadoFN !== null && s.t - r.iniSecadoFN > 300 && s.motores["P-211"].funciona && s.valvulas["XV-210P"].pos > 50;
    case "agitadorSecador": return r.iniSecadoFN !== null && s.motores["M-210"].funciona && s.fn.altura < 60 && lodFN(s) < 10;
    case "sondaTorta": return r.iniEnfriado !== null && s.recipientes["FN-210"].T < 50;
    case "bascula": return r.iniEnfriado !== null; // antes de verificarla para envasar
    default: return false;
  }
}

function alActivar(s: State, f: FaultState) {
  switch (f.id) {
    case "sensor": s.r.tmSensorCongelado = Math.round(tmReal(s) * 10) / 10; break;
    case "agitador": s.motores["M-204"].disparado = true; break;
    case "tcuAtascada": f.dato = s.r.tcu.u; break;
    case "corte": s.r.sinCorriente = true; break;
    case "aire": s.r.sinAire = true; break;
    case "bombaCamisa": s.motores["P-204J"].disparado = true; break;
    case "htN2": {
      // El regulador deja de abrir: el gas de cabeza de HT-211 queda encerrado (bar·L)
      const rec = s.recipientes["HT-211"];
      f.dato = rec.pGas * (RECIPIENTES["HT-211"].capacidadL - litros(rec.m));
      break;
    }
    case "conductimetro": f.dato = Math.max(25, faseInferior(s, "R-204").cond); break;
    case "telaRota": evento(s, "C-215: el filtrado sale turbio"); break;
  }
}

function resolver(s: State, f: FaultState, texto: string) {
  f.estado = "resuelta";
  f.fin = s.t;
  if (f.id === "sensor") s.r.tmSensorCongelado = null;
  if (f.id === "agitador") s.motores["M-204"].disparado = false;
  if (f.id === "bombaCamisa") s.motores["P-204J"].disparado = false;
  evento(s, texto);
}

export function activarAverias(s: State) {
  for (const f of s.faults) {
    if (f.estado === "pendiente" && disparo(s, f)) {
      f.estado = "activa";
      f.desde = s.t;
      alActivar(s, f);
    }
    if (f.estado !== "activa") continue;
    if (f.reparacion !== null && s.t >= f.reparacion) {
      resolver(s, f, "Mantenimiento da por resuelta la avería");
      continue;
    }
    if (f.id === "barrera") s.r.barrera = Math.max(0, s.r.barrera - 40 / 3600);
    // El corte de corriente vuelve solo a los 3 min; todo arranca parado y los lazos en manual (v1)
    if (f.id === "corte" && f.desde !== null && s.t - f.desde >= 180) {
      s.r.sinCorriente = false;
      resolver(s, f, "Vuelve la corriente: motores y bombas parados");
      for (const m of Object.keys(s.inputs.motores) as (keyof typeof s.inputs.motores)[]) s.inputs.motores[m] = false;
      const l = s.inputs.lazos;
      l["TIC-204"].on = false;
      l["TIC-204J"].modo = "MAN";
      l["TIC-204J"].out = 0;
      s.r.tcu.iMasa = 0;
      s.r.tcu.iJacket = 0;
    }
    // Falta de aire de instrumentos 5 min; al volver, nada se reabre solo (las XV quedaron en su posición de fallo)
    if (f.id === "aire" && f.desde !== null && s.t - f.desde >= 300) {
      s.r.sinAire = false;
      for (const v of Object.keys(s.inputs.valvulas) as (keyof typeof s.inputs.valvulas)[]) {
        if (v.startsWith("XV-")) s.inputs.valvulas[v] = s.valvulas[v].cmd;
      }
      resolver(s, f, "Vuelve el aire de instrumentos: las válvulas automáticas siguen en su posición de fallo");
    }
    // La tela de la cesta se cambia con la cesta vacía y parada (20 min desde que se avisa)
    if (f.id === "telaRota" && f.aviso !== null && s.cf.rpm === 0 && s.recipientes["C-215"].m.ax22s < 5 && s.t - f.aviso >= 20 * 60) {
      resolver(s, f, "Mantenimiento cambia la tela de la cesta de C-215");
    }
    // La emulsión se rompe sola a los 50 min de reposo
    const rd = s.fases["R-204"].reposoDesde;
    if (f.id === "emulsion" && rd !== null && s.t - rd >= 50 * 60) resolver(s, f, "La emulsión se rompe sola");
  }
}

const URGENTES: Fault[] = ["agua", "agitador", "condensador", "caudalimetro", "sensor", "tcuAtascada", "valvulaB", "corte", "htValvula", "bombaCamisa", "telaRota", "agitadorSecador"];

/** Comprueba si el operador ya ha hecho lo que pide cada avería (la revisión lo lee en `respuesta`). */
export function evaluarRespuestas(s: State) {
  const i = s.inputs;
  const r = s.registros;
  for (const f of s.faults) {
    if (f.respuesta !== null || f.desde === null || f.estado === "pendiente") continue;
    // En las urgentes, lo que se haga pasada una hora no cuenta como respuesta
    if (URGENTES.includes(f.id) && s.t - f.desde > 3600) continue;
    const avisado = f.aviso !== null;
    let ok: boolean;
    switch (f.id) {
      case "agua": ok = r.finAdicion === null && (i.frio === "glicol" || (!i.motores["P-205"] && !s.trips.includes("I-02") && r.maxTm < 80)); break;
      case "agitador": ok = !i.motores["P-205"] && avisado; break;
      case "sensor": ok = i.sondaControl === "B"; break;
      case "condensador": ok = s.r.tcu.u <= 0 || !i.lazos["TIC-204"].on || i.lazos["TIC-204"].sp < 100 || i.lazos["TIC-204J"].modo === "MAN"; break;
      case "barrera": ok = avisado && s.r.barrera >= 40; break;
      case "valvulaB": ok = s.valvulas["HV-205"].pos <= 5; break;
      case "caudalimetro": ok = avisado && (!i.motores["P-205"] || i.lazos["FIC-205"].sp <= 480); break;
      case "corte": ok = f.estado === "resuelta" && s.r.rpm > 45; break;
      case "htValvula": ok = avisado && s.valvulas["HV-211"].pos <= 5; break;
      case "htN2": ok = avisado && i.valvulas["XV-211"] === 0; break;
      case "emulsion": ok = avisado && !r.decantaciones.some((d) => d.desde === "R-204" && d.reposo < 30 * 60); break;
      case "conductimetro": ok = avisado && !r.decantaciones.some((d) => d.kgAx22 > 5); break;
      case "receptor": ok = avisado && i.valvulas["XV-204D"] === 0; break;
      case "bombaCamisa": ok = s.motores["P-204JB"].funciona; break;
      case "vacioBomba": ok = avisado && i.lazos["TIC-204"].sp <= 70; break;
      case "telaRota": ok = avisado && !s.motores["P-207"].funciona; break;
      case "vacioSecado": ok = avisado && s.valvulas["XV-210P"].pos <= 5 && s.fn.p >= 0.9; break; // romper el vacío con N₂: deja de entrar aire
      case "agitadorSecador": ok = avisado && s.fn.alturaSp >= 90; break;
      case "bascula": ok = avisado && s.envasado.cerrados.every((e) => e.t < (f.desde ?? 0)); break;
      default: ok = avisado; // vacio, disco, nitrogeno, camisaSucia, tcuAtascada, aire: lo primero es avisar
    }
    if (ok) f.respuesta = s.t;
  }
}
