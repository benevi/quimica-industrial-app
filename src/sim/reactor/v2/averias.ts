// Reactor R-204 v2: cuándo aparece cada avería y qué hace en la planta (docs/plan/reactor-v2.md, apartado 7).
// FASES 1 y 2: aparición y efecto físico de las 13 de v1 y de las nuevas que tocan los tramos A y B (htValvula, htN2,
// emulsion, conductimetro, aire). La respuesta del operador (`evaluarRespuestas`), las pistas y la revisión de averías
// llegan en la fase 5; receptor, bombaCamisa y vacioBomba aparecen en la concentración (fase 3).

import { RECIPIENTES } from "./planta";
import { evento, faseInferior, litros, tmReal } from "./nucleo";
import type { FaultState, State } from "./tipos";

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
    case "nitrogeno": return r.pminConc !== null && s.inputs.lazos["PIC-204"].pModo === "presion";
    default: return false; // receptor, bombaCamisa y vacioBomba: fase 3
  }
}

function alActivar(s: State, f: FaultState) {
  switch (f.id) {
    case "sensor": s.r.tmSensorCongelado = Math.round(tmReal(s) * 10) / 10; break;
    case "agitador": s.motores["M-204"].disparado = true; break;
    case "tcuAtascada": f.dato = s.r.tcu.u; break;
    case "corte": s.r.sinCorriente = true; break;
    case "aire": s.r.sinAire = true; break;
    case "htN2": {
      // El regulador deja de abrir: el gas de cabeza de HT-211 queda encerrado (bar·L)
      const rec = s.recipientes["HT-211"];
      f.dato = rec.pGas * (RECIPIENTES["HT-211"].capacidadL - litros(rec.m));
      break;
    }
    case "conductimetro": f.dato = Math.max(25, faseInferior(s, "R-204").cond); break;
  }
}

function resolver(s: State, f: FaultState, texto: string) {
  f.estado = "resuelta";
  f.fin = s.t;
  if (f.id === "sensor") s.r.tmSensorCongelado = null;
  if (f.id === "agitador") s.motores["M-204"].disparado = false;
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
    // La emulsión se rompe sola a los 50 min de reposo
    const rd = s.fases["R-204"].reposoDesde;
    if (f.id === "emulsion" && rd !== null && s.t - rd >= 50 * 60) resolver(s, f, "La emulsión se rompe sola");
  }
}
