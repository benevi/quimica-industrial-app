// Fichas de la planta de vidrio: qué se puede pulsar (en 3D o en la lista de equipos) y qué mandos, lecturas y
// acciones de campo tiene cada cosa. Todo sale de los datos del motor (EQUIPOS, VALVULAS); aquí solo se agrupa.

import { EQUIPOS, VALVULAS, type InfoValvula } from "@/sim/vidrio";
import type { ReguladoraId, ValvulaId } from "@/sim/vidrio";

export type AccionCampo =
  | "agitador" | "bomba" | "boca" | "saco" | "sembrar" | "muestraIPC" | "muestraLOD" | "inspeccion" | "etiqueta" | "sonda"
  | "rearmar" | "pinzaIBC" | "pinzaB32" | "cambiarIBC" | "ceroFQ" | "centrifuga" | "rasquetear" | "palas" | "camisaFN"
  | "envasar";

export type Ficha = {
  id: string;
  titulo: string;
  nombre: string;
  paraQue: string;
  valvulas: (ValvulaId | ReguladoraId)[];
  lecturas: string[];
  acciones: AccionCampo[];
  grupo: string;
};

const eq = (id: string) => EQUIPOS.find((e) => e.id === id);
const ficha = (id: string, extra: Omit<Ficha, "id" | "titulo" | "nombre" | "paraQue"> & Partial<Pick<Ficha, "nombre" | "paraQue" | "titulo">>): Ficha => ({
  id,
  titulo: extra.titulo ?? id,
  nombre: extra.nombre ?? eq(id)?.nombre ?? id,
  paraQue: extra.paraQue ?? eq(id)?.paraQue ?? "",
  ...extra,
});

export const FICHAS: readonly Ficha[] = [
  ficha("R-501", {
    grupo: "Reactor",
    valvulas: ["HV-531", "HV-532", "HV-501N", "HV-501B", "HV-503", "HV-506"],
    lecturas: ["TI-501", "TI-501A", "TI-501B", "PI-501", "PI-501G", "LI-501", "WI-501", "AI-501"],
    acciones: ["inspeccion", "muestraIPC", "sonda", "etiqueta", "rearmar"],
  }),
  ficha("M-501", {
    grupo: "Reactor",
    nombre: "Agitador del reactor",
    paraQue: "Turbina vitrificada que mueve la masa: mezcla, reparte el calor de la camisa y mantiene el cristal en suspensión.",
    valvulas: [],
    lecturas: ["SI-501", "JI-501"],
    acciones: ["agitador"],
  }),
  ficha("boca", {
    grupo: "Reactor",
    titulo: "Boca de carga",
    nombre: "Boca de carga DN 500",
    paraQue: "Por aquí entran los sacos de AX-31 y la semilla. Solo se abre a presión atmosférica y con el barrido de N₂.",
    valvulas: ["HV-501B", "HV-532"],
    lecturas: ["XI-BOCA", "PI-501G", "AI-501"],
    acciones: ["boca", "saco", "sembrar"],
  }),
  ficha("camisa", {
    grupo: "Reactor",
    titulo: "Camisa",
    nombre: "Camisa del R-501 y servicios",
    paraQue: "La camisa rodea el reactor: con vapor calienta, con agua de torre enfría. Nunca las dos cosas a la vez.",
    valvulas: ["PCV-501", "HV-505S", "HV-505Y", "HV-505T", "HV-505C", "TV-501", "HV-505W", "HV-505R", "HV-505E", "HV-505D", "HV-505N"],
    lecturas: ["TI-501J", "PI-501J", "XI-501J", "LI-505J", "PI-VAP", "TI-CW"],
    acciones: [],
  }),
  ficha("HV-511", {
    grupo: "Depósitos de adición",
    valvulas: ["HV-511P", "HV-511A", "HV-511N", "HV-511V", "HV-511F", "FV-511"],
    lecturas: ["LI-511", "PI-511", "FI-511", "ZI-511"],
    acciones: [],
  }),
  ficha("B32", {
    grupo: "Depósitos de adición",
    titulo: "Contenedor de B-32",
    nombre: "Contenedor de la disolución de B-32",
    paraQue: "De aquí aspira la esfera HV-511 la disolución de B-32 (168 kg). Antes, la pinza de tierra.",
    valvulas: ["HV-511A"],
    lecturas: [],
    acciones: ["pinzaB32"],
  }),
  ficha("HV-512", {
    grupo: "Depósitos de adición",
    valvulas: ["HV-512P", "HV-512A", "HV-512N", "HV-512V", "HV-512F", "HV-512L"],
    lecturas: ["LI-512", "PI-512"],
    acciones: [],
  }),
  ficha("E-521", { grupo: "Condensación", valvulas: ["HV-521"], lecturas: ["FI-521", "TI-521"], acciones: [] }),
  ficha("SG-522", { grupo: "Condensación", valvulas: ["HV-522"], lecturas: [], acciones: [] }),
  ficha("SG-523", { grupo: "Condensación", valvulas: ["HV-523"], lecturas: [], acciones: [] }),
  ficha("D-524", { grupo: "Condensación", valvulas: ["HV-524F"], lecturas: ["LI-524"], acciones: [] }),
  ficha("P-531", { grupo: "Servicios", valvulas: ["HV-531", "HV-511P", "HV-512P", "HV-551P"], lecturas: ["PI-531"], acciones: ["bomba"] }),
  ficha("IBC", {
    grupo: "Servicios",
    titulo: "IBC de IPA",
    nombre: "Contenedor IBC de 2-propanol (IPA)",
    paraQue: "El IPA se aspira desde el IBC con la lanza y el vacío del reactor; el contador FQ-503 mide lo que entra.",
    valvulas: ["HV-503"],
    lecturas: ["FQ-503", "LI-IBC"],
    acciones: ["pinzaIBC", "ceroFQ", "cambiarIBC"],
  }),
  ficha("servicios", {
    grupo: "Servicios",
    titulo: "Servicios",
    nombre: "Redes de vapor, agua de torre y nitrógeno",
    paraQue: "Llegan de la central de servicios: vapor de red a 5,5 bar g, agua de torre a unos 25 °C y nitrógeno a 3 bar g.",
    valvulas: [],
    lecturas: ["PI-VAP", "TI-CW", "PI-N2"],
    acciones: [],
  }),
  ficha("fondo", {
    grupo: "Aislamiento",
    titulo: "Fondo del R-501",
    nombre: "Válvula de fondo y líneas de descarga",
    paraQue: "La suspensión sale por la válvula de fondo HV-506 hacia el filtro-secador, la centrífuga o T-541.",
    valvulas: ["HV-506", "HV-551", "HV-552", "HV-541"],
    lecturas: ["LI-501"],
    acciones: [],
  }),
  ficha("FN-551", {
    grupo: "Aislamiento",
    valvulas: ["HV-551", "HV-551N", "HV-551V", "HV-551P", "HV-551F", "HV-551L", "HV-551D"],
    lecturas: ["PI-551", "AI-551", "LI-551", "TI-551", "TI-551J", "WI-ENV"],
    acciones: ["palas", "camisaFN", "muestraLOD", "envasar"],
  }),
  ficha("C-552", { grupo: "Aislamiento", valvulas: ["HV-552", "HV-552L"], lecturas: ["SI-552", "LI-552"], acciones: ["centrifuga", "rasquetear"] }),
  ficha("T-541", { grupo: "Aislamiento", valvulas: ["HV-541"], lecturas: ["LI-541"], acciones: [] }),
];

export const FICHA_POR_ID: Record<string, Ficha> = Object.fromEntries(FICHAS.map((f) => [f.id, f]));

export const infoValvula = (id: string): InfoValvula | undefined => VALVULAS.find((v) => v.id === id);

/** Ficha de una válvula suelta: la propia válvula y el equipo al que pertenece. */
export function fichaDe(id: string): Ficha | null {
  if (FICHA_POR_ID[id]) return FICHA_POR_ID[id];
  const v = infoValvula(id);
  if (!v) return null;
  return { id: v.id, titulo: v.id, nombre: v.nombre, paraQue: v.paraQue, valvulas: [v.id], lecturas: [], acciones: [], grupo: v.equipo };
}

/** Equipo «padre» de una válvula (para el enlace «ver el equipo»). */
export function padreDe(id: string): string | null {
  const v = infoValvula(id);
  if (!v) return null;
  if (["HV-505S", "HV-505Y", "HV-505W", "HV-505R", "HV-505T", "HV-505C", "HV-505D", "HV-505E", "HV-505N", "PCV-501", "TV-501"].includes(v.id)) return "camisa";
  if (["HV-551", "HV-552", "HV-541", "HV-506"].includes(v.id)) return "fondo";
  if (v.id === "HV-503") return "IBC";
  return FICHA_POR_ID[v.equipo] ? v.equipo : null;
}

/** Lecturas que muestran los instrumentos de la escena cuando la guía apunta a ellos. */
export const INSTRUMENTO_EQUIPO: Record<string, string> = {
  "PI-501": "R-501", "TI-501": "R-501", "AI-501": "R-501", "SG-522": "SG-522", "SG-523": "SG-523",
};
