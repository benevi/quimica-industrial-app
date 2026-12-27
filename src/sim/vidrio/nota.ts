// Planta de vidrio: nota del lote para la revisión final. Parte los hallazgos de calidad en cuatro áreas (seguridad,
// calidad del producto, hoja y averías), da una nota de 0 a 10 a cada una, dice lo que se hizo bien y compara el
// tiempo de cada paso con el del lote de referencia (el del operador automático, `loteBueno`).
//
// Criterio de la nota (VE, didáctico): cada área parte de 10 y resta 5 por hallazgo crítico, 2 por mayor y 0,5 por
// menor. La nota del lote es la media de las áreas que han contado (averías solo si hubo alguna); con un hallazgo
// crítico no pasa de 4 (un lote rechazado no aprueba) y con uno mayor, de 8 (un lote en espera no es sobresaliente).

import { fmt } from "./materia";
import { cierreBalance, discrepancia, camposLote, revisar, salicilicoProducto, type Area, type Hallazgo } from "./hoja";
import { infoAveria } from "./averias";
import { pasosDe } from "./pasos";
import { producto } from "./productos";
import type { Destino, PasoId, ProductoId, State } from "./tipos";

export const AREAS: Record<Area, string> = {
  seguridad: "Seguridad",
  calidad: "Calidad del producto",
  hoja: "Hoja de producción (ALCOA+)",
  averias: "Averías",
};

const RESTA = { crítica: 5, mayor: 2, menor: 0.5 } as const;

/**
 * Lote de referencia: el operador automático (`loteBueno`), con los minutos de cada paso. Lo comprueba
 * `npm run check:sim-vidrio`: si cambia el motor y no cuadra, hay que poner aquí los números nuevos.
 */
export const REFERENCIA: Record<`${ProductoId}/${Destino}`, { horas: number; kg: number; minutos: Partial<Record<PasoId, number>> }> = {
  "aas/FN-551": {
    horas: 24.2,
    kg: 267.4,
    minutos: { previas: 1, inertizacion: 32, cargaAcetico: 38, cargaSolido: 42, calentar: 64, prepararHV511: 7, adicion: 83, postreaccion: 78, ipc: 31, destilacion: 57, prepararHV512: 7, antidisolvente: 37, cristalizacion: 245, prepararAislamiento: 5, descarga: 36, lavadoSecado: 512, envasado: 30, limpieza: 150 },
  },
  "aas/C-552": {
    horas: 22.2,
    kg: 261.2,
    minutos: { previas: 1, inertizacion: 32, cargaAcetico: 38, cargaSolido: 42, calentar: 64, prepararHV511: 7, adicion: 83, postreaccion: 78, ipc: 31, destilacion: 57, prepararHV512: 7, antidisolvente: 37, cristalizacion: 245, prepararAislamiento: 6, descarga: 75, lavadoSecado: 353, envasado: 30, limpieza: 149 },
  },
  "paracetamol/FN-551": {
    horas: 21.8,
    kg: 256,
    minutos: { previas: 1, inertizacion: 32, cargaAcetico: 40, cargaSolido: 36, calentar: 21, prepararHV511: 8, adicion: 81, postreaccion: 68, ipc: 31, prepararHV512: 7, cristalizacion: 273, prepararAislamiento: 5, descarga: 34, lavadoSecado: 501, envasado: 30, limpieza: 142 },
  },
  "paracetamol/C-552": {
    horas: 20,
    kg: 258.3,
    minutos: { previas: 1, inertizacion: 32, cargaAcetico: 40, cargaSolido: 36, calentar: 21, prepararHV511: 8, adicion: 81, postreaccion: 68, ipc: 31, prepararHV512: 7, cristalizacion: 273, prepararAislamiento: 6, descarga: 69, lavadoSecado: 354, envasado: 30, limpieza: 142 },
  },
};

export type NotaArea = { area: Area; titulo: string; nota: number; hallazgos: number };
export type TiempoPaso = { paso: PasoId; n: number; titulo: string; tuyo: number | null; referencia: number | null; tuyoDesde: boolean };
export type Nota = {
  total: number;
  apto: boolean;
  calificacion: string;
  areas: NotaArea[];
  aciertos: string[];
  tiempos: TiempoPaso[];
};

const redondea = (x: number) => Math.round(x * 10) / 10;

export function calificacion(n: number, critica: boolean) {
  if (critica || n < 5) return "Suspenso";
  if (n >= 9) return "Sobresaliente";
  if (n >= 7) return "Notable";
  if (n >= 6) return "Bien";
  return "Aprobado";
}

/** Nota de cada área a partir de los hallazgos. */
export function notaAreas(hallazgos: Hallazgo[], conAverias: boolean): NotaArea[] {
  const areas: Area[] = conAverias ? ["seguridad", "calidad", "hoja", "averias"] : ["seguridad", "calidad", "hoja"];
  return areas.map((area) => {
    const hs = hallazgos.filter((h) => h.area === area);
    const resta = hs.reduce((a, h) => a + RESTA[h.grav], 0);
    return { area, titulo: AREAS[area], nota: redondea(Math.max(0, 10 - resta)), hallazgos: hs.length };
  });
}

/** Lo que se hizo bien, para reforzarlo (solo de lo que ya ha pasado en el lote y, en una práctica, de sus pasos). */
function aciertos(s: State, hallazgos: Hallazgo[]): string[] {
  const lista: { paso: PasoId | null; texto: string }[] = [];
  const out = { push: (texto: string, paso: PasoId | null = null) => lista.push({ paso, texto }) };
  const pasos = pasosDe(s).map((p) => p.id);
  const desde = s.practica ? pasos.indexOf(s.practica.desde) : 0;
  const enPractica = (p: PasoId) => pasos.indexOf(p) >= desde;
  const g = s.registros;
  const h = s.hoja;
  const pr = producto(s);
  const hay = (re: RegExp) => hallazgos.some((x) => re.test(x.texto));
  if (h.firmas.inertizacion !== undefined && g.minPresionCiclos.length >= 3 && g.aireConDisolvente === 0)
    out.push(`Inertizaste con ${g.minPresionCiclos.length} ciclos de vacío y nitrógeno y no entró aire con disolvente dentro.`, "inertizacion");
  if (g.finAdicion !== null && g.iniAdicion !== null && !hay(/Adición en|en la adición|Fuga térmica|agitador durante/)) {
    const dur = (g.finAdicion - g.iniAdicion) / 60;
    out.push(`Adición de anhídrido acético en ${fmt(dur, 0)} min con la masa entre ${fmt(g.tMinAdicion ?? 0)} y ${fmt(g.tMaxAdicion ?? 0)} °C (ventana ${pr.adicion.tMin}–${pr.adicion.tMax} °C), sin acumular reactivo.`, "adicion");
  }
  if (h.firmas.postreaccion !== undefined && !hay(/Postreacción/)) out.push(`Postreacción de una hora o más a ${pr.post.tMin} °C o más.`, "postreaccion");
  const ipc = s.muestras.find((m) => m.que === "ipc");
  if (ipc && ipc.listo <= s.t && h.firmas.ipc !== undefined && h.firmas.ipc >= ipc.listo && ipc.valor <= pr.ipc.max)
    out.push(`Esperaste el resultado del IPC antes de seguir (${pr.ipc.nombre.toLowerCase()} ${fmt(ipc.valor, 2)} %, máximo ${fmt(pr.ipc.max, 1)}).`, "ipc");
  if (s.t > 3600 && !g.choqueSOP.length && !g.choqueDisparo.length && !g.golpes.length)
    out.push("Ningún choque térmico en el vidrio ni golpe de ariete en la camisa: los cambios de servicio se hicieron bien.");
  if (h.firmas.cristalizacion !== undefined && !s.interno.finos && !hay(/Enfriamiento a|Siembra a/)) out.push("Cristalización sin finos: enfriamiento lento y siembra en su ventana.", "cristalizacion");
  const lod = [...s.muestras].reverse().find((m) => m.que === "lod" && m.listo <= s.t);
  if (s.envasado.kg > 0 && lod && lod.valor <= 0.5) out.push(`Envasaste con el producto seco (LOD ${fmt(lod.valor, 2)} %, máximo 0,5).`, "envasado");
  const imp = salicilicoProducto(s);
  if (imp !== null && imp <= pr.impurezaMax) out.push(`Producto dentro de especificación de ${pr.mp.nombre} libre.`, "envasado");
  for (const a of s.averias) {
    if (a.desde === null || a.respuesta === null) continue;
    const i = infoAveria(a.id);
    const min = Math.max(0, a.respuesta - a.desde) / 60;
    out.push(`${i.titulo}: la detectaste y respondiste ${min < 1 ? "en menos de un minuto" : `a los ${fmt(min, 0)} min`}${i.avisar && a.aviso !== null ? ", con aviso" : ""}.`);
  }
  // Hoja: datos anotados que cuadran con la planta
  const anotados = camposLote(s).filter((c) => c.real && c.tipo !== "texto" && h.entradas[c.id] && enPractica(c.paso));
  const bien = anotados.filter((c) => discrepancia(s, c.id) === null);
  if (anotados.length >= 3) out.push(`${bien.length} de ${anotados.length} datos de la hoja cuadran con lo que marcaba la planta al anotarlos.`);
  if (s.t > 3600 && Math.abs(cierreBalance(s)) <= 0.5) out.push(`El balance de materia cierra (${fmt(cierreBalance(s), 2)} %).`);
  return lista.filter((x) => x.paso === null || enPractica(x.paso)).map((x) => x.texto);
}

/** Minutos de cada paso firmado frente al lote de referencia. */
export function tiempos(s: State): TiempoPaso[] {
  const ref = REFERENCIA[`${s.producto}/${s.destinoHoja}`]?.minutos ?? {};
  const pasos = pasosDe(s);
  const desde = s.practica ? s.practica.desde : null;
  const out: TiempoPaso[] = [];
  let prev: number | null = 0;
  for (const [k, p] of pasos.entries()) {
    const f = s.hoja.firmas[p.id];
    const tuyoDesde = desde !== null && k >= pasos.findIndex((x) => x.id === desde);
    const tuyo = f !== undefined && prev !== null ? Math.round((f - prev) / 60) : null;
    out.push({ paso: p.id, n: k + 1, titulo: p.titulo, tuyo, referencia: ref[p.id] ?? null, tuyoDesde: desde === null || tuyoDesde });
    prev = f ?? null;
  }
  return out;
}

/** Nota del lote: áreas, nota total, lo que se hizo bien y tiempos de cada paso. */
export function notaLote(s: State, hallazgos: Hallazgo[] = revisar(s).hallazgos): Nota {
  const conAverias = s.averias.some((a) => a.desde !== null);
  const areas = notaAreas(hallazgos, conAverias);
  const critica = hallazgos.some((h) => h.grav === "crítica");
  let total = areas.reduce((a, x) => a + x.nota, 0) / areas.length;
  if (critica) total = Math.min(total, 4);
  else if (hallazgos.some((h) => h.grav === "mayor")) total = Math.min(total, 8);
  total = redondea(total);
  return {
    total,
    apto: !critica && total >= 5,
    calificacion: calificacion(total, critica),
    areas,
    aciertos: aciertos(s, hallazgos),
    tiempos: tiempos(s),
  };
}
