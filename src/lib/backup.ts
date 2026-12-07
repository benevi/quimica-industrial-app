/**
 * Copia de seguridad del progreso. Todo lo que guarda la app vive en localStorage bajo claves
 * que empiezan por «quimica-app:» (lecciones, certificaciones y repaso, simulador de planta, ERP).
 * Exportar las mete todas en un archivo JSON; importar las vuelve a escribir tal cual.
 */
export const PREFIX = "quimica-app:";
const FORMAT = "quimica-app-progreso";

export type Backup = {
  format: typeof FORMAT;
  version: 1;
  exportedAt: string;
  /** Clave de localStorage → valor tal cual estaba guardado (texto JSON) */
  data: Record<string, string>;
};

/** Qué guarda cada clave, para enseñarlo antes de importar */
export const KEY_LABELS: Record<string, string> = {
  "quimica-app:progreso:v1": "Lecciones y tests",
  "quimica-app:certificaciones:v1": "Certificaciones, simulacros, repaso de fallos, tarjetas y ejercicios de FDS",
  "quimica-app:simulador:v1": "Lote del antiguo simulador «Lote completo» FX-101 (ya no se usa)",
  "quimica-app:erp:v1": "Antiguo simulador ERP (ya no se usa)",
  "quimica-app:nutsche:v1": "Lote del antiguo simulador del Nutsche FD-401 (ya no se usa)",
  "quimica-app:erp-fx101": "Lote FX-101 que el antiguo simulador «Lote completo» pasó al antiguo simulador ERP (ya no se usa)",
  "quimica-app:auditoria:v1": "Auditoría de hojas de producción",
  "quimica-app:reactor-r204": "Lote en curso del reactor R-204 (versión anterior)",
  "quimica-app:reactor-r204:v2": "Lote en curso del reactor R-204 v2 (partida antigua, /simulador/r204)",
  "quimica-app:reactor-r204-prefs": "Preferencias del reactor R-204 v2 (partida antigua)",
  "quimica-app:planta-vidrio:v1": "Lote del simulador de planta con el producto ficticio anterior (ya no se usa)",
  "quimica-app:planta-vidrio:v2": "Lote en curso del simulador de planta (planta de vidrio, reactor R-501, lote de AAS)",
  "quimica-app:planta-vidrio-prefs": "Preferencias del simulador de planta (guía, cámara, velocidad)",
};

export function collectBackup(): Backup {
  const data: Record<string, string> = {};
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (!k || !k.startsWith(PREFIX)) continue;
    const raw = window.localStorage.getItem(k);
    if (raw != null) data[k] = raw;
  }
  return { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), data };
}

export function backupFileName(d = new Date()) {
  return `aula-quimica-progreso-${d.toISOString().slice(0, 10)}.json`;
}

/** Lee y valida un archivo de copia. Lanza un Error con un mensaje para el usuario si no vale. */
export function parseBackup(text: string): Backup {
  let obj: unknown;
  try {
    obj = JSON.parse(text);
  } catch {
    throw new Error("El archivo no es un JSON válido.");
  }
  const b = obj as Partial<Backup>;
  if (!b || typeof b !== "object" || b.format !== FORMAT) throw new Error("Este archivo no es una copia de progreso de esta app.");
  if (b.version !== 1) throw new Error(`Versión de copia no compatible (${String(b.version)}).`);
  if (!b.data || typeof b.data !== "object" || Array.isArray(b.data)) throw new Error("La copia no contiene datos.");
  const keys = Object.keys(b.data);
  if (keys.some((k) => !k.startsWith(PREFIX))) throw new Error("La copia contiene datos que no son de esta app.");
  if (Object.values(b.data).some((v) => typeof v !== "string")) throw new Error("La copia está dañada.");
  return b as Backup;
}

/**
 * Sustituye el progreso actual por el de la copia: borra las claves de la app que no estén
 * en la copia y escribe las que sí.
 */
export function restoreBackup(b: Backup) {
  const current: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(PREFIX)) current.push(k);
  }
  for (const k of current) if (!(k in b.data)) window.localStorage.removeItem(k);
  for (const [k, v] of Object.entries(b.data)) window.localStorage.setItem(k, v);
}

/** Resumen legible de una copia (o del estado actual) */
export function summarize(data: Record<string, string>) {
  const parse = (k: string) => {
    try {
      return data[k] ? JSON.parse(data[k]) : undefined;
    } catch {
      return undefined;
    }
  };
  const lessons = parse("quimica-app:progreso:v1") as Record<string, { done?: boolean }> | undefined;
  const certs = parse("quimica-app:certificaciones:v1") as
    | { exams?: object; mocks?: object; srs?: object; cases?: object; missions?: object; cards?: object; fds?: object }
    | undefined;
  const count = (o?: object) => (o ? Object.keys(o).length : 0);
  return {
    lessonsDone: lessons ? Object.values(lessons).filter((l) => l?.done).length : 0,
    exams: count(certs?.exams) + count(certs?.mocks) + count(certs?.cases),
    review: count(certs?.srs),
    missions: count(certs?.missions),
    cards: count(certs?.cards),
    fds: count(certs?.fds),
    simulator: "quimica-app:planta-vidrio:v2" in data || "quimica-app:reactor-r204:v2" in data || "quimica-app:simulador:v1" in data,
    erp: "quimica-app:erp:v1" in data,
    keys: Object.keys(data),
  };
}
