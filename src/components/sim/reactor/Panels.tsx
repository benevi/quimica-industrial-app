"use client";

import { useState, type ReactNode } from "react";
import { Badge, Btn, Card } from "@/components/sim/ui";
import { AYUDA_ALARMA, AYUDA_INTERLOCK } from "@/sim/reactor/ayudas";
import { EQUIPOS, LETRAS } from "@/sim/reactor/pasos";
import {
  type State,
  type Inputs,
  type AlarmPriority,
  INTERLOCKS,
  P,
  ackAlarm,
  areaMojada,
  coefU,
  feedIndicado,
  feedReal,
  pesoDepositoB,
  fmt,
  fmtHora,
  nivel,
  o2,
  activa,
  pAbs,
  pGauge,
  puedeCargar,
  qCamisa,
  qReaccion,
  rearmarAgitador,
  rellenarBarrera,
  tmLeida,
  volLiquido,
} from "@/sim/reactor/model";

type Set = (fn: (s: State) => void) => void;

const PRIO: Record<AlarmPriority, { label: string; cls: string; order: number }> = {
  alta: { label: "Alta", cls: "border-bad bg-bad-soft text-bad", order: 0 },
  media: { label: "Media", cls: "border-[var(--color-signal)] bg-signal-soft text-ink", order: 1 },
  baja: { label: "Baja", cls: "border-line-strong bg-soft text-muted", order: 2 },
};

/* ───────────────────────────── Alarmas ───────────────────────────── */

export function AlarmList({ s, set }: { s: State; set: Set }) {
  const list = [...s.alarms].sort((a, b) => PRIO[a.prio].order - PRIO[b.prio].order || b.since - a.since);
  const sinReconocer = list.filter((a) => !a.acked).length;
  return (
    <Card
      title="Alarmas"
      right={
        <div className="flex items-center gap-2">
          {sinReconocer > 0 && <Badge tone="bad">{sinReconocer} sin reconocer</Badge>}
          <Btn onClick={() => set((x) => ackAlarm(x))} disabled={sinReconocer === 0}>
            Reconocer todas
          </Btn>
        </div>
      }
    >
      {s.trips.length > 0 && (
        <ul className="mb-3 space-y-1">
          {s.trips.map((t) => (
            <li key={t} className="rounded-[var(--radius)] border border-bad bg-bad-soft px-3 py-1.5 text-sm text-bad">
              <p>
                <span className="font-medium">Interlock disparado </span>
                <span className="font-mono font-medium">{t}</span>: {INTERLOCKS[t]}
              </p>
              <p className="mt-0.5 text-ink">Qué hacer: {AYUDA_INTERLOCK[t]}</p>
            </li>
          ))}
        </ul>
      )}
      {list.length > 0 && (
        <p className="mb-2 text-xs text-muted">Reconocer una alarma solo dice «la he visto»: no la arregla. La alarma sigue activa hasta que desaparece la causa.</p>
      )}
      {list.length === 0 ? (
        <p className="text-sm text-muted">Sin alarmas. Cuando salte una, aparecerá aquí con su prioridad (alta, media o baja) y una explicación de qué significa y qué hacer.</p>
      ) : (
        <ul className="space-y-1.5" aria-live="polite">
          {list.map((a) => (
            <li key={a.id} className={`rounded-[var(--radius)] border px-3 py-1.5 text-sm ${PRIO[a.prio].cls}`}>
              <div className={`flex flex-wrap items-center gap-2 ${a.acked ? "" : "font-medium"}`}>
                <span className="w-12 text-xs">{PRIO[a.prio].label}</span>
                <span className="font-mono text-xs">{fmtHora(a.since)}</span>
                <span className="font-mono text-xs">{a.tag}</span>
                <span className="min-w-0 flex-1">{a.text}</span>
                <span className="text-xs">{a.active ? (a.acked ? "Reconocida" : "Activa sin reconocer") : "Normalizada sin reconocer"}</span>
                {!a.acked && (
                  <button type="button" className="rounded-[8px] border border-current px-2 py-0.5 text-xs font-medium" onClick={() => set((x) => ackAlarm(x, a.id))}>
                    Reconocer
                  </button>
                )}
              </div>
              {AYUDA_ALARMA[a.id] && (
                <details className="mt-1 text-ink">
                  <summary className="cursor-pointer text-xs underline">Qué significa y qué hago</summary>
                  <p className="mt-1 text-xs leading-relaxed">{AYUDA_ALARMA[a.id].significa}</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    <span className="font-medium">Qué hacer: </span>
                    {AYUDA_ALARMA[a.id].hacer}
                  </p>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ───────────────────────────── Sinóptico ───────────────────────────── */

export function Synoptic({ s }: { s: State }) {
  const lvl = Math.min(100, nivel(s));
  const vesselTop = 40;
  const vesselH = 200;
  const fillY = vesselTop + vesselH * (1 - Math.min(lvl, 110) / 110);
  const i = s.inputs;
  const on = (b: boolean) => (b ? "#d97706" : "#64748b");
  // El estado va también en texto, no solo en el color de la línea
  const est = (b: boolean, si = "abierta", no = "cerrada") => (b ? si : no);
  const n2Linea = i.xvN2 || (i.picOn && pGauge(s) < i.pSp);
  const ventLinea = i.xvVent || (i.picOn && pGauge(s) > i.pSp + 0.02);
  const tag = (x: number, y: number, t: string, v: string) => (
    <g>
      <rect x={x} y={y} width={100} height={34} rx={5} fill="#1b2030" stroke="#2f3648" />
      <text x={x + 7} y={y + 13} fontSize={10} fill="#9aa5b8">
        {t}
      </text>
      <text x={x + 7} y={y + 28} fontSize={12.5} fill="#fff" style={{ fontFamily: "var(--font-mono)" }}>
        {v}
      </text>
    </g>
  );
  return (
    <div className="space-y-2">
    <figure className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-[#111522] p-3 shadow-[var(--shadow)]">
      <svg viewBox="0 0 640 330" className="min-w-[560px]" role="img" aria-label="Sinóptico del reactor R-204 con sus lecturas">
        {/* Condensador */}
        <rect x={150} y={4} width={160} height={22} rx={6} fill="#1f2a3d" stroke={on(i.aguaCond)} />
        <text x={158} y={19} fontSize={11} fill="#cbd5e1">
          E-204 · {i.destilar ? "destilación" : "reflujo"} · agua {i.aguaCond ? "sí" : "no"}
        </text>
        <path d={`M230 26 V${vesselTop - 8} H290 V${vesselTop}`} fill="none" stroke="#64748b" strokeWidth={3} />
        {/* Camisa y recipiente */}
        <rect x={196} y={vesselTop + 30} width={248} height={vesselH - 10} rx={34} fill="none" stroke={s.u > 1 ? "#ef4444" : s.u < -1 ? "#38bdf8" : "#475569"} strokeWidth={6} />
        <rect x={206} y={vesselTop} width={228} height={vesselH} rx={30} fill="#1e2433" stroke="#94a3b8" strokeWidth={2} />
        <clipPath id="vessel">
          <rect x={206} y={vesselTop} width={228} height={vesselH} rx={30} />
        </clipPath>
        <rect x={206} y={fillY} width={228} height={vesselTop + vesselH - fillY} fill="#2563eb" opacity={0.35} clipPath="url(#vessel)" />
        {/* Agitador */}
        <line x1={320} y1={vesselTop - 14} x2={320} y2={vesselTop + vesselH - 30} stroke="#cbd5e1" strokeWidth={3} />
        <rect x={328} y={vesselTop - 22} width={44} height={18} rx={3} fill={s.agitDisparado ? "#ef4444" : on(s.rpm > 1)} />
        <text x={334} y={vesselTop - 9} fontSize={10} fill="#fff">
          M-204
        </text>
        <text x={378} y={vesselTop - 9} fontSize={9.5} fill="#cbd5e1">
          {s.agitDisparado ? "disparado" : s.rpm > 1 ? "en marcha" : "parado"}
        </text>
        <g transform={`translate(320 ${vesselTop + vesselH - 30}) rotate(${(s.t * s.rpm * 6) % 360})`}>
          <rect x={-38} y={-3} width={76} height={6} fill="#cbd5e1" />
        </g>
        {/* Válvula de fondo */}
        <line x1={320} y1={vesselTop + vesselH} x2={320} y2={vesselTop + vesselH + 30} stroke="#64748b" strokeWidth={3} />
        <rect x={310} y={vesselTop + vesselH + 30} width={20} height={14} fill={on(i.fondo)} />
        <text x={336} y={vesselTop + vesselH + 41} fontSize={10} fill="#cbd5e1">
          XV-204F {est(i.fondo)} · P-207 a R-205
        </text>
        {/* Entradas */}
        <line x1={120} y1={vesselTop + 10} x2={232} y2={vesselTop + 10} stroke={on(i.carga)} strokeWidth={3} />
        <text x={8} y={vesselTop + 14} fontSize={10} fill="#cbd5e1">
          P-210 solución T-210
        </text>
        <text x={8} y={vesselTop + 26} fontSize={9.5} fill={i.carga ? "#fbbf24" : "#9aa5b8"}>
          {est(i.carga, "cargando", "parada")}
        </text>
        <line x1={120} y1={vesselTop + 40} x2={232} y2={vesselTop + 40} stroke={on(feedReal(s) > 0)} strokeWidth={3} />
        <text x={8} y={vesselTop + 44} fontSize={10} fill="#cbd5e1">
          P-205 reactivo B
        </text>
        <text x={8} y={vesselTop + 56} fontSize={9.5} fill={feedReal(s) > 0 ? "#fbbf24" : "#9aa5b8"}>
          {feedReal(s) > 0 ? "entra B" : "parada"}
        </text>
        <line x1={408} y1={vesselTop + 10} x2={520} y2={vesselTop + 10} stroke={on(i.xvN2 || (i.picOn && pGauge(s) < i.pSp))} strokeWidth={3} />
        <text x={526} y={vesselTop + 14} fontSize={10} fill="#cbd5e1">
          N₂ {est(n2Linea, "abierto", "cerrado")}
        </text>
        <line x1={408} y1={vesselTop + 30} x2={520} y2={vesselTop + 30} stroke={on(i.xvVent || (i.picOn && pGauge(s) > i.pSp + 0.02))} strokeWidth={3} />
        <text x={526} y={vesselTop + 34} fontSize={10} fill="#cbd5e1">
          Venteo {est(ventLinea, "abierto", "cerrado")}
        </text>
        <line x1={408} y1={vesselTop + 50} x2={520} y2={vesselTop + 50} stroke={on(i.vacio)} strokeWidth={3} />
        <text x={526} y={vesselTop + 54} fontSize={10} fill="#cbd5e1">
          Vacío {est(i.vacio, "en marcha", "parado")}
        </text>
        {/* Lecturas */}
        {tag(8, 120, "TI-204A masa", fmt(tmLeida(s)) + " °C")}
        {tag(8, 160, "TI-204B masa", fmt(s.tm) + " °C")}
        {tag(8, 200, "TI-204J camisa", fmt(s.tj) + " °C")}
        {tag(8, 240, "FI-205 B", fmt(feedIndicado(s), 0) + " kg/h")}
        {tag(532, 120, "PI-204", fmt(pGauge(s), 3) + " bar g")}
        {tag(532, 160, "LI-204 nivel", fmt(nivel(s)) + " %")}
        {tag(532, 200, "AI-204 O₂", fmt(o2(s), 2) + " %")}
        {tag(532, 240, "SI-204", fmt(s.rpm, 0) + " rpm")}
        {tag(432, 284, "PI-204D disco", fmt(s.pDisco, 2) + " bar g")}
        {tag(100, 284, "LI-204S barrera", fmt(s.barrera, 0) + " %")}
        {tag(536, 284, "PI-N2 red de N₂", fmt(activa(s, "nitrogeno") ? 0.3 : P.pN2Red, 1) + " bar g")}
      </svg>
      <figcaption className="mt-1 px-1 text-xs text-[#b6bfce]">
        Líneas en naranja: hay paso (válvula abierta o bomba en marcha); en gris: cerrada. Camisa en rojo: calienta; en azul: enfría.
      </figcaption>
    </figure>
    <Leyenda />
    </div>
  );
}

/** Cómo leer las etiquetas del panel: letras de la norma ISA y equipos. */
function Leyenda() {
  return (
    <details className="rounded-[var(--radius)] border border-line bg-surface px-3 py-2 text-sm">
      <summary className="cursor-pointer font-medium">Cómo leer las etiquetas (TI, PIC, FQ…)</summary>
      <div className="mt-2 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-muted">
            Cada instrumento tiene una etiqueta: la primera letra dice qué mide y las siguientes qué hace. <span className="font-mono">TIC-204</span> es «temperatura, indicador y controlador» del equipo 204.
          </p>
          <dl className="mt-2 space-y-0.5">
            {LETRAS.map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt className="w-32 shrink-0 font-mono">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <dl className="space-y-1">
          {EQUIPOS.map(([k, v]) => (
            <div key={k}>
              <dt className={`inline ${/[0-9]|^XV$|^TCU$/.test(k) ? "font-mono" : "font-medium"}`}>{k}</dt>
              <dd className="inline text-muted">: {v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}

/* ───────────────────────────── Mandos ───────────────────────────── */

function Face({ tag, title, ayuda, children }: { tag: string; title: string; ayuda?: string; children: ReactNode }) {
  return (
    <section id={`mando-${tag}`} className="scroll-mt-4 rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] p-4 sm:p-5">
      <h4 className={`${ayuda ? "mb-1" : "mb-3"} text-sm font-medium`}>
        <span className="font-mono text-muted">{tag}</span> {title}
      </h4>
      {ayuda && <p className="mb-3 text-xs leading-relaxed text-muted">{ayuda}</p>}
      <div className="space-y-2.5 text-sm">{children}</div>
    </section>
  );
}

function NumInput({ label, value, unit, min, max, stepv, onSet }: { label: string; value: number; unit: string; min: number; max: number; stepv: number; onSet: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(value).replace(".", ",");
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(",", "."));
    if (Number.isFinite(n)) onSet(Math.min(max, Math.max(min, n)));
    setDraft(null);
  };
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="min-w-0 text-muted">{label}</span>
      <span className="flex shrink-0 items-center gap-1">
        <input
          inputMode="decimal"
          step={stepv}
          className="w-20 rounded-[var(--radius)] border border-line-strong bg-surface px-2 py-1.5 text-right font-mono"
          value={shown}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
        <span className="w-10 text-xs text-muted">{unit}</span>
      </span>
    </label>
  );
}

/** Interruptor de panel. `tipo` cambia el texto: motores y bombas (en marcha / parado), válvulas (abierta / cerrada)
 * y controladores (automático / manual). El botón muestra el estado actual; pulsarlo lo cambia. */
function Toggle({ label, on, onClick, disabled, title, tipo = "motor" }: { label: string; on: boolean; onClick: () => void; disabled?: boolean; title?: string; tipo?: "motor" | "valvula" | "control" }) {
  const txt = tipo === "valvula" ? (on ? "Abierta" : "Cerrada") : tipo === "control" ? (on ? "Automático" : "Apagado") : on ? "En marcha" : "Parado";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0 text-muted">{label}</span>
      <Btn pressed={on} onClick={onClick} disabled={disabled} title={title}>
        {txt}
      </Btn>
    </div>
  );
}

export function Faceplates({ s, set, onMsg }: { s: State; set: Set; onMsg: (m: string) => void }) {
  const i = s.inputs;
  const inp = (fn: (x: Inputs, st: State) => void) => set((x) => fn(x.inputs, x));
  const qj = qCamisa(s) / 1000;
  const qr = qReaccion(s) / 1000;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Face tag="M-204" title="Agitador" ayuda="Mezcla la masa. Sin agitar, la camisa casi no pasa calor y el reactivo se acumula sin mezclarse.">
        <Toggle
          label="Motor"
          on={i.agitOn && !s.agitDisparado}
          onClick={() =>
            inp((x, st) => {
              if (st.agitDisparado) return;
              x.agitOn = !x.agitOn;
            })
          }
        />
        <NumInput label="Consigna" value={i.agitSp} unit="rpm" min={0} max={P.rpmMax} stepv={5} onSet={(v) => inp((x) => (x.agitSp = v))} />
        <p className="text-xs text-muted">
          Lectura {fmt(s.rpm, 0)} rpm · volumen {fmt(volLiquido(s) * 1000, 0)} L (mínimo para agitar {fmt(P.volMinAgitacion * 1000, 0)} L)
        </p>
        {s.agitDisparado && (
          <Btn tone="danger" onClick={() => set((x) => rearmarAgitador(x))} title="Solo tras comprobar la causa y con el permiso del jefe de turno">
            Rearmar el motor
          </Btn>
        )}
      </Face>

      <Face tag="TIC-204" title="Temperatura de masa (maestro)" ayuda="Le dices a qué temperatura quieres la masa y él calcula a qué temperatura debe ir la camisa. Solo manda si la camisa está en «Cascada».">
        <Toggle tipo="control" label="Control automático" on={i.ticMasaOn} onClick={() => inp((x) => (x.ticMasaOn = !x.ticMasaOn))} />
        <NumInput label="Consigna de masa" value={i.tMasaSp} unit="°C" min={0} max={130} stepv={1} onSet={(v) => inp((x) => (x.tMasaSp = v))} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-muted">Sonda para el control</span>
          <span className="flex flex-wrap gap-1">
            <Btn pressed={!i.sondaB} onClick={() => inp((x) => (x.sondaB = false))}>
              TT-204A
            </Btn>
            <Btn pressed={i.sondaB} onClick={() => inp((x) => (x.sondaB = true))}>
              TT-204B
            </Btn>
          </span>
        </div>
        <p className="text-xs text-muted">
          Masa {fmt(tmLeida(s))} °C · límite camisa-masa ±{P.dTmax} °C
        </p>
      </Face>

      <Face tag="TIC-204J" title="Camisa y unidad de termorregulación" ayuda="Calienta o enfría el fluido que pasa por la camisa. Manual: tú das la salida. Auto: tú das la temperatura de camisa. Cascada: se la da el TIC-204.">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-muted">Modo</span>
          <span className="flex flex-wrap gap-1">
            {(["MAN", "AUTO", "CAS"] as const).map((m) => (
              <Btn key={m} pressed={i.jMode === m} onClick={() => inp((x) => (x.jMode = m))} title={m === "MAN" ? "Manual: tú fijas la salida" : m === "AUTO" ? "Automático: tú fijas la temperatura de camisa" : "Cascada: la consigna la da TIC-204"}>
                {m === "MAN" ? "Manual" : m === "AUTO" ? "Auto" : "Cascada"}
              </Btn>
            ))}
          </span>
        </div>
        {i.jMode === "MAN" && <NumInput label="Salida (− frío, + calor)" value={i.jOut} unit="%" min={-100} max={100} stepv={5} onSet={(v) => inp((x) => (x.jOut = v))} />}
        {i.jMode === "AUTO" && <NumInput label="Consigna de camisa" value={i.jSp} unit="°C" min={-10} max={P.tJacketMax} stepv={1} onSet={(v) => inp((x) => (x.jSp = v))} />}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-muted">Medio de frío</span>
          <span className="flex flex-wrap gap-1">
            <Btn pressed={i.medio === "agua"} onClick={() => inp((x) => (x.medio = "agua"))}>
              Agua de torre
            </Btn>
            <Btn pressed={i.medio === "glicol"} onClick={() => inp((x) => (x.medio = "glicol"))}>
              Glicol
            </Btn>
          </span>
        </div>
        <p className="text-xs text-muted">
          Camisa {fmt(s.tj)} °C (consigna {fmt(s.jSpCalc)}) · salida {fmt(s.u, 0)} % · pasan {fmt(qj)} kW · U·A {fmt((coefU(s) * areaMojada(s)) / 1000, 2)} kW/K
        </p>
      </Face>

      <Face tag="PIC-204" title="Presión, nitrógeno y vacío" ayuda="En automático mete nitrógeno si la presión baja de la consigna y abre el venteo si sube. Para inertizar se usan a mano el vacío y el nitrógeno.">
        <Toggle tipo="control" label="Control automático (N₂ y venteo)" on={i.picOn} onClick={() => inp((x) => (x.picOn = !x.picOn))} />
        <NumInput label="Consigna" value={i.pSp} unit="bar g" min={0} max={0.4} stepv={0.01} onSet={(v) => inp((x) => (x.pSp = v))} />
        <Toggle tipo="valvula" label="XV-204N nitrógeno manual" on={i.xvN2} onClick={() => inp((x) => (x.xvN2 = !x.xvN2))} />
        <Toggle tipo="valvula" label="XV-204V venteo manual" on={i.xvVent} onClick={() => inp((x) => (x.xvVent = !x.xvVent))} />
        <Toggle label="P-206 bomba de vacío" on={i.vacio} onClick={() => inp((x) => (x.vacio = !x.vacio))} />
        <p className="text-xs text-muted">
          {fmt(pGauge(s), 3)} bar g = {fmt(pAbs(s) * 1000, 0)} mbar abs · O₂ {fmt(o2(s), 2)} % · PI-N2 red {fmt(activa(s, "nitrogeno") ? 0.3 : P.pN2Red, 1)} bar g
        </p>
        <p className="text-xs text-muted">
          Ciclos hechos: {s.ciclos.length}
          {s.ciclos.length > 0 && <> · presión mínima de cada uno: {s.ciclos.map((c, k) => `${k + 1}.º ${c.pMin}`).join(", ")} mbar abs</>}
          {s.enCiclo && <> · ciclo en curso: {s.enCiclo.fase === "vacio" ? "haciendo vacío" : "rellenando con N₂ (cuenta al pasar de 900 mbar abs con la válvula cerrada)"}</>}
        </p>
      </Face>

      <Face tag="P-210" title="Carga de solución de AX-21" ayuda="Pasa la solución del tanque T-210 al reactor. El totalizador FQ-204 cuenta los kilos que entran.">
        <Toggle
          label="Bomba y válvula de carga"
          on={i.carga}
          onClick={() =>
            set((x) => {
              if (!x.inputs.carga) {
                const msg = puedeCargar(x);
                if (msg) {
                  onMsg(msg);
                  return;
                }
              }
              x.inputs.carga = !x.inputs.carga;
            })
          }
        />
        <NumInput label="Preselección: parar en" value={i.cargaPreset ?? 0} unit="kg" min={0} max={5000} stepv={10} onSet={(v) => inp((x) => (x.cargaPreset = v))} />
        <p className="text-xs text-muted">FQ-204 {fmt(s.solCargada, 0)} kg · nivel {fmt(nivel(s))} % · la bomba para sola al llegar a la preselección (0 = sin preselección)</p>
      </Face>

      <Face tag="FIC-205" title="Adición del reactivo B" ayuda="La dosificadora mete el reactivo B al caudal de la consigna. La reacción desprende calor: el caudal manda sobre la temperatura.">
        <Toggle label="Dosificadora P-205" on={i.dosif} onClick={() => inp((x) => (x.dosif = !x.dosif))} />
        <NumInput label="Consigna de caudal" value={i.feedSp} unit="kg/h" min={0} max={P.feedMax} stepv={10} onSet={(v) => inp((x) => (x.feedSp = v))} />
        <NumInput label="Preselección: parar en" value={i.bPreset ?? 0} unit="kg" min={0} max={P.depositoB} stepv={1} onSet={(v) => inp((x) => (x.bPreset = v))} />
        <Toggle tipo="valvula" label="XV-205 aislamiento manual de B" on={!i.aislaB} onClick={() => inp((x) => (x.aislaB = !x.aislaB))} title="Válvula manual de la línea de B: abierta o cerrada" />
        <p className="text-xs text-muted">
          FI-205 {fmt(feedIndicado(s), 0)} kg/h · FQ-205 {fmt(s.bIndicado, 1)} kg · báscula del depósito WI-205 {fmt(pesoDepositoB(s), 1)} kg · calor de reacción {fmt(qr)} kW
        </p>
        {s.inicioAdicion !== null && (
          <p className="text-xs text-muted">
            Adición desde las {fmtHora(s.inicioAdicion)}
            {s.finAdicion !== null && <> hasta las {fmtHora(s.finAdicion)}</>} · masa entre {fmt(s.minTmAdicion ?? 0)} y {fmt(s.maxTmAdicion ?? 0)} °C
          </p>
        )}
      </Face>

      <Face tag="E-204" title="Condensador" ayuda="Enfría el vapor de tolueno. En reflujo, el líquido vuelve al reactor; en destilación, se va al depósito D-204.">
        <Toggle tipo="valvula" label="Agua del condensador" on={i.aguaCond} onClick={() => inp((x) => (x.aguaCond = !x.aguaCond))} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-muted">Retorno del condensado</span>
          <span className="flex flex-wrap gap-1">
            <Btn pressed={!i.destilar} onClick={() => inp((x) => (x.destilar = false))}>
              Reflujo
            </Btn>
            <Btn pressed={i.destilar} onClick={() => inp((x) => (x.destilar = true))}>
              Destilación
            </Btn>
          </span>
        </div>
        <p className="text-xs text-muted">
          {s.inicioReflujo !== null && <>Inicio del reflujo {fmtHora(s.inicioReflujo)} · </>}Reflujo acumulado {fmt(s.tiempoReflujo / 60, 0)} min · destilado {fmt(s.mDest, 0)} kg · vapor al venteo {fmt(s.vaporVenteo, 0)} kg/h
        </p>
      </Face>

      <Face tag="P-207" title="Descarga a R-205" ayuda="Abre la válvula de fondo XV-204F y arranca la bomba que lleva el contenido al reactor R-205.">
        <Toggle tipo="valvula" label="Válvula de fondo y bomba" on={i.fondo} onClick={() => inp((x) => (x.fondo = !x.fondo))} />
        <p className="text-xs text-muted">Descargado {fmt(s.mDescargado, 0)} kg</p>
      </Face>

      <Face tag="M-204S" title="Cierre del agitador" ayuda="El líquido de barrera mantiene estanco el eje del agitador. Si baja solo, el cierre pierde.">
        <p className="text-xs text-muted">Líquido de barrera {fmt(s.barrera, 0)} % (40 – 80 %)</p>
        <Btn onClick={() => set((x) => rellenarBarrera(x))} disabled={s.barrera >= 40}>
          Rellenar con la bomba manual
        </Btn>
      </Face>
    </div>
  );
}

/* ───────────────────────────── Tendencias ───────────────────────────── */

const SERIES = [
  { key: "tm", label: "Masa TI-204A", color: "#f59e0b", unit: "°C", lo: 0, hi: 140 },
  { key: "tj", label: "Camisa TI-204J", color: "#60a5fa", unit: "°C", lo: 0, hi: 140 },
  { key: "p", label: "Presión PI-204", color: "#f87171", unit: "bar g", lo: -1, hi: 2 },
  { key: "feed", label: "Adición FI-205", color: "#c084fc", unit: "kg/h", lo: 0, hi: 1200 },
  { key: "nivel", label: "Nivel LI-204", color: "#94a3b8", unit: "%", lo: 0, hi: 100 },
] as const;

export function Trends({ s }: { s: State }) {
  const [win, setWin] = useState(120);
  const [on, setOn] = useState<Record<string, boolean>>({ tm: true, tj: true, p: false, feed: true, nivel: false });
  const t1 = s.t;
  const t0 = Math.max(0, t1 - win * 60);
  const pts = s.hist.filter((h) => h.t >= t0);
  const W = 640;
  const H = 200;
  const x = (t: number) => ((t - t0) / Math.max(1, t1 - t0)) * W;
  return (
    <Card
      title="Tendencias"
      right={
        <div className="flex flex-wrap gap-1">
          {[30, 120, 480].map((m) => (
            <Btn key={m} pressed={win === m} onClick={() => setWin(m)}>
              {m < 60 ? `${m} min` : `${m / 60} h`}
            </Btn>
          ))}
        </div>
      }
    >
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {SERIES.map((sr) => (
          <label key={sr.key} className="flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" className="accent-[var(--accent)]" checked={on[sr.key]} onChange={() => setOn({ ...on, [sr.key]: !on[sr.key] })} />
            <span aria-hidden className="inline-block h-2 w-3 rounded-full" style={{ background: sr.color }} />
            {sr.label} ({sr.lo} a {sr.hi} {sr.unit})
          </label>
        ))}
      </div>
      <p className="mb-2 text-xs text-muted">Las rayas horizontales marcan la escala de temperatura (35, 70 y 105 °C). Cada curva va en su propia escala, la que dice su casilla.</p>
      <svg viewBox={`0 0 ${W} ${H + 18}`} className="w-full rounded-[var(--radius)] bg-[#111522]" role="img" aria-label="Gráfico de tendencias del reactor">
        {[0.25, 0.5, 0.75].map((f) => (
          <g key={f}>
            <line x1={0} x2={W} y1={H * f} y2={H * f} stroke="#2f3648" />
            <text x={4} y={H * f - 3} fontSize={10} fill="#9aa5b8">
              {fmt(140 * (1 - f), 0)} °C
            </text>
          </g>
        ))}
        {SERIES.filter((sr) => on[sr.key]).map((sr) => {
          const d = pts
            .map((h, k) => {
              const v = h[sr.key];
              const y = H - ((Math.min(sr.hi, Math.max(sr.lo, v)) - sr.lo) / (sr.hi - sr.lo)) * H;
              return `${k ? "L" : "M"}${x(h.t).toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ");
          return <path key={sr.key} d={d} fill="none" stroke={sr.color} strokeWidth={1.6} />;
        })}
        <text x={4} y={H + 14} fontSize={11} fill="#9aa5b8">
          {fmtHora(t0)}
        </text>
        <text x={W - 40} y={H + 14} fontSize={11} fill="#9aa5b8">
          {fmtHora(t1)}
        </text>
      </svg>
    </Card>
  );
}

/** Indicador grande tipo panel. Fuera de límite cambia de color y además lo dice con texto. */
function Indicador({ label, value, unit, alert, nota }: { label: string; value: string; unit: string; alert: boolean; nota: string }) {
  return (
    <div className={`min-w-0 rounded-[var(--radius)] border px-3 py-2 ${alert ? "border-[#f87171] bg-[#3a1a18]" : "border-[#2f3648] bg-[#1b2030] dark:border-[#2a3142] dark:bg-[#0b0e15]"}`}>
      <div className={`flex flex-wrap items-baseline justify-between gap-x-2 text-xs ${alert ? "text-[#fecaca]" : "text-[#9aa5b8]"}`}>
        <span>{label}</span>
        {alert && <span className="font-medium">Fuera de límite</span>}
      </div>
      <div className="font-mono text-xl font-medium tabular-nums text-white">
        {value}
        <span className="ml-1 text-sm font-normal text-[#b6bfce]">{unit}</span>
      </div>
      <div className={`text-xs ${alert ? "text-[#fecaca]" : "text-[#9aa5b8]"}`}>{nota}</div>
    </div>
  );
}

export function Readouts({ s }: { s: State }) {
  const dT = s.tj - s.tm;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Indicador label="Masa TI-204A" value={fmt(tmLeida(s))} unit="°C" alert={s.alarms.some((a) => a.active && a.tag === "TI-204")} nota="Adición: 68 a 75 °C" />
      <Indicador label="Camisa − masa" value={fmt(dT)} unit="°C" alert={Math.abs(dT) > P.dTmax} nota={dT > 1 ? "La camisa calienta · máx. ±50" : dT < -1 ? "La camisa enfría · máx. ±50" : "Sin intercambio · máx. ±50"} />
      <Indicador label="Presión PI-204" value={fmt(pGauge(s), 3)} unit="bar g" alert={pGauge(s) > 0.5} nota="Normal 0,05 · alarma 0,5" />
      <Indicador label="Adición FI-205" value={fmt(feedIndicado(s), 0)} unit="kg/h" alert={feedIndicado(s) > 720} nota="Hoja: 600 como máximo" />
    </div>
  );
}
