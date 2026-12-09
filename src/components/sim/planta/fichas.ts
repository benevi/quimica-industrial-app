// Fichas de la planta de vidrio: qué se puede pulsar (en 3D o en la lista de equipos) y qué mandos, lecturas y
// acciones de campo tiene cada cosa. Todo sale de los datos del motor (EQUIPOS, VALVULAS); aquí solo se agrupa.

import { EQUIPOS, PRODUCTOS, VALVULAS, type InfoValvula, type ProductoId } from "@/sim/vidrio";
import { TUBOS, type Servicio } from "./escena/disposicion";
import type { ReguladoraId, ValvulaId } from "@/sim/vidrio";

export type AccionCampo =
  | "agitador" | "bomba" | "boca" | "saco" | "sembrar" | "muestraIPC" | "muestraLOD" | "inspeccion" | "etiqueta" | "sonda"
  | "rearmar" | "pinzaIBC" | "pinzaAnhidrido" | "cambiarIBC" | "ceroFQ" | "centrifuga" | "rasquetear" | "palas" | "camisaFN"
  | "envasar" | "luzMirilla" | "mirarMirilla";

export type Ficha = {
  id: string;
  titulo: string;
  nombre: string;
  paraQue: string;
  /** Qué es, en palabras de quien no lo ha visto nunca (objetos de la escena que no son equipos con código). */
  queEs?: string;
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
    lecturas: ["TI-501", "TI-501A", "TI-501B", "PI-501", "LI-501", "WI-501", "AI-501"],
    acciones: ["muestraIPC", "sonda", "etiqueta", "rearmar"],
  }),
  ficha("mirilla", {
    grupo: "Reactor",
    titulo: "Mirilla del R-501",
    nombre: "Mirilla con luz de la tapa",
    queEs:
      "Una ventana redonda de vidrio grueso en la tapa del reactor y, al lado, en otra boca, una lámpara (luz de mirilla) que alumbra dentro. El reactor es opaco: sin la luz, por la mirilla no se ve nada.",
    paraQue:
      "Mirar dentro sin abrir: si el sólido se ha disuelto, si hay turbidez o cristal, si cae el reflujo, el vórtice del agitador y, en la limpieza, si el vidrio tiene algún daño.",
    valvulas: [],
    lecturas: ["LI-501", "TI-501", "SI-501"],
    acciones: ["luzMirilla", "mirarMirilla"],
  }),
  ficha("palet", {
    grupo: "Reactor",
    titulo: "Palé de sacos",
    nombre: "Palé de sacos de ácido salicílico",
    queEs: "Un palé de madera con 11 sacos de 20 kg de ácido salicílico, el sólido de partida (220 kg en total). Espera en el suelo, en la zona de materias primas, aparte de la planta.",
    paraQue: "En el paso 4 los sacos se suben uno a uno a la plataforma de carga y se vacían por la boca, con la boca abierta y el barrido de N₂. Cuando se acaban, el palé se retira.",
    valvulas: [],
    lecturas: [],
    acciones: ["saco"],
  }),
  ficha("plataforma", {
    grupo: "Reactor",
    titulo: "Plataforma de carga",
    nombre: "Plataforma de carga de sólidos",
    queEs: "Una plataforma de acero con barandilla y escalera, sobre la entreplanta, junto a la boca de carga del reactor.",
    paraQue: "Aquí se pone el operador para vaciar los sacos en la boca: la boca le queda a la altura de la cintura.",
    valvulas: [],
    lecturas: [],
    acciones: [],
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
    paraQue: "Por aquí entran los sacos de materia prima (ácido salicílico en el lote de AAS, 4-aminofenol en el de paracetamol) y, en el AAS, la semilla. Solo se abre a presión atmosférica y con el barrido de N₂.",
    valvulas: ["HV-501B", "HV-532"],
    lecturas: ["XI-BOCA", "PI-501", "AI-501"],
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
  ficha("ANH", {
    grupo: "Depósitos de adición",
    titulo: "Bidón de anhídrido acético",
    nombre: "Bidón de anhídrido acético",
    paraQue: "De aquí aspira la esfera HV-511 el anhídrido acético (195 kg, unos 180 L). Es inflamable, corrosivo y nocivo: va en circuito cerrado. Antes, la pinza de tierra.",
    valvulas: ["HV-511A"],
    lecturas: [],
    acciones: ["pinzaAnhidrido"],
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
    titulo: "PPV de ácido acético",
    nombre: "PPV de ácido acético glacial",
    queEs:
      "PPV: contenedor de 1000 L con jaula (en otras plantas lo llaman IBC, del inglés intermediate bulk container). Está en el suelo, en la zona de materias primas, aparte de la planta.",
    paraQue:
      "El ácido acético se aspira desde el PPV con la lanza, la manguera y el vacío del reactor; el contador FQ-503 mide lo que entra. Antes de abrir, la pinza de tierra a la jaula. En el lote de paracetamol no se usa: por la misma toma HV-503 entra agua purificada de la red.",
    valvulas: ["HV-503"],
    lecturas: ["FQ-503", "LI-PPV"],
    acciones: ["pinzaIBC", "ceroFQ", "cambiarIBC"],
  }),
  ficha("servicios", {
    grupo: "Servicios",
    titulo: "Servicios",
    nombre: "Redes de vapor, agua de torre y nitrógeno",
    queEs: "Las tuberías horizontales del fondo, en su pórtico: nitrógeno, vapor, agua de torre (ida y retorno), vacío y agua purificada.",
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
  ficha("bidones", {
    grupo: "Aislamiento",
    titulo: "Bidones",
    nombre: "Bidones de producto",
    queEs: "Bidones donde se envasa el producto seco (AAS o paracetamol) que sale del filtro-secador FN-551.",
    paraQue: "En el envasado (paso 17 del AAS, 15 del paracetamol) se llenan uno a uno bajo la descarga HV-551D, se pesan en la báscula y se etiquetan.",
    valvulas: ["HV-551D"],
    lecturas: ["WI-ENV"],
    acciones: ["envasar"],
  }),
  ficha("entreplanta", {
    grupo: "Planta",
    titulo: "Entreplanta",
    nombre: "Entreplanta y estructura",
    queEs: "El piso de chapa lagrimada (antideslizante) a 3,2 m, sobre vigas, con sus pilares y barandillas. El reactor la atraviesa y se apoya en ella con sus orejetas.",
    paraQue: "Arriba se trabaja en la tapa del reactor, las esferas, el condensador y el receptor; abajo quedan el fondo, el filtro-secador, la centrífuga y T-541.",
    valvulas: [],
    lecturas: [],
    acciones: [],
  }),
];

export const FICHA_POR_ID: Record<string, Ficha> = Object.fromEntries(FICHAS.map((f) => [f.id, f]));

export const infoValvula = (id: string): InfoValvula | undefined => VALVULAS.find((v) => v.id === id);

const TUBERIA: Record<Servicio, { nombre: string; paraQue: string }> = {
  vapor: { nombre: "vapor", paraQue: "Lleva vapor de la red a la camisa para calentar. Va a más de 100 °C: quema." },
  agua: { nombre: "agua", paraQue: "Agua de torre para enfriar la camisa o el condensador (ida o retorno), o agua purificada para la esfera HV-512." },
  n2: { nombre: "nitrógeno", paraQue: "Nitrógeno: quita el oxígeno (inertiza), rompe el vacío y empuja líquidos sin meter aire. Los venteos sacan gas a la cabeza o al lavador." },
  vacio: { nombre: "vacío", paraQue: "Une el equipo con la bomba de vacío P-531 para aspirar líquidos o bajar la presión." },
  proceso: { nombre: "proceso", paraQue: "Lleva disolvente o reactivo del proceso (ácido acético, agua purificada, anhídrido acético) hacia el reactor o una esfera." },
  vaporProceso: { nombre: "vapores", paraQue: "Por aquí suben los vapores del reactor (ácido acético o agua) al condensador E-521, y sale el gas hacia el vacío o el venteo." },
  condensado: { nombre: "condensado", paraQue: "Líquido que vuelve del condensador (reflujo o destilado), o el agua que sale de la camisa (condensado del vapor, drenaje)." },
  suspension: { nombre: "suspensión", paraQue: "Sale por el fondo del reactor: la suspensión de cristal va al filtro-secador, a la centrífuga o a T-541; abajo, el producto seco va a los bidones." },
  aguasMadres: { nombre: "aguas madres", paraQue: "Líquido que queda al separar el cristal en el filtro-secador o la centrífuga, camino de T-541." },
};

/** Ficha de una tubería de la escena (id `tubo:<tramo>`): qué lleva y para qué. */
function fichaTubo(id: string): Ficha | null {
  const t = TUBOS.find((x) => `tubo:${x.id}` === id);
  if (!t) return null;
  const d = TUBERIA[t.tipo];
  return {
    id,
    titulo: "Tubería",
    nombre: `Tubería de ${d.nombre} (${t.id.replace(/-[a-z]$/, "")})`,
    queEs: "Un tramo de tubería. En reposo se ve de acero con un tinte de lo que lleva; cuando pasa algo, se colorea y unas rayas corren en el sentido del flujo.",
    paraQue: d.paraQue,
    valvulas: [],
    lecturas: [],
    acciones: [],
    grupo: "Tuberías",
  };
}

const num0 = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 0 });

/**
 * Textos de las fichas que dependen del lote. Las fichas fijas están escritas para el lote de AAS; en el de paracetamol el
 * palé es de 4-aminofenol, el bidón de anhídrido lleva otra cantidad y no hay PPV (el agua purificada llega de la red).
 */
function ajustarAlLote(f: Ficha, pid: ProductoId): Ficha {
  if (pid === "aas") return f;
  const pr = PRODUCTOS[pid];
  const mp = pr.mp;
  if (f.id === "palet")
    return {
      ...f,
      nombre: `Palé de sacos de ${mp.nombre}`,
      queEs: `Un palé de madera con ${mp.sacos} sacos de ${mp.saco} kg de ${mp.nombre}, el sólido de partida (${num0(mp.saco * mp.sacos)} kg en total). Espera en el suelo, en la zona de materias primas, aparte de la planta.`,
    };
  if (f.id === "ANH")
    return {
      ...f,
      paraQue: `De aquí aspira la esfera HV-511 el anhídrido acético (${num0(pr.anhidridoBidon)} kg, unos ${num0((pr.hv511[0] + pr.hv511[1]) / 2)} L). Es inflamable, corrosivo y nocivo: va en circuito cerrado. Antes, la pinza de tierra.`,
    };
  if (f.id === "IBC" && pr.liquido.recipiente === null)
    return {
      ...f,
      paraQue: `En el lote de ${pr.nombre} el PPV no se usa: por la toma HV-503 entra ${pr.liquido.nombre} ${pr.liquido.origen}, aspirada con el vacío del reactor, y el contador FQ-503 mide lo que entra. No es inflamable: no hace falta pinza de tierra.`,
      lecturas: f.lecturas.filter((l) => l !== "LI-PPV"),
      acciones: ["ceroFQ"],
    };
  return f;
}

/** Ficha de una válvula suelta: la propia válvula y el equipo al que pertenece. Con `producto`, los textos de ese lote. */
export function fichaDe(id: string, producto?: ProductoId): Ficha | null {
  if (FICHA_POR_ID[id]) return producto ? ajustarAlLote(FICHA_POR_ID[id], producto) : FICHA_POR_ID[id];
  if (id.startsWith("tubo:")) return fichaTubo(id);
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
  "PI-501": "R-501", "TI-501": "R-501", "AI-501": "R-501", "SG-522": "SG-522", "SG-523": "SG-523", mirilla: "R-501",
};
