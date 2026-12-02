"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as E from "@/sim/engine";
import type { Sim } from "@/sim/engine";
import { CODIGOS, GUIADO, currentTask, nextFieldId } from "@/sim/guiado";
import Link from "next/link";
import { Sheet } from "./Sheet";
import { Icon } from "@/components/icons";
import { Disclosure, btn } from "@/components/ui";
import { Badge, Btn, Card } from "./ui";
import {
  PanelCarga, PanelCentrifugacion, PanelCristalizacion, PanelDispensacion, PanelEnvasado, PanelFiltracion,
  PanelPrevias, PanelReaccion, PanelSecado,
} from "./Panels";
import { QAReport } from "./QAReport";
import { PlantView } from "./PlantView";
import { Coach, goToTarget } from "./Coach";
import { ValveBank } from "./Valves";
import { IncidentCard } from "./IncidentCard";

const KEY = "quimica-app:simulador:v1";
/** Preferencia de cada usuario: pistas ocultas en los lotes de práctica. */
const HINTS_KEY = "quimica-app:simulador:pistas";
/** Se marca al cerrar el primer lote, para destacar en la portada el paso que toca. */
const DONE_KEY = "quimica-app:simulador:hecho";

function load(): Sim | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Sim;
    return s.version === 1 ? E.migrate(s) : null;
  } catch {
    return null;
  }
}

function save(s: Sim | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* sin almacenamiento: el lote vive solo en esta pestaña */
  }
}

type StartOpts = { guided?: boolean; events: E.EventId[] };

/** Pantalla de inicio: el objetivo, la progresión (guiado, normal, incidencias) y la elección de incidencias. */
function Start({ onStart }: { onStart: (o: StartOpts) => void }) {
  const [sel, setSel] = useState<E.EventId[]>(E.CLASICAS);
  const [hasDone, setHasDone] = useState(false);
  // Desde una lección se puede llegar con ?modo=guiado o ?incidencia=frio
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const inc = q.get("incidencia") as E.EventId | null;
    if (inc && E.EVENTS.some((e) => e.id === inc)) setSel([inc]);
    try {
      setHasDone(localStorage.getItem(DONE_KEY) != null);
    } catch {}
  }, []);
  const toggle = (id: E.EventId) => setSel((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const azar = () => {
    const ids = E.EVENTS.map((e) => e.id).sort(() => Math.random() - 0.5);
    onStart({ events: ids.slice(0, 1 + Math.floor(Math.random() * 2)) });
  };
  const steps = [
    { t: "Lote guiado", d: "Sin incidencias. Te explica cada etapa: qué haces, por qué y dónde pulsar." },
    { t: "Lote normal", d: "El mismo lote sin explicaciones. Puedes ocultar las pistas y seguir solo la hoja." },
    { t: "Lote con incidencias", d: "Averías y fallos que también pasan en planta: parar en seguro, avisar, registrar y abrir desviación." },
  ];
  return (
    <section aria-labelledby="sim-start" className="space-y-8 rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] p-6 sm:p-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="max-w-[62ch]">
          <h2 id="sim-start" className="t-h2">
            Tu objetivo: un lote que QA pueda liberar
          </h2>
          <p className="mt-2 leading-relaxed text-muted">
            Vas a fabricar un lote de un principio activo ficticio, el <span className="font-mono">FX-101</span>, de la pesada al envasado, como operador de
            planta. Haces cada operación en su equipo y anotas cada dato en la hoja de producción (<span lang="en">batch record</span>) en el momento. Al
            final, Calidad (QA) revisa tu registro y te dice qué estuvo bien, qué no y qué lección repasar.
          </p>
          <ol className="mt-5 space-y-3">
            {steps.map((x, i) => (
              <li key={x.t} className="flex gap-3">
                <span aria-hidden className={`bubble h-8 w-8 shrink-0 text-sm font-semibold ${i === (hasDone ? 1 : 0) ? "bubble-current" : ""}`}>
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed">
                  <span className="font-medium text-ink">{x.t}.</span> <span className="text-muted">{x.d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={() => onStart({ guided: true, events: [] })} className={hasDone ? btn.secondary : btn.primary}>
              Empezar el lote guiado
              {!hasDone && <Icon name="arrow" className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => onStart({ events: [] })} className={hasDone ? btn.primary : btn.secondary}>
              Empezar un lote normal
              {hasDone && <Icon name="arrow" className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-3 text-xs text-muted">
            Un lote completo son unos 140 pasos: cuenta con una hora, más o menos, la primera vez. Se guarda solo en este navegador y puedes seguir otro día.
          </p>
        </div>
        <aside aria-label="Datos del lote" className="h-fit rounded-[var(--radius)] border border-line bg-soft p-4 text-sm">
          <p className="border-b border-line pb-2 font-mono text-lg font-semibold text-ink">FX-101</p>
          <dl className="mt-1 divide-y divide-line">
            {[
              ["Orden de fabricación", "FX-101/26-0147", true],
              ["Partida", "100 kg de 4-aminofenol", false],
              ["Etapas", "10, de las verificaciones a la limpieza", false],
              ["Equipos", "Reactor, filtro, cristalizador, centrífuga y secadero", false],
              ["Incidencias posibles", String(E.EVENTS.length), true],
            ].map(([k, v, mono]) => (
              <div key={String(k)} className="flex flex-col gap-0.5 py-2">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className={`text-ink ${mono ? "font-mono tabular-nums" : ""}`}>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
      <div className="border-t border-line pt-6">
        <h3 className="t-card">Lote con incidencias</h3>
        <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-muted">
          Para cuando ya hayas hecho el lote guiado. Elige qué quieres practicar o deja que salgan al azar. Verás cuándo salta cada una, pero qué hacer lo
          decides tú (puedes ocultar las pistas), y QA lo valora al final.
        </p>
        <fieldset className="mt-4 max-w-3xl">
          <legend className="text-sm font-medium">Incidencias de este lote</legend>
          <ul className="mt-2 border-t border-line text-sm">
            {E.EVENTS.map((e) => (
              <li key={e.id} className="border-b border-line">
                <label className="flex cursor-pointer items-start gap-3 py-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[var(--accent)]"
                    checked={sel.includes(e.id)}
                    onChange={() => toggle(e.id)}
                  />
                  <span>
                    {e.title} <span className="text-muted">({e.when})</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" disabled={sel.length === 0} onClick={() => onStart({ events: sel })} className={btn.secondary}>
            {sel.length === 0 ? "Marca al menos una incidencia" : `Empezar con ${sel.length === 1 ? "esta incidencia" : `estas ${sel.length} incidencias`}`}
          </button>
          <button type="button" onClick={azar} className={btn.secondary}>
            Una o dos incidencias al azar, sin saber cuáles
          </button>
        </div>
      </div>
    </section>
  );
}

/** Modo guiado: qué estás haciendo en esta etapa y por qué. */
function GuidedBox({ sec }: { sec: E.SectionId }) {
  const g = GUIADO[sec];
  return (
    <Card title="Qué estás haciendo y por qué">
      <div className="space-y-2 text-sm leading-relaxed">
        <p>{g.que}</p>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          {g.porque.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="text-muted">
          Para saber más:{" "}
          {g.lecciones.map((l, k) => (
            <span key={l.slug}>
              {k > 0 && " · "}
              <Link className="underline underline-offset-2 hover:decoration-2" href={`/leccion/${l.slug}`}>
                {l.titulo}
              </Link>
            </span>
          ))}
        </p>
      </div>
      <div className="mt-3">
        <Disclosure summary={<span className="text-sm font-medium">Cómo leer los códigos de la pantalla (TI-101, XV-104…)</span>}>
          <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
            {CODIGOS.map((c) => (
              <div key={c.code} className="contents">
                <dt className="font-mono text-ink">{c.code}</dt>
                <dd className="text-muted">{c.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-muted">
            Resumen de la lección{" "}
            <Link className="underline underline-offset-2 hover:decoration-2" href="/leccion/pid-y-simbologia">
              Diagramas P&amp;ID y nomenclatura de instrumentos
            </Link>
            . En planta manda la leyenda de los planos de tu empresa.
          </p>
        </Disclosure>
      </div>
    </Card>
  );
}

function Incidents({ s, act }: { s: Sim; act: (fn: (s: Sim) => void) => void }) {
  const [note, setNote] = useState("");
  const [what, setWhat] = useState("");
  const [action, setAction] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <Card title="Comunicación e incidencias">
      <div className="space-y-3 text-sm">
        <div className="flex flex-wrap gap-2">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Qué pasa, en una frase: equipo, qué ves y la lectura" aria-label="Mensaje para el supervisor" className="min-w-[min(100%,16rem)] flex-1 rounded-[var(--radius)] border border-line-strong bg-surface px-3 py-1.5" />
          <Btn disabled={s.closed || note.trim().length < 3} onClick={() => { const t = note.trim(); act((x) => E.notify(x, t)); setNote(""); }}>
            Avisar al supervisor
          </Btn>
          <Btn disabled={s.closed} onClick={() => setOpen(!open)}>{open ? "Cerrar formulario" : "Abrir desviación"}</Btn>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          Cuando algo se sale de lo normal: primero, seguridad (para lo que estés haciendo si hace falta); después, avisa al supervisor y abre una desviación
          con los hechos. Por ejemplo: «R-101: el agitador se ha parado a las 10:30 durante la adición».
        </p>
        {open && (
          <div className="space-y-2 rounded-[var(--radius)] border border-line bg-soft p-3 sm:p-4">
            <textarea value={what} onChange={(e) => setWhat(e.target.value)} rows={2} placeholder="Qué ha pasado: hechos, hora, equipo, valor medido y límite" aria-label="Qué ha pasado" className="w-full rounded-[var(--radius)] border border-line-strong bg-surface px-2.5 py-1.5" />
            <textarea value={action} onChange={(e) => setAction(e.target.value)} rows={2} placeholder="Acción inmediata tomada" aria-label="Acción inmediata tomada" className="w-full rounded-[var(--radius)] border border-line-strong bg-surface px-2.5 py-1.5" />
            <Btn tone="primary" disabled={what.trim().length < 10 || action.trim().length < 5} onClick={() => { const w = what.trim(); const a = action.trim(); act((x) => E.openDeviation(x, w, a)); setWhat(""); setAction(""); setOpen(false); }}>
              Registrar desviación
            </Btn>
            <p className="text-xs text-muted">Describe hechos, no culpables ni suposiciones. La causa raíz la investiga Calidad.</p>
          </div>
        )}
        {s.messages.length > 0 && (
          <ul tabIndex={0} aria-label="Mensajes" className="max-h-48 space-y-1.5 overflow-y-auto rounded-[var(--radius)]">
            {s.messages.slice().reverse().map((m, i) => (
              <li key={i}>
                <span className="font-mono text-xs text-muted">{E.fmtTime(m.time)} · </span>
                <strong>{m.from}:</strong> {m.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

function AuditTrail({ s }: { s: Sim }) {
  return (
    <Disclosure
      summary={
        <span className="font-medium">
          Audit trail <span className="font-normal text-muted">· {s.audit.length} registros</span>
        </span>
      }
    >
      <p className="text-xs text-muted">Quién hizo qué y cuándo. No se puede borrar ni editar: así lo exigen el Anexo 11 y la 21 CFR Part 11.</p>
      <ol tabIndex={0} aria-label="Audit trail" className="mt-2 max-h-80 space-y-1 overflow-y-auto rounded-[var(--radius)] font-mono text-xs">
        {s.audit.slice().reverse().map((a, i) => (
          <li key={i}>
            {E.fmtTime(a.time)} · {a.who} · {a.what}
          </li>
        ))}
      </ol>
    </Disclosure>
  );
}

/** Lo que, si cambia mientras corre el reloj, merece pararlo: alarmas, mensajes, inicio y fin de la adición, resultados de IPC. */
function reactorMarks(x: Sim) {
  return {
    a: x.reactor.alarms.length,
    m: x.messages.length,
    st: x.reactor.addStart,
    en: x.reactor.addEnd,
    ready: x.ipc.filter((i) => i.ready <= x.clock).length,
  };
}

export function Simulator() {
  const [s, setS] = useState<Sim | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(4);
  const sRef = useRef<Sim | null>(null);
  /** Por qué se ha parado solo el reloj del reactor (alarma, hora que anotar, resultado del laboratorio). */
  const [notice, setNotice] = useState<string | null>(null);
  /** Mensajes ya leídos: los nuevos salen junto a «Qué hacer ahora», que es donde se está mirando. */
  const [seen, setSeen] = useState(0);
  /** Pistas ocultas en los lotes de práctica (preferencia de cada usuario, en este navegador). */
  const [hideHints, setHideHints] = useState(false);
  const prevR = useRef<{ a: number; m: number; st?: number; en?: number; ready: number } | null>(null);

  // Si hay un lote guardado que esta versión no sabe leer (dañado o de una versión más nueva),
  // no se borra por el mero hecho de abrir la página: solo cuando el usuario empiece otro lote.
  const keepStored = useRef(false);

  useEffect(() => {
    const st = load();
    try {
      keepStored.current = st == null && localStorage.getItem(KEY) != null;
    } catch {}
    setS(st);
    if (st) {
      setView(st.section);
      setSeen(st.messages.length);
    }
    try {
      setHideHints(localStorage.getItem(HINTS_KEY) === "1");
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    sRef.current = s;
    if (!loaded) return;
    if (s) keepStored.current = false;
    if (s || !keepStored.current) save(s);
    if (s?.closed) {
      try {
        localStorage.setItem(DONE_KEY, "1");
      } catch {}
    }
  }, [s, loaded]);

  const act = useCallback((fn: (x: Sim) => void) => {
    setS((prev) => {
      if (!prev) return prev;
      const n = structuredClone(prev);
      fn(n);
      return n;
    });
  }, []);

  const inReaction = s != null && E.SECTIONS[s.section].id === "reaccion" && !s.closed && !s.halt;
  useEffect(() => {
    if (!running || !inReaction) return;
    const t = setInterval(() => {
      act((x) => {
        // Cada minuto de planta, por separado: si pasa algo que hay que mirar o anotar, el reloj no se salta minutos
        const k = reactorMarks(x);
        for (let i = 0; i < speed; i++) {
          E.reactorTick(x);
          if (x.halt || JSON.stringify(reactorMarks(x)) !== JSON.stringify(k)) break;
        }
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, inReaction, speed, act]);

  useEffect(() => {
    if (!inReaction) setRunning(false);
  }, [inReaction]);

  // El reloj se para solo cuando pasa algo que el operador tiene que ver o anotar en el momento
  useEffect(() => {
    if (!s) return;
    const now = reactorMarks(s);
    const before = prevR.current;
    prevR.current = now;
    if (!running || !before) return;
    let why: string | null = null;
    if (now.a > before.a) why = `Reloj parado: ha saltado una alarma (${s.reactor.alarms[s.reactor.alarms.length - 1].text}). Lee qué pasa y decide antes de seguir.`;
    else if (now.st != null && before.st == null) why = "Reloj parado: acaba de empezar la adición. Anota ahora la hora de inicio y pulsa «▶ Marcha» para seguir.";
    else if (now.en != null && before.en == null) why = "Reloj parado: ha terminado la adición. Anota la hora de fin y la temperatura máxima, y pulsa «▶ Marcha» para seguir.";
    else if (now.ready > before.ready) why = "Reloj parado: ha llegado el resultado del IPC.";
    else if (now.m > before.m) why = "Reloj parado: tienes un mensaje nuevo.";
    if (why) {
      setRunning(false);
      setNotice(why);
    }
  }, [s, running]);

  useEffect(() => {
    if (running) setNotice(null);
  }, [running]);

  if (!loaded) return <p className="text-sm text-muted">Cargando…</p>;
  if (!s) {
    return (
      <Start
        onStart={(o) => {
          setS(E.newSim("normal", o));
          setView(0);
          setSeen(0);
          setNotice(null);
        }}
      />
    );
  }

  const sec = E.SECTIONS[view];
  const isActive = view === s.section && !s.closed && !s.halt;
  const redo = (index: number = s.section) => {
    const later = index < s.section ? " y de las fases siguientes" : "";
    if (window.confirm(`¿Volver al principio de «${E.SECTIONS[index].title}»? Se anulan los datos y acciones de esa fase${later}. El audit trail y los incidentes se conservan.`)) {
      setRunning(false);
      act((x) => E.redoPhase(x, index));
      setView(index);
    }
  };
  const task = isActive ? currentTask(s) : null;
  const hintsOff = !s.guided && hideHints;
  const p = { s, act, active: isActive, running, setRunning, speed, setSpeed, notice, hint: hintsOff ? null : task?.title };
  const toggleHints = () => {
    const v = !hideHints;
    setHideHints(v);
    try {
      localStorage.setItem(HINTS_KEY, v ? "1" : "0");
    } catch {}
  };
  const restart = () => {
    if (window.confirm(s.closed ? "¿Empezar otro lote? El informe de QA de este lote deja de verse." : "¿Empezar de cero? Se pierde el lote actual.")) {
      setRunning(false);
      setS(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-lg)] border border-line bg-surface shadow-[var(--shadow)] px-4 py-2.5 text-sm">
        <span>
          <span className="font-mono font-medium">FX-101</span>
          <span className="text-muted"> · lote </span>
          <span className="font-mono font-medium">26-0147</span>
          <span className="text-muted"> · 100 kg de 4-aminofenol</span>
        </span>
        <Badge tone={s.scenario === "normal" ? "neutral" : "warn"}>{s.guided ? "Lote guiado" : s.scenario === "normal" ? "Lote normal" : "Lote con incidencias"}</Badge>
        <span className="text-muted">
          Reloj de planta <span className="font-mono text-ink">{E.fmtTime(s.clock)}</span>
        </span>
        <span className="ml-auto" />
        <button type="button" className={btn.quiet} onClick={restart}>
          Empezar otro lote
        </button>
      </div>

      <nav aria-label="Etapas del lote" className="-mx-1 overflow-x-auto px-1 pb-1">
        <ol className="flex gap-1">
          {E.SECTIONS.map((x, i) => {
            const done = s.signatures[x.id] != null;
            const reachable = i <= s.maxSection;
            const current = i === s.section && !s.closed;
            return (
              <li key={x.id} className="shrink-0">
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => setView(i)}
                  aria-current={i === view ? "step" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.8rem] ${
                    i === view ? "border-accent bg-accent-soft font-medium text-ink" : "border-transparent text-muted hover:border-line hover:bg-surface hover:text-ink"
                  } disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-transparent disabled:hover:bg-transparent`}
                >
                  {done ? (
                    <Icon name="check" className="h-3.5 w-3.5 text-ok" />
                  ) : current ? (
                    <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />
                  ) : null}
                  {x.title}
                  {done && <span className="sr-only">(firmada)</span>}
                  {!done && current && <span className="sr-only">(en curso)</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <PlantView s={s} onSelect={setView} onValve={(v) => act((x) => E.toggleValve(x, v))} hint={!hintsOff} />
        {s.halt ? (
          <IncidentCard s={s} act={act} onRedo={redo} />
        ) : (
          <Coach
            s={s}
            notice={notice}
            unread={s.messages.slice(seen)}
            onRead={() => setSeen(s.messages.length)}
            hidden={hintsOff}
            onToggleHints={s.guided ? undefined : toggleHints}
            onGo={(sel, label) => {
              if (view !== s.section) setView(s.section);
              window.setTimeout(() => goToTarget(sel, label), view !== s.section ? 60 : 0);
            }}
          />
        )}
      </div>
      {s.guided && !s.closed && <GuidedBox sec={sec.id} />}

      {sec.id === "cierre" && s.closed ? (
        <QAReport s={s} onNext={restart} />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div id="sim-mandos" className="scroll-mt-4 space-y-4">
            <p className="text-sm text-muted">
              {view === s.section ? "Equipo en uso" : "Consultando una etapa anterior"}: <span className="text-ink">{sec.equipo}</span>
            </p>
            <ValveBank s={s} act={act} active={isActive} sec={sec.id} hint={!hintsOff} />
            {sec.id === "previas" && <PanelPrevias {...p} />}
            {sec.id === "dispensacion" && <PanelDispensacion {...p} />}
            {sec.id === "carga" && <PanelCarga {...p} />}
            {sec.id === "reaccion" && <PanelReaccion {...p} />}
            {sec.id === "filtracion" && <PanelFiltracion {...p} />}
            {sec.id === "cristalizacion" && <PanelCristalizacion {...p} />}
            {sec.id === "centrifugacion" && <PanelCentrifugacion {...p} />}
            {sec.id === "secado" && <PanelSecado {...p} />}
            {sec.id === "envasado" && <PanelEnvasado {...p} />}
            {sec.id === "cierre" && (
              <Card title="Cierre del registro">
                <p className="text-sm text-muted">
                  Antes de cerrar, repasa cada etapa: datos completos, firmas, desviaciones abiertas para todo lo que se salió de lo normal. Puedes volver a etapas anteriores con la barra de arriba.
                </p>
                <div className="mt-3">
                  <Btn tone="primary" disabled={!isActive} onClick={() => act(E.closeBatch)}>
                    Firmar como producción y enviar a QA
                  </Btn>
                </div>
              </Card>
            )}
          </div>
          <div className="space-y-4">
            <Sheet s={s} sec={sec.id} act={act} isActive={isActive} focusId={task?.kind === "hoja" && !hintsOff ? task.field ?? nextFieldId(s) : null} />
            {view === s.section && !s.closed && !s.halt && (
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
                <button type="button" onClick={() => redo()} className="mt-2 text-xs text-muted underline underline-offset-2 hover:text-ink">
                  Rehacer esta fase desde el principio
                </button>
                {isActive && sec.id !== "cierre" && (
                  <div id="sim-siguiente" className="ml-auto flex flex-col items-end gap-1.5 text-right">
                    <Btn
                      tone={s.signatures[sec.id] != null ? "primary" : "default"}
                      onClick={() => {
                        setRunning(false);
                        act(E.advance);
                        setView(s.section + 1);
                      }}
                    >
                      Pasar a la siguiente etapa
                      <Icon name="arrow" className="h-4 w-4" />
                    </Btn>
                    <span className="max-w-[34ch] text-xs text-muted">Al pasar de etapa, lo que quede sin anotar contará como registro tardío.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <Incidents s={s} act={act} />
      <AuditTrail s={s} />
    </div>
  );
}
