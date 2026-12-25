"use client";

import { AYUDA_ALARMA_V2, AYUDA_INTERLOCK_V2 } from "@/sim/reactor/v2/ayudas";
import { INSTRUMENTOS, INTERLOCKS, LAZOS, LINEAS, MOTORES, RECIPIENTES, VALVULAS } from "@/sim/reactor/v2/planta";
import { fmt, fmtHora, kgTotal, litros } from "@/sim/reactor/v2/model";
import type { AlarmPriority, AreaId, LazoId, LineaId, MotorId, RecipienteId, ValvulaId } from "@/sim/reactor/v2/tipos";
import { Bar } from "@/components/ui";
import { type Sel, useSim } from "./contexto";
import { NOMBRE_FLUIDO, estadoMotor, valorTxt } from "./Simbolos";

/* ───────────────────────────── Alarmas ───────────────────────────── */

const PRIO: Record<AlarmPriority, { label: string; cls: string; order: number }> = {
  alta: { label: "Alta", cls: "border-bad bg-bad-soft text-bad", order: 0 },
  media: { label: "Media", cls: "border-[var(--color-signal)] bg-signal-soft text-ink", order: 1 },
  baja: { label: "Baja", cls: "border-line-strong bg-soft text-ink", order: 2 },
};

/** Elemento del sinóptico al que lleva la etiqueta de una alarma («ir al equipo»). */
export function selDeTag(tag: string): Sel | null {
  if (tag in VALVULAS) return { k: "valvula", id: tag as ValvulaId };
  if (tag in MOTORES) return { k: "motor", id: tag as MotorId };
  if (tag in LAZOS) return { k: "lazo", id: tag as LazoId };
  if (tag in RECIPIENTES) return { k: "recipiente", id: tag as RecipienteId };
  if (tag.startsWith("WQ-") || tag === "FQ-205") return { k: "totalizador", id: tag as "WQ-211" };
  if (tag.startsWith("SG-")) return { k: "mirilla", id: tag as "SG-204" };
  if (INSTRUMENTOS[tag]) return { k: "lectura", tag };
  return null;
}

export function Alarmas() {
  const { s, mandar, elegir } = useSim();
  const lista = [...s.alarms].sort((a, b) => PRIO[a.prio].order - PRIO[b.prio].order || b.since - a.since);
  const sinReconocer = lista.filter((a) => !a.acked).length;
  return (
    <section aria-labelledby="alarmas-v2" className="rounded-[var(--radius-lg)] border border-line bg-surface p-4 shadow-[var(--shadow)]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 id="alarmas-v2" className="t-h3" tabIndex={-1}>
          Alarmas
        </h3>
        <button
          type="button"
          disabled={sinReconocer === 0}
          onClick={() => mandar({ tipo: "ackAlarma" })}
          className="min-h-9 rounded-[9px] border border-line-strong bg-surface px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent disabled:opacity-45"
        >
          Reconocer todas
        </button>
      </div>
      {s.trips.length > 0 && (
        <ul className="mb-3 space-y-1">
          {s.trips.map((t) => (
            <li key={t} className="rounded-[var(--radius)] border border-bad bg-bad-soft px-3 py-1.5 text-sm text-bad">
              <span className="font-medium">Interlock disparado </span>
              <span className="font-mono font-medium">{t}</span>: {INTERLOCKS[t].causa}. <span className="text-ink">{INTERLOCKS[t].accion}. Rearme: {INTERLOCKS[t].rearme.toLowerCase()}.</span>
              {AYUDA_INTERLOCK_V2[t] && <span className="mt-0.5 block text-ink">Qué hacer: {AYUDA_INTERLOCK_V2[t]}</span>}
            </li>
          ))}
        </ul>
      )}
      {lista.length === 0 ? (
        <p className="text-sm text-muted">Sin alarmas. Cuando salte una, saldrá aquí con su prioridad (alta, media o baja) y podrás ir al equipo.</p>
      ) : (
        <ul className="max-h-[36rem] space-y-1.5 overflow-y-auto pr-1" tabIndex={0} aria-label={`Lista de alarmas: ${lista.length}`}>
          {lista.map((a) => {
            const destino = selDeTag(a.tag);
            const ayuda = AYUDA_ALARMA_V2[a.id];
            return (
              <li key={a.id} className={`rounded-[var(--radius)] border px-3 py-1.5 text-sm ${PRIO[a.prio].cls}`}>
                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                  <span className="font-medium">Prioridad {PRIO[a.prio].label.toLowerCase()}</span>
                  <span className="font-mono">{fmtHora(a.since)}</span>
                  <span className="font-mono">{a.tag}</span>
                  <span>· {a.active ? (a.acked ? "reconocida" : "activa sin reconocer") : "normalizada sin reconocer"}</span>
                </div>
                <p className={`mt-0.5 ${a.acked ? "" : "font-medium"}`}>{a.text}</p>
                {ayuda && (
                  <details className="mt-1 text-ink">
                    <summary className="cursor-pointer text-xs underline">Qué significa y qué hago</summary>
                    <p className="mt-1 text-xs leading-relaxed">{ayuda.significa}</p>
                    <p className="mt-1 text-xs leading-relaxed">
                      <span className="font-medium">Qué hacer: </span>
                      {ayuda.hacer}
                    </p>
                  </details>
                )}
                <div className="mt-1 flex flex-wrap gap-2">
                  {!a.acked && (
                    <button type="button" className="rounded-[8px] border border-current px-2 py-0.5 text-xs font-medium" onClick={() => mandar({ tipo: "ackAlarma", id: a.id })}>
                      Reconocer
                    </button>
                  )}
                  {destino && (
                    <button type="button" className="rounded-[8px] border border-current px-2 py-0.5 text-xs font-medium" onClick={() => elegir(destino)}>
                      Ir al equipo
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ───────────────────────────── Tiempos de la hoja ───────────────────────────── */

const mmss = (seg: number) => {
  const m = Math.floor(Math.max(0, seg) / 60);
  const sg = Math.floor(Math.max(0, seg) % 60);
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min` : `${m} min ${String(sg).padStart(2, "0")} s`;
};

/** Cronómetros del DCS de los tiempos que pide la hoja (5, «Tiempos de la hoja»). */
export function Tiempos() {
  const { s } = useSim();
  const usados = s.cronometros.filter((c) => c.activo || c.cumplido !== null || c.desde !== null || c.reinicios.length > 0);
  const resto = s.cronometros.filter((c) => !usados.includes(c));
  return (
    <div className="space-y-3">
      <p className="max-w-[68ch] text-sm text-muted">
        El DCS cuenta solo los tiempos que pide la hoja: empiezan cuando se cumple la condición (agitador parado con dos fases, masa hirviendo con reflujo…) y se reinician si se rompe.
      </p>
      {usados.length === 0 && <p className="text-sm text-muted">Todavía no corre ningún tiempo.</p>}
      <ul className="space-y-3">
        {usados.map((c) => {
          const pct = Math.min(100, (c.acumulado / c.cumpleEn) * 100);
          const estado = c.cumplido !== null ? `cumplido a las ${fmtHora(c.cumplido)}` : c.activo ? "corriendo" : "parado";
          return (
            <li key={c.id} className="rounded-[var(--radius)] border border-line p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium text-ink">{c.texto}</span>
                <span className={`text-sm ${c.cumplido !== null ? "text-accent" : "text-muted"}`}>{estado}</span>
              </div>
              <p className="mt-1 font-mono text-sm tabular-nums text-ink">
                {mmss(c.acumulado)} de {mmss(c.cumpleEn)}
                {c.desde !== null && <span className="block text-muted sm:inline"><span className="hidden sm:inline"> · </span>desde las {fmtHora(c.desde)}</span>}
              </p>
              <Bar pct={pct} label={`${c.texto}: ${fmt(pct, 0)} %`} className="mt-2" />
              {c.reinicios.length > 0 && (
                <ul className="mt-2 space-y-0.5 text-sm text-ink">
                  {c.reinicios.map((r, i) => (
                    <li key={i}>
                      Reiniciado a las <span className="font-mono">{fmtHora(r.t)}</span>: {r.motivo}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {resto.length > 0 && (
        <p className="text-sm text-muted">
          Sin empezar: {resto.map((c) => `${c.texto.toLowerCase()} (${mmss(c.cumpleEn)})`).join(", ")}.
        </p>
      )}
    </div>
  );
}

/* ───────────────────────────── Laboratorio ───────────────────────────── */

export function Laboratorio() {
  const { s, mandar } = useSim();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["ipc", "Tomar muestra para el control en proceso"],
            ["ph", "Medir el pH de la acuosa"],
            ["kf", "Muestra para Karl Fischer (agua)"],
          ] as const
        ).map(([que, txt]) => (
          <button key={que} type="button" onClick={() => mandar({ tipo: "campo", accion: "muestra", que })} className="min-h-9 rounded-[9px] border border-line-strong bg-surface px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent">
            {txt}
          </button>
        ))}
      </div>
      {s.samples.length === 0 ? (
        <p className="text-sm text-muted">Sin muestras todavía.</p>
      ) : (
        <ul className="space-y-1.5 text-sm">
          {[...s.samples].reverse().map((m, i) => {
            const listo = m.ready <= s.t;
            const que = m.que === "ipc" ? "Control en proceso" : m.que === "ph" ? "pH de la acuosa" : "Karl Fischer";
            const res =
              m.que === "ipc" ? `B residual ${fmt(m.bResidual, 2)} %, impureza ${fmt(m.impureza, 2)} %, conversión ${fmt(m.conversion, 2)} %` : m.que === "ph" ? `pH ${fmt(m.ph, 1)}` : `agua ${fmt(m.agua, 3)} %`;
            return (
              <li key={i} className="rounded-[var(--radius)] border border-line px-3 py-1.5">
                <span className="font-medium text-ink">{que}</span> <span className="font-mono text-xs text-muted">tomada a las {fmtHora(m.t)}</span>
                <span className="block text-ink">{listo ? res : `Pendiente: resultado a las ${fmtHora(m.ready)}`}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ───────────────────────────── Registro ───────────────────────────── */

export function Registro() {
  const { s } = useSim();
  const ev = [...s.eventos].reverse().slice(0, 60);
  return ev.length === 0 ? (
    <p className="text-sm text-muted">Aún no hay acciones.</p>
  ) : (
    <ol className="max-h-80 space-y-0.5 overflow-y-auto text-sm" aria-label="Acciones y avisos, de la más reciente a la más antigua">
      {ev.map((e, i) => (
        <li key={i}>
          <span className="font-mono text-xs text-muted">{fmtHora(e.t)}</span> <span className="text-ink">{e.texto}</span>
        </li>
      ))}
    </ol>
  );
}

/* ───────────────────────────── Qué se mueve ahora ───────────────────────────── */

/** Líneas con caudal en texto: lo mismo que se ve animado en el sinóptico, para leerlo o escucharlo. */
export function LineasActivas() {
  const { flu } = useSim();
  const activas = (Object.keys(flu) as LineaId[]).filter((id) => flu[id].activo);
  if (!activas.length) return <p className="text-sm text-muted">No pasa nada por ninguna línea.</p>;
  return (
    <ul className="space-y-0.5 text-sm">
      {activas.map((id) => (
        <li key={id}>
          <span className="text-ink">
            {LINEAS[id].de} a {LINEAS[id].a}
          </span>
          <span className="text-muted">
            {" "}
            · {NOMBRE_FLUIDO[flu[id].fluido]}, <span className="font-mono">{flu[id].texto}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ───────────────────────────── Resumen por áreas (móvil, vista general) ───────────────────────────── */

export function ResumenAreas({ irArea }: { irArea: (a: AreaId) => void }) {
  const { s, lec, flu } = useSim();
  const L = (t: string) => {
    const l = lec[t];
    if (!l) return "—";
    return `${valorTxt(l.valor, INSTRUMENTOS[t]?.decimales ?? 1)} ${l.unidad}`;
  };
  const flujoDe = (ids: LineaId[]) => ids.filter((i) => flu[i]?.activo).map((i) => `${LINEAS[i].de} a ${LINEAS[i].a}: ${flu[i].texto}`);
  const tarjetas: { area: AreaId; titulo: string; filas: string[]; flujos: string[] }[] = [
    {
      area: "ht",
      titulo: "Tanques de cabeza",
      filas: ["HT-211", "HT-212", "HT-213", "HT-214", "HT-205"].map((h) => `${h}: ${fmt(kgTotal(s.recipientes[h as RecipienteId].m), 0)} kg`),
      flujos: flujoDe(["HT211-R204", "HT212-R204", "HT213-R204", "HT214-R204", "HT205-R204", "AP-HT212", "T210-HT211"]),
    },
    {
      area: "reactor",
      titulo: "Reactor y camisa",
      filas: [`Masa TI-204: ${L("TI-204")}`, `Presión PI-204: ${L("PI-204")}`, `Nivel LI-204: ${L("LI-204")}`, `Agitador M-204: ${estadoMotor(s.motores["M-204"])}`, `Camisa TI-204J: ${L("TI-204J")}`],
      flujos: flujoDe(["N2-R204", "R204-VENT", "TCU-CAMISA", "VAPOR-E204H", "CW-E204W", "GL-E204G"]),
    },
    {
      area: "cabeza",
      titulo: "Cabeza: condensador, S-204 y D-204",
      filas: [`Vapor TI-204V: ${L("TI-204V")}`, `Agua en S-204: ${L("LI-204I")}`, `D-204: ${L("LI-204R")}`],
      flujos: flujoDe(["R204-E204", "E204-R204", "E204-S204", "E204-D204", "S204-T207", "D204-T209", "E204V-VACIO"]),
    },
    {
      area: "fondo",
      titulo: "Fondo: decantación, S-206 y descarga",
      filas: [`XV-204F: ${s.valvulas["XV-204F"].estado}`, `S-206: ${fmt(litros(s.recipientes["S-206"].m), 0)} L`, `T-207: ${fmt(kgTotal(s.recipientes["T-207"].m), 0)} kg`, `Conductividad AI-204C: ${L("AI-204C")}`],
      flujos: flujoDe(["R204-FONDO", "FONDO-T207", "FONDO-S206", "FONDO-P207", "FONDO-T209", "S206-FONDO", "S206-T207", "S206-R204", "P207-C215", "P207-FN210"]),
    },
    {
      area: "aislamiento",
      titulo: "Aislamiento y secado: C-215 y FN-210",
      filas: [
        `C-215: ${L("XI-215")}, ${L("SI-215")}, torta ${L("WI-215")}`,
        `FN-210: ${L("XI-210")}`,
        `Líquido sobre la torta LI-210F: ${L("LI-210F")}`,
        `Torta WI-210F: ${L("WI-210F")}`,
        `Producto TI-210: ${L("TI-210")}; camisa TI-210J: ${L("TI-210J")}`,
        `Presión PI-210: ${L("PI-210.abs")}; palas ZI-210: ${L("ZI-210")}`,
        `Báscula WI-210E: ${L("WI-210E")}; envases cerrados: ${s.envasado.cerrados.length}`,
        `Aguas madres LI-208: ${L("LI-208")}`,
      ],
      flujos: flujoDe(["P207-C215", "P207-FN210", "C215-T208", "FN210-T208", "HT214-FN210", "HT214-C215", "N2-FN210", "FN210-VENT", "FN210-E210", "E210-D210", "C215-FN210", "FN210-ENV"]),
    },
    {
      area: "servicios",
      titulo: "Servicios",
      filas: [`Nitrógeno PI-N2: ${L("PI-N2")}`, `Aire PI-AI: ${L("PI-AI")}`, `Vapor PI-VAP: ${L("PI-VAP")}`],
      flujos: flujoDe(["T210-HT211", "T210-HT214"]),
    },
  ];
  return (
    <ul className="grid gap-3">
      {tarjetas.map((c) => (
        <li key={c.area} className="rounded-[var(--radius-lg)] border border-line bg-surface p-3 shadow-[var(--shadow)]">
          <h3 className="t-card text-ink">{c.titulo}</h3>
          <ul className="mt-1 space-y-0.5 font-mono text-sm tabular-nums text-ink">
            {c.filas.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {c.flujos.length > 0 && (
            <ul className="mt-1 space-y-0.5 text-sm text-accent">
              {c.flujos.map((f) => (
                <li key={f}>Pasa: {f}</li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => irArea(c.area)} className="mt-2 min-h-9 rounded-[9px] border border-line-strong bg-surface px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent">
            Ver el área
          </button>
        </li>
      ))}
    </ul>
  );
}
