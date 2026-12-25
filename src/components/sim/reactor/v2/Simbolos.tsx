"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { INSTRUMENTOS, LAZOS, MOTORES, RECIPIENTES, VALVULAS, VALVULAS_LAZO } from "@/sim/reactor/v2/planta";
import { RHO, fmt, litros, reparto, spEfectiva } from "@/sim/reactor/v2/model";
import type { Fluido, LazoId, LineaId, Mirilla, MotorId, RecipienteId, ValvulaId, ValvulaLazoId } from "@/sim/reactor/v2/tipos";
import { type Sel, selKey, useSim } from "./contexto";
import css from "./sinoptico.module.css";

/*
 * Piezas del sinóptico (docs/plan/reactor-v2.md, 8.2 y 8.3). Cada elemento que se pulsa es un grupo con
 * role="button", tabIndex 0 y aria-label con su etiqueta, su estado en texto y qué es. El estado nunca va solo por
 * color: válvulas, motores y líneas con caudal llevan su palabra.
 */

export const COLOR_FLUIDO: Record<Fluido, string> = {
  organica: "var(--f-organica)",
  acuosa: "var(--f-acuosa)",
  suspension: "var(--f-suspension)",
  vaporProceso: "var(--f-vapor-proceso)",
  condensado: "var(--f-condensado)",
  vapor: "var(--f-vapor)",
  agua: "var(--f-agua)",
  glicol: "var(--f-glicol)",
  aceite: "var(--f-aceite)",
  n2: "var(--f-n2)",
  gases: "var(--f-gases)",
  vacio: "var(--f-vacio)",
  solido: "var(--f-solido)",
};

export const NOMBRE_FLUIDO: Record<Fluido, string> = {
  organica: "orgánica",
  acuosa: "acuosa",
  suspension: "suspensión",
  vaporProceso: "vapor del reactor",
  condensado: "condensado",
  vapor: "vapor de calefacción",
  agua: "agua de servicio",
  glicol: "glicol",
  aceite: "fluido térmico",
  n2: "nitrógeno",
  gases: "gases",
  vacio: "vacío",
  solido: "sólido",
};

/* ───────────────────────────── Pulsable ───────────────────────────── */

const teclas = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};

/** Grupo que se pulsa: abre el faceplate de `sel`. `caja` es el rectángulo del marco de foco. */
export function Pulsable({ sel, label, caja, children }: { sel: Sel; label: string; caja: [number, number, number, number]; children: ReactNode }) {
  const { elegir, sel: actual } = useSim();
  const elegido = selKey(actual) === selKey(sel);
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-current={elegido ? "true" : undefined}
      data-sel={selKey(sel)}
      className={`${css.pulsable} ${elegido ? css.elegido : ""}`}
      onClick={() => elegir(sel)}
      onKeyDown={teclas(() => elegir(sel))}
    >
      <rect className={css.marco} x={caja[0]} y={caja[1]} width={caja[2]} height={caja[3]} rx={5} />
      {children}
    </g>
  );
}

/* ───────────────────────────── Texto ───────────────────────────── */

export function T({ x, y, children, size = 12, anchor = "start", mono, suave, bold, fill }: {
  x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end"; mono?: boolean; suave?: boolean; bold?: boolean; fill?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      fontWeight={bold ? 600 : undefined}
      className={`${fill ? "" : suave ? css.suave : css.texto} ${mono ? css.mono : ""}`}
      style={fill ? { fill } : undefined}
    >
      {children}
    </text>
  );
}

/* ───────────────────────────── Líneas ───────────────────────────── */

/** Tramo de tubería sin medida propia. */
export function Tubo({ d }: { d: string }) {
  return <path d={d} className={css.tubo} />;
}

/**
 * Línea con caudal: gris sin flujo; con flujo, trazo discontinuo que corre con el color del fluido y el texto del
 * caudal en `texto` (posición del rótulo).
 */
export function Linea({ id, d, texto, anchor = "start", si = true }: { id: LineaId; d: string; texto?: [number, number]; anchor?: "start" | "middle" | "end"; si?: boolean }) {
  const { flu } = useSim();
  const f0 = flu[id];
  // `si`: en ramales en paralelo, solo se resalta el ramal por el que pasa (su válvula abierta)
  const f = f0 && si ? f0 : f0 ? { ...f0, activo: false } : f0;
  return (
    <g data-linea={id} data-activa={f?.activo ? "si" : "no"}>
      <path d={d} className={css.tubo} />
      {f?.activo && <path d={d} className={css.flujo} style={{ stroke: COLOR_FLUIDO[f.fluido] }} />}
      {f?.activo && texto && (
        <text x={texto[0]} y={texto[1]} fontSize={10.5} textAnchor={anchor} className={css.mono} style={{ fill: COLOR_FLUIDO[f.fluido] }}>
          {f.texto}
        </text>
      )}
    </g>
  );
}

/** Conector a otra parte del sinóptico (como en un P&ID): flecha y texto. */
export function Conector({ x, y, texto, dir = "r", anchor }: { x: number; y: number; texto: string; dir?: "r" | "l" | "u" | "d"; anchor?: "start" | "middle" | "end" }) {
  const p = {
    r: `M${x} ${y - 5} L${x + 9} ${y} L${x} ${y + 5} Z`,
    l: `M${x} ${y - 5} L${x - 9} ${y} L${x} ${y + 5} Z`,
    d: `M${x - 5} ${y} L${x} ${y + 9} L${x + 5} ${y} Z`,
    u: `M${x - 5} ${y} L${x} ${y - 9} L${x + 5} ${y} Z`,
  }[dir];
  const tx = dir === "r" ? x + 13 : dir === "l" ? x - 13 : x;
  const ty = dir === "d" ? y + 22 : dir === "u" ? y - 13 : y + 4;
  const a = anchor ?? (dir === "r" ? "start" : dir === "l" ? "end" : "middle");
  return (
    <g>
      <path d={p} style={{ fill: "var(--pipe)" }} />
      <T x={tx} y={ty} size={10.5} anchor={a} suave>
        {texto}
      </T>
    </g>
  );
}

/* ───────────────────────────── Válvulas ───────────────────────────── */

const LADO = { r: [14, 0, "start"], l: [-14, 0, "end"], b: [0, 22, "middle"], t: [0, -24, "middle"] } as const;

/** Válvula XV (automática) o HV (manual de campo). `vertical` si está en una línea vertical. */
export function Valv({ id, x, y, vertical, lado = "r" }: { id: ValvulaId; x: number; y: number; vertical?: boolean; lado?: keyof typeof LADO }) {
  const { s } = useSim();
  const v = s.valvulas[id];
  const def = VALVULAS[id];
  const hv = def.tipo === "HV";
  const enCampo = s.campo.some((a) => a.comando.tipo === "valvula" && a.comando.id === id);
  let estado: string = v.estado;
  if (hv && def.reguladora) estado = v.pos <= 5 ? "cerrada" : `${fmt(v.pos, 0)} %`;
  const parcial = v.estado === "abriendo" || v.estado === "cerrando";
  const disc = v.estado === "discrepancia";
  const abierta = v.estado === "abierta";
  const relleno = abierta ? "var(--surface)" : parcial ? "url(#medio)" : disc ? "var(--surface)" : "var(--valv-cerrada)";
  const trazo = disc ? "var(--bad)" : abierta || parcial ? "var(--accent)" : "var(--valv-cerrada)";
  const [dx, dy, anchor] = LADO[lado];
  const label = `${id}, ${hv ? "manual de campo, " : ""}${estado}${enCampo ? ", acción de campo en curso" : ""}${v.bloqueo ? `, bloqueada: ${v.bloqueo}` : ""}. ${def.descripcion}`;
  return (
    <Pulsable sel={{ k: "valvula", id }} label={label} caja={lado === "r" ? [x - 13, y - 14, 72, 30] : lado === "l" ? [x - 72, y - 14, 85, 30] : lado === "b" ? [x - 30, y - 14, 60, 50] : [x - 30, y - 38, 60, 52]}>
      <g transform={`translate(${x} ${y})${vertical ? " rotate(90)" : ""}`}>
        <path
          d="M-10 -7 L0 0 L-10 7 Z M10 -7 L0 0 L10 7 Z"
          fill={relleno}
          stroke={trazo}
          strokeWidth={abierta || disc ? 2.2 : 1.4}
          strokeDasharray={disc ? "3 2" : undefined}
        />
        {hv ? (
          // volante de la manual
          <g stroke="var(--equipo)" strokeWidth={1.4} fill="none">
            <line x1={0} y1={0} x2={0} y2={-9} />
            <line x1={-6} y1={-9} x2={6} y2={-9} />
          </g>
        ) : (
          // actuador de la automática
          <g stroke="var(--equipo)" strokeWidth={1.4} fill="var(--surface)">
            <line x1={0} y1={0} x2={0} y2={-6} />
            <rect x={-5} y={-12} width={10} height={6} rx={1} />
          </g>
        )}
      </g>
      <T x={x + dx} y={y + dy - 2} size={10.5} anchor={anchor} mono bold>
        {id}
      </T>
      <T x={x + dx} y={y + dy + 10} size={10.5} anchor={anchor} fill={disc ? "var(--bad)" : undefined} suave={!disc}>
        {enCampo ? "en campo…" : estado}
      </T>
    </Pulsable>
  );
}

/** Válvula reguladora de un lazo (PV, TV), con su apertura en %. */
export function VReg({ id, x, y, vertical, lado = "r" }: { id: ValvulaLazoId; x: number; y: number; vertical?: boolean; lado?: keyof typeof LADO }) {
  const { s } = useSim();
  const pos = s.valvulasLazo[id];
  const def = VALVULAS_LAZO[id];
  const abierta = pos > 1;
  const [dx, dy, anchor] = LADO[lado];
  return (
    <Pulsable
      sel={{ k: "lazo", id: def.lazo }}
      label={`${id}, reguladora de ${def.lazo}, al ${fmt(pos, 0)} %. ${def.descripcion}`}
      caja={lado === "r" ? [x - 13, y - 16, 72, 32] : lado === "l" ? [x - 72, y - 16, 85, 32] : lado === "b" ? [x - 30, y - 16, 60, 52] : [x - 30, y - 38, 60, 52]}
    >
      <g transform={`translate(${x} ${y})${vertical ? " rotate(90)" : ""}`}>
        <path d="M-10 -7 L0 0 L-10 7 Z M10 -7 L0 0 L10 7 Z" fill={abierta ? "var(--surface)" : "var(--valv-cerrada)"} stroke={abierta ? "var(--accent)" : "var(--valv-cerrada)"} strokeWidth={abierta ? 2.2 : 1.4} />
        <g stroke="var(--equipo)" strokeWidth={1.4} fill="var(--surface)">
          <line x1={0} y1={0} x2={0} y2={-6} />
          <path d="M-6 -6 A6 6 0 0 1 6 -6 Z" />
        </g>
      </g>
      <T x={x + dx} y={y + dy - 2} size={10.5} anchor={anchor} mono bold>
        {id}
      </T>
      <T x={x + dx} y={y + dy + 10} size={10.5} anchor={anchor} mono suave>
        {`${fmt(pos, 0)} %`}
      </T>
    </Pulsable>
  );
}

/* ───────────────────────────── Motores ───────────────────────────── */

export function estadoMotor(m: { marcha: boolean; funciona: boolean; disparado: boolean }) {
  if (m.disparado) return "disparado";
  if (m.marcha && !m.funciona) return "sin girar";
  return m.funciona ? "en marcha" : "parado";
}

/** Bomba con su estado en texto. */
export function Bomba({ id, x, y, lado = "r" }: { id: MotorId; x: number; y: number; lado?: keyof typeof LADO }) {
  const { s } = useSim();
  const m = s.motores[id];
  const est = estadoMotor(m);
  const on = m.funciona;
  const malo = m.disparado || (m.marcha && !m.funciona);
  const [dx, dy, anchor] = LADO[lado];
  return (
    <Pulsable sel={{ k: "motor", id }} label={`${id}, ${est}. ${MOTORES[id].descripcion}`} caja={lado === "r" ? [x - 14, y - 14, 84, 28] : lado === "l" ? [x - 84, y - 14, 98, 28] : [x - 34, y - 14, 68, 50]}>
      <circle cx={x} cy={y} r={10} fill={on ? "var(--accent-soft)" : "var(--surface)"} stroke={malo ? "var(--bad)" : on ? "var(--accent)" : "var(--equipo)"} strokeWidth={on ? 2.2 : 1.4} />
      <path d={`M${x - 4} ${y - 5} L${x + 6} ${y} L${x - 4} ${y + 5} Z`} fill={on ? "var(--accent)" : "var(--equipo)"} />
      <T x={x + dx} y={y + dy - 2} size={10.5} anchor={anchor} mono bold>
        {id}
      </T>
      <T x={x + dx} y={y + dy + 10} size={10.5} anchor={anchor} fill={malo ? "var(--bad)" : undefined} suave={!malo}>
        {est}
      </T>
    </Pulsable>
  );
}

/* ───────────────────────────── Lecturas ───────────────────────────── */

const ESTADO_TXT = { alarma: "alarma", fuera: "fuera de límite", fallo: "sin señal", normal: "" } as const;

export function valorTxt(v: number | string, decimales: number) {
  return typeof v === "number" ? fmt(v, decimales) : v;
}

/** Lectura de un instrumento en una cajita: etiqueta arriba, valor y unidad abajo. Fuera de límite: borde rojo y texto. */
export function Lect({ tag, x, y, w = 118, rotulo }: { tag: string; x: number; y: number; w?: number; rotulo?: string }) {
  const { lec } = useSim();
  const l = lec[tag];
  const def = INSTRUMENTOS[tag];
  if (!l || !def) return null;
  const malo = l.estado !== "normal";
  const nombre = rotulo ?? tag.split(".")[0];
  const v = valorTxt(l.valor, def.decimales);
  return (
    <Pulsable sel={{ k: "lectura", tag }} label={`${nombre}, ${v} ${l.unidad}${malo ? `, ${ESTADO_TXT[l.estado]}` : ""}. ${def.descripcion}`} caja={[x - 2, y - 2, w + 4, 36]}>
      <rect x={x} y={y} width={w} height={32} rx={5} fill="var(--lectura-fondo)" stroke={malo ? "var(--bad)" : "var(--line)"} strokeWidth={malo ? 2 : 1} />
      <T x={x + 6} y={y + 12} size={9.5} mono suave>
        {nombre}
      </T>
      {malo && (
        <T x={x + w - 5} y={y + 12} size={9.5} anchor="end" fill="var(--bad)">
          {ESTADO_TXT[l.estado]}
        </T>
      )}
      <T x={x + 6} y={y + 27} size={12.5} mono>
        {v}
        <tspan className={css.suave} fontSize={10.5}>{` ${l.unidad}`}</tspan>
      </T>
    </Pulsable>
  );
}

/** Lectura en una sola línea, sin caja (para columnas estrechas). */
export function LectLinea({ tag, x, y, anchor = "start", rotulo }: { tag: string; x: number; y: number; anchor?: "start" | "middle" | "end"; rotulo?: string }) {
  const { lec } = useSim();
  const l = lec[tag];
  const def = INSTRUMENTOS[tag];
  if (!l || !def) return null;
  const malo = l.estado !== "normal";
  const v = valorTxt(l.valor, def.decimales);
  const nombre = rotulo ?? tag.split(".")[0];
  const ancho = 66;
  const x0 = anchor === "start" ? x : anchor === "end" ? x - ancho : x - ancho / 2;
  return (
    <Pulsable sel={{ k: "lectura", tag }} label={`${nombre}, ${v} ${l.unidad}${malo ? `, ${ESTADO_TXT[l.estado]}` : ""}. ${def.descripcion}`} caja={[x0 - 3, y - 11, ancho + 6, 28]}>
      <T x={x} y={y} size={9.5} anchor={anchor} mono suave>
        {nombre}
        {malo ? " !" : ""}
      </T>
      <T x={x} y={y + 12} size={11} anchor={anchor} mono fill={malo ? "var(--bad)" : undefined}>
        {`${v} ${l.unidad}`}
      </T>
    </Pulsable>
  );
}

/** Lazo de control: modo, consigna y medida. */
export function LazoCaja({ id, x, y, w = 150 }: { id: LazoId; x: number; y: number; w?: number }) {
  const { s, lec } = useSim();
  const lz = s.inputs.lazos[id];
  const def = LAZOS[id];
  const pv = lec[def.pv];
  const vacio = id === "PIC-204" && lz.pModo === "vacio";
  const unidad = id === "PIC-204" ? (vacio ? "mbar abs" : "bar g") : def.unidad;
  const pvTxt = id === "PIC-204" && vacio ? lec["PI-204.abs"] : pv;
  const dec = id === "PIC-204" ? (vacio ? 0 : 2) : id === "FIC-205" ? 0 : 1;
  const spTxt = fmt(spEfectiva(s, id), dec);
  const modo = !lz.on ? "fuera de servicio" : lz.modo;
  const pvV = pvTxt ? valorTxt(pvTxt.valor, dec) : "—";
  const label = `${id}, ${modo}, consigna ${spTxt} ${unidad}, medida ${pvV} ${unidad}. ${def.descripcion}`;
  if (w < 130) {
    return (
      <Pulsable sel={{ k: "lazo", id }} label={label} caja={[x - 2, y - 2, w + 4, 54]}>
        <rect x={x} y={y} width={w} height={50} rx={5} fill="var(--lectura-fondo)" stroke="var(--line-strong)" />
        <T x={x + 6} y={y + 12} size={9.5} mono bold>
          {id}
        </T>
        <T x={x + w - 6} y={y + 12} size={9.5} anchor="end" suave>
          {lz.on ? lz.modo : "fuera"}
        </T>
        <T x={x + 6} y={y + 28} size={10.5} mono>
          {`SP ${spTxt}`}
        </T>
        <T x={x + 6} y={y + 43} size={10.5} mono>
          {`PV ${pvV}`}
          <tspan className={css.suave} fontSize={9.5}>{` ${unidad}`}</tspan>
        </T>
      </Pulsable>
    );
  }
  return (
    <Pulsable sel={{ k: "lazo", id }} label={label} caja={[x - 2, y - 2, w + 4, 36]}>
      <rect x={x} y={y} width={w} height={32} rx={5} fill="var(--lectura-fondo)" stroke="var(--line-strong)" />
      <T x={x + 6} y={y + 12} size={9.5} mono bold>
        {id}
      </T>
      <T x={x + w - 6} y={y + 12} size={9.5} anchor="end" suave>
        {modo}
      </T>
      <T x={x + 6} y={y + 26} size={10.5} mono>
        {`SP ${spTxt} · PV ${pvV}`}
      </T>
    </Pulsable>
  );
}

/* ───────────────────────────── Mirillas ───────────────────────────── */

export function MirillaSim({ id, x, y, lado = "r", rotulo }: { id: Mirilla; x: number; y: number; lado?: keyof typeof LADO; rotulo?: string }) {
  const { s } = useSim();
  const o = s.observaciones?.[id] ?? null;
  const [dx, dy, anchor] = LADO[lado];
  return (
    <Pulsable sel={{ k: "mirilla", id }} label={`${rotulo ?? id}, mirilla de campo; ${o ? `la última vez que la miraste: ${o.texto}` : "aún no la has mirado"}`} caja={lado === "r" ? [x - 10, y - 12, 74, 26] : lado === "l" ? [x - 74, y - 12, 84, 26] : [x - 32, y - 12, 64, 46]}>
      <circle cx={x} cy={y} r={7} fill="var(--vidrio)" stroke="var(--equipo)" strokeWidth={1.4} />
      <circle cx={x} cy={y} r={2.5} fill="var(--equipo)" />
      <T x={x + dx - (lado === "r" ? 2 : 0)} y={y + dy - 2} size={10} anchor={anchor} mono bold>
        {rotulo ?? id}
      </T>
      <T x={x + dx - (lado === "r" ? 2 : 0)} y={y + dy + 10} size={10} anchor={anchor} suave>
        mirilla
      </T>
    </Pulsable>
  );
}

/* ───────────────────────────── Recipientes ───────────────────────────── */

type Capa = { L: number; tipo: "organica" | "acuosa" | "banda" | "intermedia" | "suspension" };

/** Capas de líquido de abajo arriba, a partir de la composición y de las fases (3.3 y 8.3). */
export function capas(s: ReturnType<typeof useSim>["s"], id: RecipienteId): Capa[] {
  const m = s.recipientes[id].m;
  const total = litros(m);
  if (total < 0.5) return [];
  const r = reparto(m);
  const solidoL = (m.ax22s + m.semilla) / RHO.ax22s;
  const agitado = id === "R-204" && s.r.rpm > 0;
  if (solidoL > 4 && r.acuosaL < 1) return [{ L: total, tipo: "suspension" }];
  if (r.acuosaL < 1) return [{ L: total, tipo: "organica" }];
  if (r.organicaL < 1) return [{ L: total, tipo: "acuosa" }];
  if (id === "R-204" || id === "S-206") {
    const fa = s.fases[id];
    if (agitado || (fa.reposoDesde === null && fa.f < 0.05)) return [{ L: total, tipo: "banda" }];
    const clara = r.acuosaL * fa.f;
    return [
      { L: clara, tipo: "acuosa" },
      { L: r.acuosaL - clara, tipo: "banda" },
      { L: Math.min(fa.capaIntermedia, r.organicaL), tipo: "intermedia" },
      { L: r.organicaL - Math.min(fa.capaIntermedia, r.organicaL) + solidoL, tipo: "organica" },
    ].filter((c) => c.L > 0.5) as Capa[];
  }
  // S-204, tanques: el agua libre abajo y lo orgánico arriba (sin reposo que esperar)
  return [
    { L: r.acuosaL, tipo: "acuosa" },
    { L: r.organicaL + solidoL, tipo: "organica" },
  ];
}

const RELLENO: Record<Capa["tipo"], string> = {
  organica: "var(--liq-organica)",
  acuosa: "url(#rayado)",
  banda: "url(#turbio)",
  intermedia: "var(--liq-intermedia)",
  suspension: "url(#cristales)",
};

const NOMBRE_CAPA: Record<Capa["tipo"], string> = {
  organica: "orgánica",
  acuosa: "acuosa",
  banda: "mezcla turbia",
  intermedia: "capa intermedia",
  suspension: "suspensión",
};

/**
 * Recipiente con su líquido a la altura real (proporcional al volumen) y sus fases. `forma`: tanque (cilindro con
 * fondos), reactor (fondo abombado), bola (de vidrio, esquinas muy redondas).
 */
export function Recipiente({ id, x, y, w, h, forma = "tanque", rotulo = "arriba", detalle }: {
  id: RecipienteId; x: number; y: number; w: number; h: number; forma?: "tanque" | "reactor" | "bola";
  rotulo?: "arriba" | "dentro" | "no"; detalle?: string;
}) {
  const { s } = useSim();
  const def = RECIPIENTES[id];
  const vol = litros(s.recipientes[id].m);
  const pct = Math.max(0, Math.min(1, vol / def.capacidadL));
  const lista = capas(s, id);
  const rx = forma === "bola" ? Math.min(w, h) * 0.35 : forma === "reactor" ? 26 : 8;
  const clip = `clip-${id}`;
  const interior = h - 4;
  let acum = 0;
  const pctTxt = `${fmt(pct * 100, 0)} %`;
  const capasTxt = lista.length > 1 ? `; ${lista.map((c) => `${NOMBRE_CAPA[c.tipo]} ${fmt(c.L, 0)} L`).join(", ")}` : lista.length === 1 ? `; ${NOMBRE_CAPA[lista[0].tipo]}` : "; vacío";
  return (
    <Pulsable sel={{ k: "recipiente", id }} label={`${id}, ${def.descripcion}. ${fmt(vol, 0)} L, ${pctTxt}${capasTxt}`} caja={[x - 4, y - (rotulo === "arriba" ? 20 : 4), w + 8, h + (rotulo === "arriba" ? 24 : 8)]}>
      <defs>
        <clipPath id={clip}>
          <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} rx={Math.max(0, rx - 2)} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={forma === "bola" ? "var(--vidrio)" : "var(--equipo-fondo)"} stroke="var(--equipo)" strokeWidth={1.6} />
      <g clipPath={`url(#${clip})`}>
        {lista.map((c, i) => {
          const hc = (c.L / def.capacidadL) * interior;
          const yc = y + 2 + interior - acum - hc;
          acum += hc;
          return <rect key={i} className={css.nivel} x={x} y={yc} width={w} height={Math.max(0, hc)} fill={RELLENO[c.tipo]} />;
        })}
      </g>
      {rotulo === "arriba" && (
        <T x={x + w / 2} y={y - 6} size={12} anchor="middle" mono bold>
          {id}
        </T>
      )}
      {rotulo === "dentro" && (
        <T x={x + w / 2} y={y + 16} size={12} anchor="middle" mono bold>
          {id}
        </T>
      )}
      <T x={x + w / 2} y={y + h - 8} size={10.5} anchor="middle" mono>
        {detalle ?? pctTxt}
      </T>
    </Pulsable>
  );
}

/** Patrones de las capas (acuosa rayada, mezcla turbia con puntos, cristales con puntos densos) y válvula a medias. */
export function Patrones() {
  return (
    <defs>
      <pattern id="rayado" width="8" height="5" patternUnits="userSpaceOnUse">
        <rect width="8" height="5" fill="var(--liq-acuosa)" />
        <line x1="0" y1="4.5" x2="8" y2="4.5" stroke="var(--f-acuosa)" strokeWidth="0.8" opacity="0.6" />
      </pattern>
      <pattern id="turbio" width="7" height="7" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill="var(--liq-banda)" />
        <circle cx="2" cy="2" r="0.9" fill="var(--liq-puntos)" />
        <circle cx="5.5" cy="5" r="0.9" fill="var(--liq-puntos)" />
      </pattern>
      <pattern id="cristales" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="var(--liq-suspension)" />
        <circle cx="1" cy="1" r="0.8" fill="var(--liq-puntos)" />
        <circle cx="3" cy="3" r="0.8" fill="var(--liq-puntos)" />
      </pattern>
      <pattern id="tortaHumeda" width="5" height="5" patternUnits="userSpaceOnUse">
        <rect width="5" height="5" fill="var(--torta-humeda)" />
        <circle cx="1.2" cy="1.2" r="0.9" fill="var(--liq-puntos)" />
        <circle cx="3.7" cy="3.7" r="0.9" fill="var(--liq-puntos)" />
      </pattern>
      <pattern id="tortaSeca" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="var(--torta-seca)" />
        <circle cx="1.5" cy="1.5" r="0.7" fill="var(--liq-puntos)" />
        <circle cx="4.5" cy="4.5" r="0.7" fill="var(--liq-puntos)" />
      </pattern>
      <linearGradient id="medio" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.5" stopColor="var(--surface)" />
        <stop offset="0.5" stopColor="var(--accent)" />
      </linearGradient>
    </defs>
  );
}

/** Equipo sin inventario (condensador, TCU, lavador…): caja con su etiqueta y líneas de texto. */
export function Caja({ sel, x, y, w, h, titulo, lineas = [], label }: { sel: Sel; x: number; y: number; w: number; h: number; titulo: string; lineas?: string[]; label: string }) {
  return (
    <Pulsable sel={sel} label={label} caja={[x - 3, y - 3, w + 6, h + 6]}>
      <rect x={x} y={y} width={w} height={h} rx={7} fill="var(--equipo-fondo)" stroke="var(--equipo)" strokeWidth={1.6} />
      <T x={x + 8} y={y + 15} size={11.5} mono bold>
        {titulo}
      </T>
      {lineas.map((l, i) => (
        <T key={i} x={x + 8} y={y + 30 + i * 13} size={10.5} suave>
          {l}
        </T>
      ))}
    </Pulsable>
  );
}

/* ───────────────────────────── Aislamiento y secado ───────────────────────────── */

const fr = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

/**
 * Filtro-secador agitado (tipo Nutsche), solo el dibujo: recipiente cilíndrico con tapa abombada, camisa, placa
 * filtrante, torta, líquido sobre la torta, agitador de palas que sube y baja y boca de descarga lateral. Lo que se
 * pulsa (válvulas, motor, lecturas) lo pone la región del sinóptico encima. Fracciones de 0 a 1:
 * `liquido` (altura del líquido sobre la torta respecto a la zona útil), `torta` (altura de la torta), `altura` del
 * agitador (0 abajo, sobre la placa; 1 arriba del todo). `humeda`: la torta aún lleva disolvente (trama más oscura;
 * el valor de humedad va siempre escrito al lado).
 */
export function FiltroSecadorDibujo({ x, y, w, h, liquido, torta, altura, gira, humeda, camisa, tipoLiquido = "organica" }: {
  x: number; y: number; w: number; h: number; liquido: number; torta: number; altura: number; gira: boolean; humeda: boolean;
  camisa: "caliente" | "fria" | "parada"; tipoLiquido?: "organica" | "suspension";
}) {
  const yPlaca = y + h * 0.8;
  const util = yPlaca - (y + h * 0.18);
  const hT = fr(torta) * util * 0.45;
  const hL = fr(liquido) * (util - hT);
  const ySupTorta = yPlaca - hT;
  // Las palas bajan hasta la placa: con la altura baja se ven dentro de la torta
  const yPalaMin = yPlaca - 6;
  const yPalaMax = y + h * 0.3;
  const yPala = yPalaMin - fr(altura) * Math.max(0, yPalaMin - yPalaMax);
  const cx = x + w / 2;
  const trazoCamisa = camisa === "caliente" ? "var(--f-vapor)" : camisa === "fria" ? "var(--f-agua)" : "var(--pipe)";
  const clip = `clip-fs-${Math.round(x)}-${Math.round(y)}`;
  // Cuerpo: tapa abombada arriba, fondo plano bajo la placa con salida del filtrado
  const cuerpo = `M${x} ${y + h * 0.16} Q${x} ${y} ${cx} ${y} Q${x + w} ${y} ${x + w} ${y + h * 0.16} V${y + h - 10} Q${x + w} ${y + h} ${x + w - 14} ${y + h} H${x + 14} Q${x} ${y + h} ${x} ${y + h - 10} Z`;
  return (
    <g pointerEvents="none">
      <defs>
        <clipPath id={clip}>
          <path d={cuerpo} />
        </clipPath>
      </defs>
      {/* Camisa: de la placa hasta un poco por encima de la torta máxima */}
      <path
        d={`M${x - 7} ${y + h * 0.34} V${y + h + 7} H${x + w + 7} V${y + h * 0.34}`}
        fill="none"
        stroke={trazoCamisa}
        strokeWidth={camisa === "parada" ? 3 : 5}
        strokeLinejoin="round"
      />
      <path d={cuerpo} fill="var(--equipo-fondo)" stroke="var(--equipo)" strokeWidth={1.6} />
      <g clipPath={`url(#${clip})`}>
        {hL > 0.3 && (
          <rect className={css.nivel} x={x} y={ySupTorta - hL} width={w} height={hL} fill={tipoLiquido === "suspension" ? "url(#cristales)" : "var(--liq-organica)"} />
        )}
        {hT > 0.3 && <rect className={css.nivel} x={x} y={ySupTorta} width={w} height={hT} fill={humeda ? "url(#tortaHumeda)" : "url(#tortaSeca)"} />}
        {/* Bajo la placa: cámara del filtrado */}
        <rect x={x} y={yPlaca + 3} width={w} height={y + h - yPlaca} fill="var(--vidrio)" />
      </g>
      {/* Placa filtrante (malla perforada) */}
      <line x1={x + 2} y1={yPlaca} x2={x + w - 2} y2={yPlaca} stroke="var(--equipo)" strokeWidth={4} strokeDasharray="5 3" />
      {/* Agitador: motorreductor arriba, eje y palas a la altura que diga el cilindro hidráulico */}
      <line x1={cx} y1={y - 16} x2={cx} y2={yPala} stroke="var(--equipo)" strokeWidth={3} />
      <g className={gira ? css.palas : undefined} style={{ transformOrigin: `${cx}px ${yPala}px` }}>
        <path
          d={`M${x + w * 0.12} ${yPala + 4} L${x + w * 0.2} ${yPala - 3} H${x + w * 0.8} L${x + w * 0.88} ${yPala + 4}`}
          fill="none"
          stroke="var(--equipo)"
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
      </g>
      {/* Boca de descarga lateral, a ras de la placa */}
      <rect x={x + w} y={yPlaca - 16} width={14} height={14} fill="var(--equipo-fondo)" stroke="var(--equipo)" strokeWidth={1.4} />
    </g>
  );
}

/**
 * Centrífuga de cesta vertical, solo el dibujo: carcasa, cesta perforada, torta pegada a la pared de la cesta, anillo
 * de líquido cuando gira (o charco en el fondo si está parada), eje y motor debajo, rascador y salida de torta por abajo.
 */
export function CentrifugaDibujo({ x, y, w, h, liquido, torta, gira, humeda }: {
  x: number; y: number; w: number; h: number; liquido: number; torta: number; gira: boolean; humeda: boolean;
}) {
  const bx = x + 14;
  const by = y + 16;
  const bw = w - 28;
  const bh = h - 40;
  const eT = fr(torta) * bw * 0.28;
  const eL = fr(liquido) * bw * 0.16;
  const cx = x + w / 2;
  return (
    <g pointerEvents="none">
      {/* Carcasa */}
      <rect x={x} y={y} width={w} height={h} rx={10} fill="var(--equipo-fondo)" stroke="var(--equipo)" strokeWidth={1.6} />
      {/* Cesta perforada */}
      <path d={`M${bx} ${by} V${by + bh} H${bx + bw} V${by}`} fill="none" stroke="var(--equipo)" strokeWidth={3} strokeDasharray="4 3" />
      {eT > 0.3 && (
        <g>
          <rect className={css.nivel} x={bx + 2} y={by + 2} width={eT} height={bh - 4} fill={humeda ? "url(#tortaHumeda)" : "url(#tortaSeca)"} />
          <rect className={css.nivel} x={bx + bw - 2 - eT} y={by + 2} width={eT} height={bh - 4} fill={humeda ? "url(#tortaHumeda)" : "url(#tortaSeca)"} />
        </g>
      )}
      {eL > 0.3 &&
        (gira ? (
          <g>
            <rect className={css.nivel} x={bx + 2 + eT} y={by + 2} width={eL} height={bh - 4} fill="var(--liq-organica)" />
            <rect className={css.nivel} x={bx + bw - 2 - eT - eL} y={by + 2} width={eL} height={bh - 4} fill="var(--liq-organica)" />
          </g>
        ) : (
          <rect className={css.nivel} x={bx + 2 + eT} y={by + bh - 2 - eL * 2} width={bw - 4 - 2 * eT} height={eL * 2} fill="var(--liq-organica)" />
        ))}
      {/* Eje al motor de abajo */}
      <line x1={cx} y1={by + bh} x2={cx} y2={y + h + 14} stroke="var(--equipo)" strokeWidth={3} />
      {/* Flecha de giro: solo se mueve si gira (y no con movimiento reducido) */}
      <g className={gira ? css.gira : undefined} style={{ transformOrigin: `${cx}px ${by + bh / 2}px` }}>
        <path d={`M${cx - 12} ${by + bh / 2 - 8} A14 14 0 1 1 ${cx - 14} ${by + bh / 2 + 4}`} fill="none" stroke={gira ? "var(--accent)" : "var(--pipe)"} strokeWidth={2} />
        <path d={`M${cx - 18} ${by + bh / 2 + 1} L${cx - 14} ${by + bh / 2 + 8} L${cx - 9} ${by + bh / 2 + 2} Z`} style={{ fill: gira ? "var(--accent)" : "var(--pipe)" }} />
      </g>
    </g>
  );
}

/** Bidón sobre su báscula, con el producto a la altura que toca y los kg escritos. */
export function BidonDibujo({ x, y, w, h, lleno, texto, actual }: { x: number; y: number; w: number; h: number; lleno: number; texto: string; actual?: boolean }) {
  const hp = fr(lleno) * (h - 6);
  return (
    <g pointerEvents="none">
      <rect x={x} y={y} width={w} height={h} rx={4} fill="var(--surface)" stroke={actual ? "var(--accent)" : "var(--equipo)"} strokeWidth={actual ? 2.2 : 1.4} />
      <line x1={x} y1={y + h * 0.33} x2={x + w} y2={y + h * 0.33} stroke="var(--line)" />
      <line x1={x} y1={y + h * 0.66} x2={x + w} y2={y + h * 0.66} stroke="var(--line)" />
      {hp > 0.3 && <rect className={css.nivel} x={x + 2} y={y + h - 3 - hp} width={w - 4} height={hp} fill="url(#tortaSeca)" />}
      <T x={x + w / 2} y={y + h + 13} size={10} anchor="middle" mono>
        {texto}
      </T>
    </g>
  );
}

/** Motor de un equipo (agitador, cesta): caja con «M», su etiqueta, su estado en texto y una línea más (rpm, altura). */
export function MotorCaja({ id, x, y, extra, lado = "r" }: { id: MotorId; x: number; y: number; extra?: string; lado?: "r" | "l" }) {
  const { s } = useSim();
  const m = s.motores[id];
  const est = estadoMotor(m);
  const malo = m.disparado || (m.marcha && !m.funciona);
  const tx = lado === "r" ? x + 20 : x - 20;
  const a = lado === "r" ? "start" : "end";
  return (
    <Pulsable sel={{ k: "motor", id }} label={`${id}, ${est}${extra ? `, ${extra}` : ""}. ${MOTORES[id].descripcion}`} caja={lado === "r" ? [x - 16, y - 14, 100, 40] : [x - 100, y - 14, 116, 40]}>
      <rect x={x - 14} y={y - 10} width={28} height={20} rx={4} fill={m.funciona ? "var(--accent-soft)" : "var(--surface)"} stroke={malo ? "var(--bad)" : m.funciona ? "var(--accent)" : "var(--equipo)"} strokeWidth={m.funciona ? 2.2 : 1.4} />
      <T x={x} y={y + 4} size={10} anchor="middle" mono bold>
        M
      </T>
      <T x={tx} y={y - 1} size={10.5} anchor={a} mono bold>
        {id}
      </T>
      <T x={tx} y={y + 11} size={10.5} anchor={a} fill={malo ? "var(--bad)" : undefined} suave={!malo}>
        {extra && m.funciona ? extra : est}
      </T>
    </Pulsable>
  );
}
