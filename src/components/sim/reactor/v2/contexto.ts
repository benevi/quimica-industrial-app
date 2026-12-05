"use client";

import { createContext, useContext } from "react";
import type { AreaId, Comando, Flujo, LazoId, Lectura, LineaId, Mirilla, MotorId, RecipienteId, State, TotalizadorId, ValvulaId, ValvulaLazoId } from "@/sim/reactor/v2/tipos";

/** Lo que se puede elegir en el sinóptico; cada cosa abre su faceplate (panel de mando). */
export type Sel =
  | { k: "valvula"; id: ValvulaId }
  | { k: "reguladora"; id: ValvulaLazoId }
  | { k: "recipiente"; id: RecipienteId }
  | { k: "motor"; id: MotorId }
  | { k: "lazo"; id: LazoId }
  | { k: "tcu" }
  | { k: "totalizador"; id: TotalizadorId }
  | { k: "mirilla"; id: Mirilla }
  | { k: "lectura"; tag: string }
  | { k: "equipo"; id: string };

export const selKey = (s: Sel | null) => (s ? `${s.k}:${"id" in s ? s.id : "tag" in s ? s.tag : ""}` : "");

export type Sim = {
  s: State;
  lec: Record<string, Lectura>;
  flu: Record<LineaId, Flujo>;
  sel: Sel | null;
  elegir: (x: Sel) => void;
  /** Manda un comando al motor. Devuelve null si se hizo o el motivo del rechazo. */
  mandar: (c: Comando) => string | null;
  irArea: (a: AreaId) => void;
  /** Vuelve a pintar tras cambiar el estado con una función del motor que no es `mandar` (avisar, pedirPista). */
  refrescar: () => void;
};

export const SimCtx = createContext<Sim | null>(null);

export function useSim(): Sim {
  const v = useContext(SimCtx);
  if (!v) throw new Error("SimCtx sin proveedor");
  return v;
}
