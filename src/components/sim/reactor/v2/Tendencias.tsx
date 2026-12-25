"use client";

import { useState } from "react";
import { fmt, fmtHora } from "@/sim/reactor/v2/model";
import type { Hist } from "@/sim/reactor/v2/tipos";
import { useSim } from "./contexto";

/*
 * Tendencias del R-204 v2 (8.3): las series de hoy y las nuevas (TI-204V, PI-204 en mbar abs, LI-204R, AI-204C,
 * TI-204JE/JS), con ventanas de 30 min, 2 h, 8 h y 24 h y un cursor para leer un instante. Cada serie se distingue por
 * el trazo (continuo, discontinuo, de puntos) además del color, y el cursor da los valores en texto.
 */

type Serie = { k: keyof Hist; nombre: string; color: string; trazo?: string; dec: number };
type Grafico = { id: string; titulo: string; unidad: string; series: Serie[] };

const GRAFICOS: Grafico[] = [
  {
    id: "temp", titulo: "Temperaturas", unidad: "°C",
    series: [
      { k: "tm", nombre: "TI-204 masa", color: "var(--accent)", dec: 1 },
      { k: "sp", nombre: "Consigna TIC-204", color: "var(--ink)", trazo: "6 4", dec: 1 },
      { k: "tj", nombre: "TI-204J camisa", color: "var(--signal)", dec: 1 },
      { k: "tv", nombre: "TI-204V vapor", color: "var(--muted)", trazo: "2 3", dec: 1 },
    ],
  },
  {
    id: "camisa", titulo: "Camisa: ida y vuelta", unidad: "°C",
    series: [
      { k: "tjIn", nombre: "TI-204JE ida", color: "var(--signal)", dec: 1 },
      { k: "tjOut", nombre: "TI-204JS vuelta", color: "var(--accent)", trazo: "6 4", dec: 1 },
    ],
  },
  { id: "presion", titulo: "Presión del reactor", unidad: "mbar abs", series: [{ k: "pAbs", nombre: "PI-204", color: "var(--accent)", dec: 0 }] },
  {
    id: "niveles", titulo: "Niveles", unidad: "L",
    series: [
      { k: "nivel", nombre: "LI-204 reactor", color: "var(--accent)", dec: 0 },
      { k: "lr", nombre: "LI-204R receptor D-204", color: "var(--signal)", trazo: "6 4", dec: 0 },
    ],
  },
  {
    id: "adicion", titulo: "Adición y agitación", unidad: "kg/h · rpm",
    series: [
      { k: "feed", nombre: "FI-205 caudal de B (kg/h)", color: "var(--accent)", dec: 0 },
      { k: "rpm", nombre: "SI-204 agitador (rpm)", color: "var(--muted)", trazo: "2 3", dec: 0 },
    ],
  },
  { id: "cond", titulo: "Conductividad en el fondo", unidad: "mS/cm", series: [{ k: "cond", nombre: "AI-204C", color: "var(--accent)", dec: 1 }] },
  // Secado en el filtro-secador FN-210 (apartado 14): el producto sube hacia la camisa al irse el disolvente
  {
    id: "secadoFN", titulo: "Secado en el FN-210: producto y camisa", unidad: "°C",
    series: [
      { k: "tfn", nombre: "TI-210 producto", color: "var(--accent)", dec: 1 },
      { k: "tjfn", nombre: "TI-210J camisa", color: "var(--muted)", trazo: "2 3", dec: 1 },
    ],
  },
  { id: "vacioFN", titulo: "Secado en el FN-210: presión", unidad: "mbar abs", series: [{ k: "pfn", nombre: "PI-210 abs", color: "var(--accent)", dec: 0 }] },
];

const VENTANAS = [
  { s: 1800, t: "30 min" },
  { s: 7200, t: "2 h" },
  { s: 28800, t: "8 h" },
  { s: 86400, t: "24 h" },
];

const W = 640;
const H = 170;
const M = { l: 46, r: 10, t: 10, b: 22 };

function Chart({ g, datos, t0, t1, cursor }: { g: Grafico; datos: Hist[]; t0: number; t1: number; cursor: Hist | null }) {
  const vals = datos.flatMap((d) => g.series.map((s) => d[s.k] as number)).filter(Number.isFinite);
  let lo = vals.length ? Math.min(...vals) : 0;
  let hi = vals.length ? Math.max(...vals) : 1;
  if (hi - lo < 1e-6) {
    lo -= 1;
    hi += 1;
  }
  const pad = (hi - lo) * 0.08;
  lo -= pad;
  hi += pad;
  const x = (t: number) => M.l + ((t - t0) / Math.max(1, t1 - t0)) * (W - M.l - M.r);
  const y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
  const ticks = [lo + pad, (lo + hi) / 2, hi - pad];
  return (
    <figure className="rounded-[var(--radius)] border border-line p-2">
      <figcaption className="mb-1 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-ink">{g.titulo}</span>
        <span className="text-muted">{g.unidad}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`${g.titulo}: ${g.series.map((s) => `${s.nombre} ${datos.length && Number.isFinite(datos[datos.length - 1][s.k]) ? fmt(datos[datos.length - 1][s.k] as number, s.dec) : "sin datos"}`).join("; ")} ${g.unidad} ahora`}>
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} stroke="var(--line)" />
            <text x={M.l - 4} y={y(v) + 4} fontSize={12} textAnchor="end" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
              {fmt(v, Math.abs(hi - lo) < 10 ? 1 : 0)}
            </text>
          </g>
        ))}
        <text x={M.l} y={H - 6} fontSize={12} fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
          {fmtHora(t0)}
        </text>
        <text x={W - M.r} y={H - 6} fontSize={12} textAnchor="end" fill="var(--muted)" style={{ fontFamily: "var(--font-mono)" }}>
          {fmtHora(t1)}
        </text>
        {g.series.map((s) => (
          <polyline
            key={s.k}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.trazo}
            points={datos.filter((d) => Number.isFinite(d[s.k])).map((d) => `${x(d.t).toFixed(1)},${y(d[s.k] as number).toFixed(1)}`).join(" ")}
          />
        ))}
        {cursor && <line x1={x(cursor.t)} x2={x(cursor.t)} y1={M.t} y2={H - M.b} stroke="var(--ink)" strokeWidth={1} />}
      </svg>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-ink">
        {g.series.map((s) => (
          <li key={s.k} className="flex items-center gap-1.5">
            <svg width="22" height="6" aria-hidden>
              <line x1="0" y1="3" x2="22" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.trazo} />
            </svg>
            {s.nombre}
            {cursor && <span className="font-mono tabular-nums">{Number.isFinite(cursor[s.k]) ? fmt(cursor[s.k] as number, s.dec) : "sin datos"}</span>}
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function Tendencias() {
  const { s } = useSim();
  const [ventana, setVentana] = useState(7200);
  const [pos, setPos] = useState(100);
  const t1 = s.t;
  const t0 = Math.max(0, t1 - ventana);
  const datos = s.hist.filter((h) => h.t >= t0 && h.t <= t1);
  const cursor = datos.length ? datos[Math.min(datos.length - 1, Math.round((pos / 100) * (datos.length - 1)))] : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Ventana de tiempo" className="flex flex-wrap gap-1">
          {VENTANAS.map((v) => (
            <button
              key={v.s}
              type="button"
              aria-pressed={ventana === v.s}
              onClick={() => setVentana(v.s)}
              className={`min-h-9 rounded-[9px] border px-2.5 text-sm font-medium ${ventana === v.s ? "border-accent bg-accent-soft text-accent" : "border-line-strong bg-surface text-ink hover:border-accent hover:text-accent"}`}
            >
              {v.t}
            </button>
          ))}
        </div>
        <label className="flex w-full min-w-0 items-center gap-2 text-sm text-ink sm:w-auto sm:flex-1">
          <span className="shrink-0">Leer el instante</span>
          <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="min-w-0 flex-1 accent-[var(--accent)]" aria-valuetext={cursor ? `a las ${fmtHora(cursor.t)}` : "sin datos"} />
          <span className="font-mono tabular-nums">{cursor ? fmtHora(cursor.t) : "—"}</span>
        </label>
      </div>
      {datos.length < 2 ? (
        <p className="text-sm text-muted">Aún no hay datos en esta ventana: el DCS guarda una muestra cada 10 s mientras corre el tiempo.</p>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {GRAFICOS.map((g) => (
            <Chart key={g.id} g={g} datos={datos} t0={t0} t1={t1} cursor={cursor} />
          ))}
        </div>
      )}
    </div>
  );
}
