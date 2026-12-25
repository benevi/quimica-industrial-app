// Formato de números y horas para la pantalla de la planta de vidrio (coma decimal, hora de planta).

import { PARAMETROS as P } from "@/sim/vidrio";

export function num(v: number, d = 1): string {
  if (!Number.isFinite(v)) return "—";
  return v.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: Math.abs(v) >= 10000 });
}

/** «hh:mm» de planta (el lote empieza a las 06:00). */
export function hora(t: number, conSegundos = false): string {
  const s = Math.floor((t + P.hora0) % 86400);
  const h = Math.floor(s / 3600);
  const mi = Math.floor((s % 3600) / 60);
  const se = s % 60;
  return `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}${conSegundos ? `:${String(se).padStart(2, "0")}` : ""}`;
}

/** Día del lote (1, 2…) para que una hora de madrugada no confunda. */
export const dia = (t: number) => Math.floor((t + P.hora0) / 86400) + 1;

export function duracion(seg: number): string {
  if (seg < 90) return `${Math.round(seg)} s`;
  if (seg < 5400) return `${Math.round(seg / 60)} min`;
  return `${num(seg / 3600, 1)} h`;
}
